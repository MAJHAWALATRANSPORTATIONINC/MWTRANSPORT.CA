import { useEffect, useMemo, useRef, useState } from "react";
import DriverHistory from "@/components/DriverHistory";
import DriverSendBar from "@/components/DriverSendBar";
import { useLang } from "@/i18n";
import axios from "axios";
import { API, BACKEND_URL } from "@/data/site";
import { authHeaders, getToken } from "@/lib/driverAuth";
import { assessQuality, canvasToJpeg, detectCorners, detectCornersFromSource, enhanceScan, flattenPage, loadScanner, removeShadows, rotateCanvas, uprightCanvas } from "@/lib/scanEngine";
import { buildScanPdf, scanFilename } from "@/lib/scanPdf";
import { sharePdf } from "@/lib/driverShare";
import { downloadPdf, submitDriverPacket } from "@/lib/driverSubmit";
import { clearDraft, listHistory, loadDraft, loadProfile, newId, saveDraft, saveHistory, saveProfile } from "@/lib/driverStore";

const today = () => new Date().toISOString().slice(0, 10);

const emptyDraft = () => {
  const profile = loadProfile();
  return {
    docType: "pod",
    tripNo: "",
    loadNo: "",
    bolNo: "",
    shipperCity: "",
    consigneeCity: "",
    date: today(),
    truckNo: profile.unit || "",
    trailerNo: "",
    driverName: profile.fullName || "",
    mode: "bw",
    pages: [],
    sealNo: "",
    shipper: "",
    consignee: "",
    pickupDate: "",
    deliveryDate: "",
    pieces: "",
    weight: "",
    signature: "",
    osd: "",
    poNumbers: "",
    confirmed: false,
    lowConfidence: [],
  };
};

const CORNER_KEYS = ["topLeftCorner", "topRightCorner", "bottomRightCorner", "bottomLeftCorner"];

