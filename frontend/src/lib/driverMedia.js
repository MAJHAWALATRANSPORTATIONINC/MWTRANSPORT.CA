const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.72;

export const stampTime = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });

export const compressAndStamp = async (file, stampLines = []) => {
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  const lines = stampLines.filter(Boolean);
  if (lines.length) {
    const fontSize = Math.max(14, Math.round(width * 0.028));
    ctx.font = `700 ${fontSize}px sans-serif`;
    const padding = Math.round(fontSize * 0.45);
    const lineHeight = Math.round(fontSize * 1.25);
    const textWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const boxW = textWidth + padding * 2;
    const boxH = lineHeight * lines.length + padding * 2;
    const x = padding;
    const y = height - boxH - padding;
    ctx.fillStyle = "rgba(11, 19, 43, 0.78)";
    ctx.fillRect(x, y, boxW, boxH);
    ctx.fillStyle = "#F8FAFC";
    lines.forEach((line, i) => {
      ctx.fillText(line, x + padding, y + padding + fontSize + i * lineHeight);
    });
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  return {
    id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg",
    type: "image/jpeg",
    dataUrl,
    blob,
    width,
    height,
    takenAt: new Date().toISOString(),
  };
};

export const compressImageFile = async (file) => {
  if (!file || !String(file.type || "").startsWith("image/")) return file;
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").drawImage(img, 0, 0, width, height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob) return file;
  const name = (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], name, { type: "image/jpeg" });
};

export const readLocation = () =>
  new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
    );
  });
