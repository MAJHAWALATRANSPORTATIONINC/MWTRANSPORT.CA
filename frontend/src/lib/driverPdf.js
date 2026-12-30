import { jsPDF } from "jspdf";
import { ENVELOPE_PAPER } from "@/data/envelopeLayout";

const loadLogo = () =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = "/images/logo-trimmed.png";
  });

const ensureSpace = (doc, y, need = 16) => {
  if (y + need < 285) return y;
  doc.addPage();
  return 16;
};

const drawCell = (doc, x, y, w, h, text, opts = {}) => {
  doc.setDrawColor(0, 0, 0);
  doc.rect(x, y, w, h);
  if (opts.fill) {
    doc.setFillColor(...opts.fill);
    doc.rect(x, y, w, h, "F");
    doc.rect(x, y, w, h);
  }
  doc.setFont("helvetica", opts.bold ? "bold" : "normal");
  doc.setFontSize(opts.size || 8);
  doc.setTextColor(...(opts.color || [0, 0, 0]));
  const lines = doc.splitTextToSize(String(text || ""), w - 2);
  doc.text(lines, x + 1.2, y + 4.2);
};

const addPhotos = (doc, photos) => {
  if (!photos?.length) return;
  doc.addPage();
  let y = 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Photos", 12, y);
  y += 8;
  photos.forEach((photo) => {
    y = ensureSpace(doc, y, 78);
    try {
      doc.addImage(photo.dataUrl, "JPEG", 12, y, 86, 64);
    } catch {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(photo.name || "Photo", 12, y + 8);
    }
    y += 70;
  });
};

