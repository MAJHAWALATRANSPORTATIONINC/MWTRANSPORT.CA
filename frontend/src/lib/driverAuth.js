import axios from "axios";
import { API } from "@/data/site";

const TOKEN_KEY = "mw-driver-token";
const DRIVER_KEY = "mw-driver-account";
const DEVICE_KEY = "mw-driver-device";
const GUEST_KEY = "mw-driver-guest";

export const deviceId = () => {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = (crypto.randomUUID && crypto.randomUUID()) || `dev-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
};

export const getToken = () => localStorage.getItem(TOKEN_KEY) || "";

export const getDriver = () => {
  try {
    return JSON.parse(localStorage.getItem(DRIVER_KEY) || "null");
  } catch {
    return null;
  }
};

export const saveSession = (token, driver) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(DRIVER_KEY, JSON.stringify(driver));
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(DRIVER_KEY);
};

export const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const readGuest = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_KEY) || "null");
  } catch {
    return null;
  }
};

export const saveGuest = (name, unit) => {
  const guest = { name: name.trim(), unit: unit.trim(), device_id: deviceId() };
  localStorage.setItem(GUEST_KEY, JSON.stringify(guest));
  return guest;
};

export const claimGuestSends = async () => {
  if (!getToken()) return;
  await axios.post(`${API}/driver/claim`, { device_id: deviceId() }, { headers: authHeaders(), timeout: 20000 }).catch(() => {});
};

export const subscribeTripPush = async () => {
  if (!getToken() || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
  try {
    const { data } = await axios.get(`${API}/driver/vapid-public-key`, { timeout: 15000 });
    if (!data?.key) return;
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return;
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: data.key,
    });
    await axios.post(`${API}/driver/push`, subscription.toJSON(), { headers: authHeaders(), timeout: 15000 });
  } catch {
    // Push stays optional when the browser or VAPID keys are not ready.
  }
};