export default function DriverScan() {
  const { d } = useLang();
  const copy = d.scanTools;
  const [draft, setDraft] = useState(emptyDraft);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pdfBlob, setPdfBlob] = useState(null);
  const [filename, setFilename] = useState("");
  const [subject, setSubject] = useState("");
  const [editing, setEditing] = useState(null);
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const imageRef = useRef(null);
  const videoRef = useRef(null);
  const overlayRef = useRef(null);
  const streamRef = useRef(null);
  const steadyRef = useRef({ corners: null, since: 0 });
  const [cameraOn, setCameraOn] = useState(false);
  const [quality, setQuality] = useState(null);
  const [pendingPage, setPendingPage] = useState(null);
  const [tripMatch, setTripMatch] = useState(null);

  useEffect(() => {
    loadDraft("scan").then((saved) => {
      if (saved) setDraft({ ...emptyDraft(), ...saved, pages: saved.pages || [] });
    });
    listHistory().then(setHistory);
  }, []);

  useEffect(() => {
    saveDraft("scan", draft);
  }, [draft]);

  useEffect(() => {
    if (draft.pages.length === 1 && !draft.bolNo && !draft.poNumbers) readDocument();
    // Read once when the first page is added.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.pages.length]);

  useEffect(() => {
    const retry = async () => {
      if (!navigator.onLine) return;
      const rows = await listHistory();
      const failed = rows.find((row) => row.type === "scan" && row.status === "failed" && row.pdfBlob);
      if (!failed) return;
      try {
        await submitDriverPacket({ kind: failed.kind || "bol", subject: failed.subject, body: failed.body || failed.subject, pdfBlob: failed.pdfBlob, filename: failed.filename || "scan.pdf" });
        await saveHistory({ ...failed, status: "sent", sentAt: new Date().toISOString() });
        setHistory(await listHistory());
      } catch {
        /* keep the queued scan for the next retry */
      }
    };
    window.addEventListener("online", retry);
    retry();
    return () => window.removeEventListener("online", retry);
  }, []);

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const openEditor = async (file) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = async () => {
      const corners = await detectCorners(image);
      setEditing({ url, image, corners, width: image.naturalWidth, height: image.naturalHeight });
    };
    image.src = url;
  };

  const addCleanPage = async (clean) => {
    let qualityLevel = 0.62;
    let blob = await canvasToJpeg(clean, qualityLevel);
    while (blob && blob.size > 2 * 1024 * 1024 && qualityLevel > 0.38) {
      qualityLevel -= 0.08;
      blob = await canvasToJpeg(clean, qualityLevel);
    }
    const dataUrl = clean.toDataURL("image/jpeg", qualityLevel);
    update({
      pages: [
        ...draft.pages,
        { id: newId(), docType: draft.docType, dataUrl, blob, name: `page-${draft.pages.length + 1}.jpg` },
      ],
      confirmed: false,
    });
    setPendingPage(null);
    setQuality(null);
    if (editing?.url) URL.revokeObjectURL(editing.url);
    setEditing(null);
  };

  const confirmCrop = async (force = false) => {
    if (!editing) return;
    setBusy(true);
    try {
      const flat = uprightCanvas(await flattenPage(editing.image, editing.corners));
      const clean = enhanceScan(removeShadows(flat), draft.mode);
      const check = assessQuality(clean);
      if (!check.ok && !force) {
        setQuality(check);
        setPendingPage(clean);
        return;
      }
      await addCleanPage(clean);
      URL.revokeObjectURL(editing.url);
      setEditing(null);
    } finally {
      setBusy(false);
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  const startCamera = async () => {
    setError("");
    try {
      loadScanner().catch(() => {});
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      cameraRef.current?.click();
    }
  };

  const captureFrame = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    const blob = await canvasToJpeg(canvas, 0.86);
    stopCamera();
    openEditor(blob);
  };

  useEffect(() => () => stopCamera(), []);

  useEffect(() => {
    if (!cameraOn) return undefined;
    let stopped = false;
    const tick = async () => {
      const video = videoRef.current;
      const overlay = overlayRef.current;
      if (stopped || !video || !overlay || !video.videoWidth) return;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d").drawImage(video, 0, 0);
      try {
        const corners = await detectCornersFromSource(canvas);
        const ctx = overlay.getContext("2d");
        overlay.width = canvas.width;
        overlay.height = canvas.height;
        ctx.clearRect(0, 0, overlay.width, overlay.height);
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(corners.topLeftCorner.x, corners.topLeftCorner.y);
        ctx.lineTo(corners.topRightCorner.x, corners.topRightCorner.y);
        ctx.lineTo(corners.bottomRightCorner.x, corners.bottomRightCorner.y);
        ctx.lineTo(corners.bottomLeftCorner.x, corners.bottomLeftCorner.y);
        ctx.closePath();
        ctx.stroke();
        const margin = Math.min(canvas.width, canvas.height) * 0.03;
        const inside = Object.values(corners).every((point) => point.x > margin && point.y > margin && point.x < canvas.width - margin && point.y < canvas.height - margin);
        const previous = steadyRef.current.corners;
        const moved = !previous || ["topLeftCorner", "topRightCorner", "bottomRightCorner", "bottomLeftCorner"].some((key) => Math.hypot(previous[key].x - corners[key].x, previous[key].y - corners[key].y) > 18);
        if (!inside || moved) steadyRef.current = { corners, since: Date.now() };
        else if (Date.now() - steadyRef.current.since > 1200) {
          steadyRef.current = { corners: null, since: 0 };
          captureFrame();
          return;
        } else steadyRef.current.corners = corners;
      } catch {
        /* keep the live preview even if detection misses a frame */
      }
      if (!stopped) window.setTimeout(tick, 280);
    };
    tick();
    return () => {
      stopped = true;
    };
    // The live detector restarts only when the camera opens or closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraOn]);

  const readDocument = async () => {
    const page = draft.pages[0];
    if (!page || !BACKEND_URL) {
      setMessage(copy.aiFallback);
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", page.blob, page.name || "page.jpg");
      const { data } = await axios.post(`${API}/driver/scan-extract`, form, { timeout: 50000 });
      const fields = data.fields || {};
      update({
        docType: fields.doc_type === "POD" ? "pod" : fields.doc_type === "BOL" ? "bol" : draft.docType,
        bolNo: fields.bol_number || draft.bolNo,
        poNumbers: (fields.po_numbers || []).join(", "),
        loadNo: (fields.po_numbers || [])[0] || draft.loadNo,
        sealNo: fields.seal_number || "",
        shipper: fields.shipper || "",
        consignee: fields.consignee || "",
        pickupDate: fields.pickup_date || "",
        deliveryDate: fields.delivery_date || "",
        pieces: fields.pieces || "",
        weight: fields.weight || "",
        signature: fields.signature_or_stamp || "",
        osd: fields.osd_notes || "",
        shipperCity: draft.shipperCity,
        consigneeCity: draft.consigneeCity,
        lowConfidence: data.low_confidence || [],
        confirmed: false,
      });
      if (getToken()) {
        const trips = await axios.get(`${API}/driver/trips`, { headers: authHeaders(), timeout: 20000 });
        const needle = [fields.bol_number, ...(fields.po_numbers || [])].filter(Boolean).map((value) => String(value).toLowerCase());
        const match = (trips.data.trips || []).find((trip) => {
          const hay = JSON.stringify(trip.load || {}).toLowerCase();
          return needle.some((value) => hay.includes(value));
        });
        setTripMatch(match || null);
      }
      if (data.note) setMessage(data.note);
    } catch {
      setMessage(copy.aiFallback);
    } finally {
      setBusy(false);
    }
  };

  const moveCorner = (key, event) => {
    const box = imageRef.current?.getBoundingClientRect();
    if (!box || !editing) return;
    const point = event.touches ? event.touches[0] : event;
    const x = ((point.clientX - box.left) / box.width) * editing.width;
    const y = ((point.clientY - box.top) / box.height) * editing.height;
    setEditing({
      ...editing,
      corners: {
        ...editing.corners,
        [key]: {
          x: Math.max(0, Math.min(editing.width, x)),
          y: Math.max(0, Math.min(editing.height, y)),
        },
      },
    });
  };

  const kinds = useMemo(() => new Set(draft.pages.map((page) => page.docType)), [draft.pages]);

  const makePdf = async () => {
    const blob = await buildScanPdf({ pages: draft.pages, meta: draft });
    const nextName = scanFilename(draft.pages, draft.tripNo, draft.date, { docType: draft.docType === "bol" ? "BOL" : "POD", bolNo: draft.bolNo, poNumbers: draft.poNumbers || draft.loadNo });
    const typeLabel = kinds.size > 1 ? "POD/BOL" : kinds.has("bol") ? "BOL" : "POD";
    const nextSubject = `${typeLabel} - Trip ${draft.tripNo || "—"} - Truck ${draft.truckNo || "—"} - ${draft.date}`;
    setPdfBlob(blob);
    setFilename(nextName);
    setSubject(nextSubject);
    return { blob, nextName, nextSubject };
  };

  const savePdf = async () => {
    if (!draft.pages.length) {
      setError(copy.needPage);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { blob, nextName, nextSubject } = await makePdf();
      downloadPdf(blob, nextName);
      await saveHistory({ id: newId(), type: "scan", subject: nextSubject, status: "saved", createdAt: new Date().toISOString(), filename: nextName, pdfBlob: blob });
      setHistory(await listHistory());
      setMessage(copy.savedPdf);
    } catch {
      setError(copy.sendError);
    } finally {
      setBusy(false);
    }
  };

  const sendDispatch = async () => {
    if (!draft.pages.length) {
      setError(copy.needPage);
      return;
    }
    if (!draft.confirmed) {
      setError(copy.confirmFields);
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    let historyId = null;
    try {
      saveProfile({ ...loadProfile(), fullName: draft.driverName, unit: draft.truckNo });
      const { blob, nextName, nextSubject } = await makePdf();
      historyId = newId();
      await saveHistory({ id: historyId, type: "scan", subject: nextSubject, status: "saved", createdAt: new Date().toISOString(), filename: nextName, pdfBlob: blob, searchText: `${draft.tripNo} ${draft.loadNo} ${draft.truckNo}` });
      setHistory(await listHistory());
      const body = [
        nextSubject,
        `Load/PO: ${draft.poNumbers || draft.loadNo || ""}`,
        `BOL: ${draft.bolNo || ""}`,
        `Seal: ${draft.sealNo || ""}`,
        `Shipper: ${draft.shipper || draft.shipperCity || ""}`,
        `Consignee: ${draft.consignee || draft.consigneeCity || ""}`,
        `Pickup: ${draft.pickupDate || ""}`,
        `Delivery: ${draft.deliveryDate || ""}`,
        `Pieces: ${draft.pieces || ""}`,
        `Weight: ${draft.weight || ""}`,
        `Signature/stamp: ${draft.signature || ""}`,
        `OS&D: ${draft.osd || ""}`,
        `Driver: ${draft.driverName || ""}`,
        `Pages: ${draft.pages.map((page, i) => `${i + 1}:${page.docType.toUpperCase()}`).join(", ")}`,
      ].join("\n");
      const kind = kinds.has("pod") ? "pod" : "bol";
      const sendResult = await submitDriverPacket({
        kind,
        subject: nextSubject,
        body,
        pdfBlob: blob,
        filename: nextName,
        photos: draft.pages.map((page) => ({ blob: page.blob, name: page.name, dataUrl: page.dataUrl })),
      });
      await saveHistory({ id: historyId, type: "scan", subject: nextSubject, status: "sent", sentAt: new Date().toISOString(), filename: nextName, pdfBlob: blob, kind, body, summary: body, photos: draft.pages, sendResult, searchText: `${draft.tripNo} ${draft.loadNo} ${draft.bolNo} ${draft.poNumbers} ${draft.truckNo}` });
      await clearDraft("scan");
      setDraft(emptyDraft());
      setHistory(await listHistory());
      setMessage(copy.sentDispatch);
    } catch (error) {
      if (historyId) {
        await saveHistory({ id: historyId, type: "scan", subject: subject || "POD", status: "failed", createdAt: new Date().toISOString(), filename, pdfBlob, sendResult: { ok: false, error: error?.message || "send-failed" }, searchText: `${draft.tripNo} ${draft.loadNo} ${draft.truckNo}` });
        setHistory(await listHistory());
      }
      setError(copy.sendFailedShare);
    } finally {
      setBusy(false);
    }
  };

  const shareFallback = async () => {
    if (!pdfBlob) return;
    try {
      await sharePdf({ blob: pdfBlob, filename, subject, text: subject });
    } catch (err) {
      if (err?.name !== "AbortError") setError(copy.sendError);
    }
  };

  const field = (key, label, type = "text") => (
    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
      {label}
      <input
        type={type}
        value={draft[key]}
        onChange={(event) => update({ [key]: event.target.value })}
        data-testid={`scan-${key}`}
        className="mw-input mt-1 w-full"
      />
    </label>
  );

  return (
    <div className="mx-auto max-w-3xl overflow-x-hidden px-4 py-8 sm:px-6" data-testid="driver-scan-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{copy.eyebrow}</p>
      <h1 className="font-condensed mt-2 text-3xl font-extrabold uppercase tracking-wide text-white">{copy.title}</h1>
      <p className="mt-2 text-sm text-slate-400">{copy.lead}</p>

      <div className="mt-5 flex gap-2" data-testid="scan-type-toggle">
        {["pod", "bol"].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => update({ docType: type })}
            className={`font-condensed min-h-11 flex-1 rounded-md px-3 py-2 text-sm font-bold uppercase ${draft.docType === type ? "bg-orange-600 text-white" : "border border-slate-700 text-slate-200"}`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {field("tripNo", copy.tripNo)}
        {field("loadNo", copy.loadNo)}
        {field("bolNo", copy.bolNo)}
        {field("date", copy.date, "date")}
        {field("shipperCity", copy.shipperCity)}
        {field("consigneeCity", copy.consigneeCity)}
        {field("truckNo", copy.truckNo)}
        {field("trailerNo", copy.trailerNo)}
        {field("driverName", copy.driverName)}
      </div>

      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => update({ mode: "bw" })} className={`min-h-11 flex-1 rounded-md text-xs font-bold uppercase ${draft.mode === "bw" ? "bg-orange-600 text-white" : "border border-slate-700"}`}>{copy.bw}</button>
        <button type="button" onClick={() => update({ mode: "color" })} className={`min-h-11 flex-1 rounded-md text-xs font-bold uppercase ${draft.mode === "color" ? "bg-orange-600 text-white" : "border border-slate-700"}`}>{copy.color}</button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={startCamera} data-testid="scan-camera" className="font-condensed min-h-12 rounded-md bg-orange-600 text-sm font-bold uppercase text-white">{copy.startCamera}</button>
        <button type="button" onClick={() => galleryRef.current?.click()} data-testid="scan-gallery" className="font-condensed min-h-12 rounded-md border border-slate-600 text-sm font-bold uppercase text-white">{copy.gallery}</button>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" data-testid="scan-camera-input" onChange={(event) => event.target.files?.[0] && openEditor(event.target.files[0])} />
        <input ref={galleryRef} type="file" accept="image/*" className="hidden" data-testid="scan-gallery-input" onChange={(event) => event.target.files?.[0] && openEditor(event.target.files[0])} />
      </div>

      {cameraOn ? (
        <div className="relative mt-4 overflow-hidden rounded-lg border border-slate-700 bg-black" data-testid="scan-viewfinder">
          <video ref={videoRef} playsInline muted className="w-full" />
          <canvas ref={overlayRef} className="pointer-events-none absolute inset-0 h-full w-full" />
          <p className="px-3 py-2 text-xs text-slate-200">{copy.autoCapture}</p>
          <button type="button" onClick={captureFrame} data-testid="scan-shutter" className="font-condensed m-3 min-h-12 w-[calc(100%-1.5rem)] rounded-md bg-orange-600 text-sm font-bold uppercase text-white">{copy.shutter}</button>
        </div>
      ) : null}

      {quality && pendingPage ? (
        <div className="mt-4 rounded-md border border-orange-700 bg-orange-950/40 p-3" data-testid="scan-quality">
          <p className="text-sm text-orange-100">{quality.reasons.includes("blur") ? copy.qualityBlur : quality.reasons.includes("dark") ? copy.qualityDark : copy.qualityGlare}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="min-h-11 flex-1 rounded-md bg-orange-600 text-sm font-bold uppercase text-white" onClick={() => { setQuality(null); setPendingPage(null); setEditing(null); }}>{copy.retake}</button>
            <button type="button" className="min-h-11 flex-1 rounded-md border border-slate-600 text-sm" onClick={() => addCleanPage(pendingPage)}>{copy.useAnyway}</button>
          </div>
        </div>
      ) : null}

      {editing ? (
        <div className="mt-4 rounded-lg border border-slate-700 bg-[#0E1730] p-3" data-testid="scan-crop">
          <p className="text-sm text-slate-300">{copy.adjustCorners}</p>
          <div className="relative mt-3">
            <img ref={imageRef} src={editing.url} alt="" className="w-full" />
            {CORNER_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                data-testid={`scan-corner-${key}`}
                onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
                onPointerMove={(event) => event.buttons && moveCorner(key, event)}
                className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-orange-600"
                style={{
                  left: `${(editing.corners[key].x / editing.width) * 100}%`,
                  top: `${(editing.corners[key].y / editing.height) * 100}%`,
                }}
                aria-label={key}
              />
            ))}
          </div>
          <button type="button" onClick={confirmCrop} disabled={busy} data-testid="scan-confirm-crop" className="font-condensed mt-3 min-h-12 w-full rounded-md bg-orange-600 text-sm font-bold uppercase text-white">
            {copy.usePage}
          </button>
        </div>
      ) : null}

      <ul className="mt-5 space-y-3" data-testid="scan-pages">
        {draft.pages.map((page, index) => (
          <li key={page.id} className="rounded-md border border-slate-800 bg-[#111827] p-3">
            <img src={page.dataUrl} alt="" className="max-h-64 w-full object-contain" data-testid={`scan-page-${index}`} />
            <p className="mt-2 text-xs uppercase text-slate-400">{page.docType} · {copy.page} {index + 1}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="rounded border border-slate-600 px-2 py-1 text-xs" onClick={() => update({ pages: draft.pages.map((item) => item.id === page.id ? { ...item, docType: item.docType === "pod" ? "bol" : "pod" } : item) })}>{copy.retag}</button>
              <button type="button" className="rounded border border-slate-600 px-2 py-1 text-xs" onClick={async () => {
                const image = new Image();
                image.onload = async () => {
                  const canvas = document.createElement("canvas");
                  canvas.width = image.naturalWidth;
                  canvas.height = image.naturalHeight;
                  canvas.getContext("2d").drawImage(image, 0, 0);
                  const rotated = rotateCanvas(canvas, 1);
                  const dataUrl = rotated.toDataURL("image/jpeg", 0.62);
                  const blob = await canvasToJpeg(rotated);
                  update({ pages: draft.pages.map((item) => item.id === page.id ? { ...item, dataUrl, blob } : item) });
                };
                image.src = page.dataUrl;
              }}>{copy.rotate}</button>
              <button type="button" className="rounded border border-slate-600 px-2 py-1 text-xs" disabled={index === 0} onClick={() => {
                const pages = [...draft.pages];
                [pages[index - 1], pages[index]] = [pages[index], pages[index - 1]];
                update({ pages });
              }}>{copy.up}</button>
              <button type="button" className="rounded border border-slate-600 px-2 py-1 text-xs" onClick={() => update({ pages: draft.pages.filter((item) => item.id !== page.id) })}>{copy.delete}</button>
            </div>
          </li>
        ))}
      </ul>

      {draft.pages.length ? (
        <div className="mt-5 space-y-3 rounded-lg border border-slate-800 bg-[#111827] p-4" data-testid="scan-fields">
          <button type="button" onClick={readDocument} disabled={busy} data-testid="scan-read" className="font-condensed min-h-11 w-full rounded-md border border-orange-700 text-sm font-bold uppercase text-orange-400">{copy.readDoc}</button>
          {[
            ["bolNo", copy.bolNo, "bol_number"],
            ["poNumbers", copy.poNumbers, "po_numbers"],
            ["sealNo", copy.sealNo, "seal_number"],
            ["shipper", copy.shipper, "shipper"],
            ["consignee", copy.consignee, "consignee"],
            ["pickupDate", copy.pickupDate, "pickup_date"],
            ["deliveryDate", copy.deliveryDate, "delivery_date"],
            ["pieces", copy.pieces, "pieces"],
            ["weight", copy.weight, "weight"],
            ["signature", copy.signature, "signature_or_stamp"],
            ["osd", copy.osd, "osd_notes"],
          ].map(([key, label, confidenceKey]) => (
            <label key={key} className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              {label}{(draft.lowConfidence || []).includes(confidenceKey) ? <span className="ml-2 text-orange-300">{copy.lowConfidence}</span> : null}
              <input value={draft[key] || ""} onChange={(event) => update({ [key]: event.target.value, confirmed: false })} data-testid={`scan-${key}`} className="mw-input mt-1 w-full" />
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" checked={!!draft.confirmed} onChange={(event) => update({ confirmed: event.target.checked })} data-testid="scan-confirm-fields" />
            {copy.confirmFields}
          </label>
          {tripMatch ? (
            <button
              type="button"
              data-testid="scan-attach-trip"
              className="min-h-11 w-full rounded-md border border-orange-700 text-sm text-orange-300"
              onClick={async () => {
                const stops = tripMatch.load?.stops || [];
                const deliveryIndex = Math.max(0, stops.findIndex((stop) => stop.type === "delivery"));
                await axios.post(`${API}/driver/trips/${tripMatch.id}/status`, { stop_index: deliveryIndex < 0 ? 0 : deliveryIndex, status: "pod_received" }, { headers: authHeaders(), timeout: 20000 });
                setMessage(copy.podReceived);
              }}
            >
              {copy.attachTrip}: {tripMatch.load?.load_no || tripMatch.id}
            </button>
          ) : null}
        </div>
      ) : null}

      <DriverSendBar
        labels={copy}
        busy={busy}
        message={message}
        error={error}
        onSave={savePdf}
        onSend={sendDispatch}
        onShare={shareFallback}
        testid="scan-send"
      />
      <DriverHistory rows={history} labels={copy} type="scan" />
    </div>
  );
}