export const buildEnvelopePdf = async (draft) => {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const logo = await loadLogo();
  if (logo) doc.addImage(logo, "PNG", 12, 8, 22, 22);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(ENVELOPE_PAPER.company, 198, 14, { align: "right" });
  doc.setFontSize(9);
  doc.text(ENVELOPE_PAPER.tel, 198, 19, { align: "right" });
  doc.text(ENVELOPE_PAPER.safety, 198, 24, { align: "right" });

  let y = 34;
  const termW = 186 / 4;
  drawCell(doc, 12, y, termW, 8, ENVELOPE_PAPER.terminalsLabel, { bold: true });
  ENVELOPE_PAPER.terminals.forEach((name, i) => {
    const id = name.toLowerCase();
    const ticked = draft.terminal === id;
    drawCell(doc, 12 + termW * (i + 1), y, termW, 8, `${ticked ? "[X]" : "[ ]"} ${name}`, { bold: true });
  });
  y += 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(ENVELOPE_PAPER.fillNote, 12, y);
  y += 4;
  doc.setFillColor(0, 0, 0);
  doc.rect(12, y, 186, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(ENVELOPE_PAPER.delayNote, 105, y + 4.6, { align: "center" });
  y += 10;

  drawCell(doc, 12, y, 93, 8, `${ENVELOPE_PAPER.driver1} ${draft.driver1 || ""}`);
  drawCell(doc, 105, y, 93, 8, `${ENVELOPE_PAPER.driver2} ${draft.driver2 || ""}`);
  y += 8;
  drawCell(doc, 12, y, 62, 16, `${ENVELOPE_PAPER.truckNo} ${draft.truckNo || ""}`);
  drawCell(doc, 74, y, 62, 8, `${ENVELOPE_PAPER.startDate} ${draft.startDate || ""}`);
  drawCell(doc, 136, y, 62, 8, `${ENVELOPE_PAPER.startOdometer} ${draft.startOdometer || ""}`);
  drawCell(doc, 74, y + 8, 62, 8, `${ENVELOPE_PAPER.endDate} ${draft.endDate || ""}`);
  drawCell(doc, 136, y + 8, 62, 8, `${ENVELOPE_PAPER.endOdometer} ${draft.endOdometer || ""}`);
  y += 20;

  const loadWidths = [28, 32, 34, 34, 28, 30];
  const drawLoadHeader = () => {
    drawCell(doc, 12, y, 186, 7, ENVELOPE_PAPER.loadTitle, { bold: true });
    y += 7;
    let x = 12;
    ENVELOPE_PAPER.loadColumns.forEach((col, i) => {
      drawCell(doc, x, y, loadWidths[i], 8, col, { bold: true, size: 7 });
      x += loadWidths[i];
    });
    y += 8;
  };
  drawLoadHeader();
  (draft.loads || []).forEach((load) => {
    if (y > 270) {
      doc.addPage();
      y = 16;
      drawLoadHeader();
    }
    const values = [load.date, load.tripNo, load.fromCity, load.toCity, load.trailer, load.seal];
    let x = 12;
    values.forEach((value, i) => {
      drawCell(doc, x, y, loadWidths[i], 8, value || "", { size: 7 });
      x += loadWidths[i];
    });
    y += 8;
    if (load.bol || load.po || load.miles) {
      drawCell(doc, 12, y, 186, 6, `Trip ${load.tripNo || ""}  PO ${load.po || ""}  BOL ${load.bol || ""}  Miles ${load.miles || ""}`, { size: 7 });
      y += 6;
    }
  });

  y += 4;
  const fuelWidths = [28, 40, 28, 30, 30, 30];
  const drawFuelHeader = () => {
    if (y > 260) {
      doc.addPage();
      y = 16;
    }
    drawCell(doc, 12, y, 186, 7, ENVELOPE_PAPER.fuelTitle, { bold: true });
    y += 7;
    let x = 12;
    ENVELOPE_PAPER.fuelColumns.forEach((col, i) => {
      drawCell(doc, x, y, fuelWidths[i], 8, col, { bold: true, size: 7 });
      x += fuelWidths[i];
    });
    y += 8;
  };
  drawFuelHeader();
  const fuelRows = [
    ...(draft.fuels || []),
    ...((draft.trips || draft.loads || []).flatMap((trip) => (trip.fuels || []).map((fuel) => ({ ...fuel, vendor: `${trip.tripNo || "Trip"} ${fuel.vendor || ""}`.trim() })))),
  ];
  fuelRows.forEach((fuel) => {
    if (y > 270) {
      doc.addPage();
      y = 16;
      drawFuelHeader();
    }
    const qty = fuel.quantity ? [fuel.quantity, fuel.unit].filter(Boolean).join(" ") : "";
    const amount = fuel.amount ? [fuel.amount, fuel.currency].filter(Boolean).join(" ") : "";
    const values = [fuel.date, fuel.vendor, qty, amount, fuel.city, fuel.stateProv];
    let x = 12;
    values.forEach((value, i) => {
      drawCell(doc, x, y, fuelWidths[i], 8, value || "", { size: 7 });
      x += fuelWidths[i];
    });
    y += 8;
  });

  y += 4;
  y = ensureSpace(doc, y, 28);
  drawCell(doc, 12, y, 186, 7, ENVELOPE_PAPER.comments, { bold: true });
  y += 7;
  drawCell(doc, 12, y, 186, 22, draft.comments || "");
  y += 26;

  y = ensureSpace(doc, y, 36);
  drawCell(doc, 12, y, 78, 32, `${ENVELOPE_PAPER.driveSafe}\n${ENVELOPE_PAPER.driveSafeLine2}\n${ENVELOPE_PAPER.driveSafeLine3}\n${ENVELOPE_PAPER.driveSafeLine4}`, { bold: true, size: 8 });
  drawCell(doc, 90, y, 48, 8, ENVELOPE_PAPER.advanceTitle, { bold: true, size: 7 });
  drawCell(doc, 138, y, 30, 8, ENVELOPE_PAPER.advanceCan, { bold: true, size: 7 });
  drawCell(doc, 168, y, 30, 8, ENVELOPE_PAPER.advanceUs, { bold: true, size: 7 });
  (draft.advances || []).slice(0, 3).forEach((row, i) => {
    drawCell(doc, 90, y + 8 + i * 8, 48, 8, row.checkNo || "", { size: 7 });
    drawCell(doc, 138, y + 8 + i * 8, 30, 8, row.canAmount || "", { size: 7 });
    drawCell(doc, 168, y + 8 + i * 8, 30, 8, row.usAmount || "", { size: 7 });
  });
  for (let i = (draft.advances || []).length; i < 3; i += 1) {
    drawCell(doc, 90, y + 8 + i * 8, 48, 8, "");
    drawCell(doc, 138, y + 8 + i * 8, 30, 8, "");
    drawCell(doc, 168, y + 8 + i * 8, 30, 8, "");
  }

  const photos = [];
  (draft.loads || []).forEach((load) => (load.photos || []).forEach((photo) => photos.push(photo)));
  (draft.fuels || []).forEach((fuel) => (fuel.photos || []).forEach((photo) => photos.push(photo)));
  addPhotos(doc, photos);
  return doc.output("blob");
};

const addSimpleHeader = async (doc, title, subtitle) => {
  doc.setFillColor(11, 19, 43);
  doc.rect(0, 0, 210, 28, "F");
  const logo = await loadLogo();
  if (logo) doc.addImage(logo, "PNG", 10, 5, 18, 18);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("MW TRANSPORT", 32, 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Majha Wala Transportation Inc.", 32, 19);
  doc.setFontSize(10);
  doc.text(title, 200, 13, { align: "right" });
  doc.setFontSize(8);
  doc.text(subtitle || "", 200, 19, { align: "right" });
};

const writeLines = (doc, y, lines) => {
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  lines.forEach((line) => {
    y = ensureSpace(doc, y, 8);
    const wrapped = doc.splitTextToSize(String(line || ""), 186);
    doc.text(wrapped, 12, y);
    y += wrapped.length * 5 + 1;
  });
  return y;
};

export const buildExpensePdf = async (draft, labels) => {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  await addSimpleHeader(doc, labels.title, `${draft.unit || ""} · ${draft.date || ""}`);
  let y = 38;
  y = writeLines(doc, y, [
    `${labels.date}: ${draft.date || ""}`,
    `${labels.category}: ${draft.categoryLabel || draft.category || ""}`,
    `${labels.vendor}: ${draft.vendor || ""}`,
    `${labels.amount}: ${draft.amount || ""} ${draft.currency || ""}`,
    `${labels.tax}: ${draft.tax || ""}`,
    `${labels.paidBy}: ${draft.paidByLabel || draft.paidBy || ""}`,
    `${labels.unit}: ${draft.unit || ""}`,
    `${labels.notes}: ${draft.notes || ""}`,
  ]);
  addPhotos(doc, draft.photos);
  return doc.output("blob");
};

export const buildPhotosPdf = async (draft, labels) => {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  await addSimpleHeader(doc, labels.title, `${draft.unit || ""} · ${draft.takenAtLabel || ""}`);
  writeLines(doc, 38, [
    `${labels.type}: ${draft.typeLabel || draft.type || ""}`,
    `${labels.unit}: ${draft.unit || ""}`,
    `${labels.trailer}: ${draft.trailer || ""}`,
    draft.seal ? `${labels.seal}: ${draft.seal}` : "",
    `${labels.when}: ${draft.takenAtLabel || ""}`,
    draft.location ? `${labels.location}: ${draft.location}` : "",
    `${labels.notes}: ${draft.notes || ""}`,
  ].filter(Boolean));
  addPhotos(doc, draft.photos);
  return doc.output("blob");
};
