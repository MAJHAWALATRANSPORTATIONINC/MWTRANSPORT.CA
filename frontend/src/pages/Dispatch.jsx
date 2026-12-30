import { useState } from "react";
import axios from "axios";
import { API } from "@/data/site";

const blank = {
  broker: "",
  load_no: "",
  po_numbers: "",
  bol: "",
  equipment: "",
  commodity: "",
  weight: "",
  temperature: "",
  miles: "",
  rate: "",
  stops: [{ type: "pickup", company: "", address: "", city: "", region: "", appointment: "", contact: "", phone: "", references: "", instructions: "" }],
};

export default function Dispatch() {
  const [pin, setPin] = useState(sessionStorage.getItem("mw-dispatch-pin") || "");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [drivers, setDrivers] = useState([]);
  const [loads, setLoads] = useState([]);
  const [events, setEvents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [fuelPlans, setFuelPlans] = useState([]);
  const [nameFilter, setNameFilter] = useState("");
  const [unitFilter, setUnitFilter] = useState("");
  const [review, setReview] = useState(blank);
  const [fileMeta, setFileMeta] = useState(null);
  const [driverId, setDriverId] = useState("");
  const [truck, setTruck] = useState("");
  const [trailer, setTrailer] = useState("");
  const [attach, setAttach] = useState(false);
  const [tempPassword, setTempPassword] = useState("");

  const headers = { "X-Dispatch-Pin": pin };

  const loadAll = async (nextPin = pin) => {
    const auth = { "X-Dispatch-Pin": nextPin };
    const [driverRes, loadRes, submissionRes, fuelRes] = await Promise.all([
      axios.get(`${API}/dispatch/drivers`, { headers: auth, timeout: 20000 }),
      axios.get(`${API}/dispatch/loads`, { headers: auth, timeout: 20000 }),
      axios.get(`${API}/dispatch/submissions`, { headers: auth, params: { name: nameFilter, unit: unitFilter }, timeout: 20000 }),
      axios.get(`${API}/dispatch/fuel-plans`, { headers: auth, timeout: 20000 }),
    ]);
    setDrivers(driverRes.data.drivers || []);
    setLoads(loadRes.data.loads || []);
    setEvents(loadRes.data.events || []);
    setSubmissions(submissionRes.data.submissions || []);
    setFuelPlans(fuelRes.data.plans || []);
  };

  const unlock = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await loadAll(pin);
      sessionStorage.setItem("mw-dispatch-pin", pin);
      setUnlocked(true);
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not open dispatch");
    }
  };

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    const form = new FormData();
    form.append("file", file);
    try {
      const { data } = await axios.post(`${API}/dispatch/extract`, form, { headers, timeout: 60000 });
      const extracted = data.extracted || {};
      setReview({ ...blank, ...extracted, stops: extracted.stops?.length ? extracted.stops : blank.stops });
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
      setFileMeta({ filename: file.name, mime: file.type || "application/pdf", file_base64: btoa(binary) });
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not read that file");
    }
  };

  const assign = async () => {
    setError("");
    try {
      await axios.post(`${API}/dispatch/assign`, {
        extracted: review,
        driver_id: driverId,
        truck,
        trailer,
        attach_original: attach,
        filename: fileMeta?.filename,
        mime: fileMeta?.mime,
        file_base64: attach ? fileMeta?.file_base64 : null,
      }, { headers, timeout: 30000 });
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not assign");
    }
  };

  const act = async (path) => {
    const { data } = await axios.post(`${API}${path}`, {}, { headers, timeout: 20000 });
    if (data.temporary_password) setTempPassword(data.temporary_password);
    await loadAll();
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-16" data-testid="dispatch-lock">
        <h1 className="font-condensed text-3xl font-extrabold uppercase text-white">Dispatch</h1>
        <form onSubmit={unlock} className="mt-6 space-y-3">
          <input type="password" value={pin} onChange={(event) => setPin(event.target.value)} className="mw-input w-full" data-testid="dispatch-pin" placeholder="Owner PIN" />
          {error ? <p className="text-sm text-orange-300">{error}</p> : null}
          <button type="submit" className="font-condensed min-h-11 w-full rounded-md bg-orange-600 text-sm font-bold uppercase text-white" data-testid="dispatch-unlock">Open dispatch</button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6" data-testid="dispatch-page">
      <h1 className="font-condensed text-3xl font-extrabold uppercase text-white">Dispatch</h1>
      {error ? <p className="mt-3 text-sm text-orange-300">{error}</p> : null}
      {tempPassword ? <p className="mt-3 rounded-md border border-orange-700 p-3 text-sm text-orange-200" data-testid="dispatch-temp-password">Temporary password, shown once: {tempPassword}</p> : null}

      <section className="mt-8 rounded-lg border border-slate-800 bg-[#111827] p-5">
        <h2 className="font-condensed text-xl font-bold uppercase text-white">Rate confirmation</h2>
        <input type="file" accept="application/pdf,image/*" onChange={onFile} className="mt-3 block text-sm" data-testid="dispatch-rate-file" />
        {review.extract_note ? <p className="mt-2 text-sm text-orange-300">{review.extract_note}</p> : null}
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {["broker", "load_no", "po_numbers", "bol", "equipment", "commodity", "weight", "temperature", "miles", "rate"].map((key) => (
            <input key={key} value={review[key] || ""} onChange={(event) => setReview({ ...review, [key]: event.target.value })} placeholder={key} className="mw-input w-full" data-testid={`dispatch-field-${key}`} />
          ))}
        </div>
        {(review.stops || []).map((stop, index) => (
          <div key={index} className="mt-3 grid gap-2 rounded-md border border-slate-800 p-3 sm:grid-cols-2" data-testid={`dispatch-stop-${index}`}>
            {["type", "company", "address", "city", "region", "appointment", "contact", "phone", "references", "instructions"].map((key) => (
              <input
                key={key}
                value={stop[key] || ""}
                onChange={(event) => {
                  const stops = review.stops.map((item, stopIndex) => (stopIndex === index ? { ...item, [key]: event.target.value } : item));
                  setReview({ ...review, stops });
                }}
                placeholder={key}
                className="mw-input w-full"
              />
            ))}
          </div>
        ))}
        <button type="button" className="mt-3 text-sm text-orange-400" onClick={() => setReview({ ...review, stops: [...review.stops, { ...blank.stops[0] }] })}>Add stop</button>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <select value={driverId} onChange={(event) => setDriverId(event.target.value)} className="mw-input" data-testid="dispatch-driver">
            <option value="">Approved driver</option>
            {drivers.filter((driver) => driver.status === "approved").map((driver) => (
              <option key={driver.id} value={driver.id}>{driver.name} · {driver.truck}</option>
            ))}
          </select>
          <input value={truck} onChange={(event) => setTruck(event.target.value)} placeholder="Truck" className="mw-input" data-testid="dispatch-truck" />
          <input value={trailer} onChange={(event) => setTrailer(event.target.value)} placeholder="Trailer" className="mw-input" data-testid="dispatch-trailer" />
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={attach} onChange={(event) => setAttach(event.target.checked)} data-testid="dispatch-attach" />
          Attach the original rate confirmation for the driver
        </label>
        <button type="button" onClick={assign} className="font-condensed mt-4 min-h-11 rounded-md bg-orange-600 px-4 text-sm font-bold uppercase text-white" data-testid="dispatch-assign">Assign</button>
      </section>

      <section className="mt-8">
        <h2 className="font-condensed text-xl font-bold uppercase text-white">Drivers</h2>
        <ul className="mt-3 space-y-2">
          {drivers.map((driver) => (
            <li key={driver.id} className="rounded-md border border-slate-800 bg-[#111827] p-3 text-sm" data-testid={`dispatch-driver-${driver.id}`}>
              <p className="text-white">{driver.name} · {driver.email} · {driver.phone} · {driver.truck} · {driver.status}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="rounded border border-slate-600 px-3 py-2 text-xs" onClick={() => act(`/dispatch/drivers/${driver.id}/approve`)}>Approve</button>
                <button type="button" className="rounded border border-slate-600 px-3 py-2 text-xs" onClick={() => act(`/dispatch/drivers/${driver.id}/disable`)}>Disable</button>
                <button type="button" className="rounded border border-slate-600 px-3 py-2 text-xs" onClick={() => act(`/dispatch/drivers/${driver.id}/reset`)}>Reset password</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-condensed text-xl font-bold uppercase text-white">Loads</h2>
        <ul className="mt-3 space-y-2">
          {loads.map((load) => (
            <li key={load.id} className="rounded-md border border-slate-800 bg-[#111827] p-3 text-sm text-slate-300" data-testid={`dispatch-load-${load.id}`}>
              {load.payload?.load_no || load.id} · {load.status} · {load.truck}
              <span className="mt-1 block text-xs text-slate-500">
                {events.filter((event) => event.load_id === load.id).map((event) => `${event.status} @ ${event.at}`).join(" · ")}
              </span>
              {fuelPlans.filter((plan) => plan.trip_id === load.id).slice(0, 1).map((plan) => (
                <span key={plan.id} className="mt-1 block text-xs text-orange-300" data-testid={`dispatch-fuel-${load.id}`}>
                  Fuel: {plan.title} · {plan.valid_date}{plan.stale ? " · stale" : ""} · {(plan.stops || []).length} stops
                </span>
              ))}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-condensed text-xl font-bold uppercase text-white">Submissions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <input value={nameFilter} onChange={(event) => setNameFilter(event.target.value)} placeholder="Guest name" className="mw-input" data-testid="dispatch-filter-name" />
          <input value={unitFilter} onChange={(event) => setUnitFilter(event.target.value)} placeholder="Unit" className="mw-input" data-testid="dispatch-filter-unit" />
          <button type="button" className="rounded border border-slate-600 px-3 text-sm" onClick={() => loadAll()}>Filter</button>
        </div>
        <ul className="mt-3 space-y-2">
          {submissions.map((item) => (
            <li key={item.id} className="rounded-md border border-slate-800 bg-[#111827] p-3 text-sm text-slate-300" data-testid={`dispatch-submission-${item.id}`}>
              {item.kind} · {item.subject} · {item.guest_name || "account"} · {item.unit || ""}
              {item.body ? <pre className="mt-2 whitespace-pre-wrap text-xs text-slate-400">{item.body}</pre> : null}
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="text-orange-400"
                  onClick={async () => {
                    const response = await axios.get(`${API}/dispatch/submissions/${item.id}/file`, { headers, responseType: "blob", timeout: 30000 });
                    const url = URL.createObjectURL(response.data);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `${item.kind || "submission"}.pdf`;
                    link.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Download
                </button>
                <select className="mw-input" defaultValue="" onChange={(event) => event.target.value && axios.post(`${API}/dispatch/submissions/${item.id}/link`, { driver_id: event.target.value }, { headers }).then(() => loadAll())}>
                  <option value="">Link to driver</option>
                  {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
                </select>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
