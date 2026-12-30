const DB_NAME = "mw-drivers-db";
const DB_VERSION = 1;
export const PROFILE_KEY = "mw-driver-profile";

const openDb = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("drafts")) db.createObjectStore("drafts");
      if (!db.objectStoreNames.contains("history")) db.createObjectStore("history", { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const withStore = async (storeName, mode, fn) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const result = fn(store);
    tx.oncomplete = () => resolve(result?.result ?? result);
    tx.onerror = () => reject(tx.error);
  });
};

export const loadDraft = async (key) => {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("drafts", "readonly");
      const req = tx.objectStore("drafts").get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
};

export const saveDraft = async (key, value) => {
  try {
    await withStore("drafts", "readwrite", (store) => store.put(value, key));
  } catch {
    /* private mode / quota */
  }
};

export const clearDraft = async (key) => {
  try {
    await withStore("drafts", "readwrite", (store) => store.delete(key));
  } catch {
    /* ignore */
  }
};

export const listHistory = async () => {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("history", "readonly");
      const req = tx.objectStore("history").getAll();
      req.onsuccess = () => {
        const rows = req.result || [];
        rows.sort((a, b) => String(b.sentAt || b.createdAt).localeCompare(String(a.sentAt || a.createdAt)));
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
};

export const saveHistory = async (record) => {
  await withStore("history", "readwrite", (store) => store.put(record));
};

export const deleteHistory = async (id) => {
  await withStore("history", "readwrite", (store) => store.delete(id));
};

export const loadProfile = () => {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");
  } catch {
    return {};
  }
};

export const saveProfile = (profile) => {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* ignore */
  }
};

export const newId = () => `mw-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
