import axios from "axios";
import { API, BACKEND_URL } from "@/data/site";
import { askGuestIdentity } from "@/components/GuestSendHost";
import { authHeaders, deviceId, getToken, readGuest } from "@/lib/driverAuth";

const dataUrlToBlob = async (dataUrl) => {
  const res = await fetch(dataUrl);
  return res.blob();
};

export const collectPhotos = (draft) => {
  const photos = [];
  (draft.photos || []).forEach((photo) => photos.push(photo));
  (draft.loads || []).forEach((load) => (load.photos || []).forEach((photo) => photos.push(photo)));
  (draft.trips || []).forEach((trip) => {
    (trip.photos || []).forEach((photo) => photos.push(photo));
    (trip.fuels || []).forEach((fuel) => (fuel.photos || []).forEach((photo) => photos.push(photo)));
  });
  (draft.fuels || []).forEach((fuel) => (fuel.photos || []).forEach((photo) => photos.push(photo)));
  return photos;
};

export const submitDriverPacket = async ({ kind, subject, body, pdfBlob, filename, photos = [] }) => {
  if (!BACKEND_URL) {
    const err = new Error("no-backend");
    err.code = "unavailable";
    throw err;
  }
  const form = new FormData();
  form.append("kind", kind);
  form.append("subject", subject);
  form.append("body", body);
  form.append("pdf", pdfBlob, filename);
  const headers = { ...authHeaders() };
  let guestSend = false;
  if (!getToken()) {
    let guest = readGuest();
    if (!guest?.name || !guest?.unit) guest = await askGuestIdentity();
    form.append("guest_name", guest.name);
    form.append("unit", guest.unit);
    form.append("device_id", guest.device_id || deviceId());
    guestSend = true;
  }
  for (const photo of photos) {
    const blob = photo.blob || (photo.dataUrl ? await dataUrlToBlob(photo.dataUrl) : null);
    if (blob) form.append("photos", blob, photo.name || "photo.jpg");
  }
  try {
    const { data } = await axios.post(`${API}/driver/submit`, form, { timeout: 45000, headers });
    if (guestSend) window.dispatchEvent(new Event("mw-guest-sent"));
    return data;
  } catch (error) {
    const status = error?.response?.status;
    const detail = error?.response?.data?.detail;
    const err = new Error(typeof detail === "string" ? detail : "send-failed");
    err.code = status === 503 ? "unavailable" : "failed";
    err.status = status;
    throw err;
  }
};

export const downloadPdf = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
