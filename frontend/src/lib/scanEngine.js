const OPENCV_SRC = "/vendor/opencv.js";
const JSCANIFY_SRC = "/vendor/jscanify.js";

let scannerPromise = null;

const loadScript = (src) =>
  new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "1") resolve();
      else existing.addEventListener("load", () => resolve(), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = "1";
      resolve();
    };
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.body.appendChild(script);
  });

const waitForOpenCv = () =>
  new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (window.cv && window.cv.Mat) {
        resolve(window.cv);
        return;
      }
      if (Date.now() - started > 12000) {
        reject(new Error("OpenCV timed out"));
        return;
      }
      window.setTimeout(tick, 80);
    };
    if (window.cv && typeof window.cv.then === "function") {
      window.cv.then((ready) => {
        window.cv = ready;
      }).catch(() => {});
    } else if (window.cv && !window.cv.Mat) {
      window.cv.onRuntimeInitialized = () => resolve(window.cv);
    }
    tick();
  });

export const loadScanner = () => {
  if (!scannerPromise) {
    scannerPromise = (async () => {
      await loadScript(OPENCV_SRC);
      await waitForOpenCv();
      await loadScript(JSCANIFY_SRC);
      if (!window.jscanify) throw new Error("jscanify unavailable");
      return new window.jscanify();
    })().catch((error) => {
      scannerPromise = null;
      throw error;
    });
  }
  return scannerPromise;
};

export const defaultCorners = (width, height) => {
  const insetX = Math.round(width * 0.08);
  const insetY = Math.round(height * 0.08);
  return {
    topLeftCorner: { x: insetX, y: insetY },
    topRightCorner: { x: width - insetX, y: insetY },
    bottomLeftCorner: { x: insetX, y: height - insetY },
    bottomRightCorner: { x: width - insetX, y: height - insetY },
  };
};

const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) => window.setTimeout(() => reject(new Error("scanner timeout")), ms)),
  ]);

export const detectPaperQuad = (image) => {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  const scale = Math.min(1, 420 / Math.max(width, height));
  const cw = Math.max(1, Math.round(width * scale));
  const ch = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, cw, ch);
  const data = ctx.getImageData(0, 0, cw, ch).data;
  const sample = (x, y) => {
    const i = (y * cw + x) * 4;
    return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  };
  const background = (sample(2, 2) + sample(cw - 3, 2) + sample(2, ch - 3) + sample(cw - 3, ch - 3)) / 4;
  const threshold = Math.min(210, background + 45);
  let tl = null;
  let tr = null;
  let bl = null;
  let br = null;
  let count = 0;
  for (let y = 0; y < ch; y += 1) {
    for (let x = 0; x < cw; x += 1) {
      if (sample(x, y) < threshold) continue;
      count += 1;
      const point = { x, y };
      if (!tl || x + y < tl.x + tl.y) tl = point;
      if (!br || x + y > br.x + br.y) br = point;
      if (!tr || x - y > tr.x - tr.y) tr = point;
      if (!bl || y - x > bl.y - bl.x) bl = point;
    }
  }
  if (count < cw * ch * 0.08 || !tl || !tr || !bl || !br) return defaultCorners(width, height);
  const up = (point) => ({ x: point.x / scale, y: point.y / scale });
  return {
    topLeftCorner: up(tl),
    topRightCorner: up(tr),
    bottomLeftCorner: up(bl),
    bottomRightCorner: up(br),
  };
};

export const detectCorners = async (image) => {
  const fallback = detectPaperQuad(image);
  try {
    const scanner = await withTimeout(loadScanner(), 4000);
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    const mat = window.cv.imread(canvas);
    const contour = scanner.findPaperContour(mat);
    const corners = scanner.getCornerPoints(contour);
    mat.delete();
    if (corners?.topLeftCorner && corners?.topRightCorner && corners?.bottomLeftCorner && corners?.bottomRightCorner) {
      return corners;
    }
  } catch {
    /* fall back to paper-edge detection */
  }
  return fallback;
};

const solveHomography = (from, to) => {
  const matrix = [];
  for (let i = 0; i < 4; i += 1) {
    const { x, y } = from[i];
    const { x: u, y: v } = to[i];
    matrix.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    matrix.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let col = 0; col < 8; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < 8; row += 1) {
      if (Math.abs(matrix[row][col]) > Math.abs(matrix[pivot][col])) pivot = row;
    }
    [matrix[col], matrix[pivot]] = [matrix[pivot], matrix[col]];
    const divisor = matrix[col][col] || 1e-8;
    for (let k = col; k < 9; k += 1) matrix[col][k] /= divisor;
    for (let row = 0; row < 8; row += 1) {
      if (row === col) continue;
      const factor = matrix[row][col];
      for (let k = col; k < 9; k += 1) matrix[row][k] -= factor * matrix[col][k];
    }
  }
  return matrix.map((row) => row[8]);
};

const warpFallback = async (image, corners, width, height) => {
  const source = document.createElement("canvas");
  source.width = image.naturalWidth || image.width;
  source.height = image.naturalHeight || image.height;
  const sourceCtx = source.getContext("2d");
  sourceCtx.drawImage(image, 0, 0);
  const src = sourceCtx.getImageData(0, 0, source.width, source.height);
  const dest = document.createElement("canvas");
  dest.width = width;
  dest.height = height;
  const destCtx = dest.getContext("2d");
  const out = destCtx.createImageData(width, height);
  const h = solveHomography(
    [
      { x: 0, y: 0 },
      { x: width - 1, y: 0 },
      { x: 0, y: height - 1 },
      { x: width - 1, y: height - 1 },
    ],
    [corners.topLeftCorner, corners.topRightCorner, corners.bottomLeftCorner, corners.bottomRightCorner],
  );
  for (let y = 0; y < height; y += 1) {
    if (y % 40 === 0) await new Promise((resolve) => window.setTimeout(resolve, 0));
    for (let x = 0; x < width; x += 1) {
      const denom = h[6] * x + h[7] * y + 1;
      const sx = Math.round((h[0] * x + h[1] * y + h[2]) / denom);
      const sy = Math.round((h[3] * x + h[4] * y + h[5]) / denom);
      const di = (y * width + x) * 4;
      if (sx < 0 || sy < 0 || sx >= source.width || sy >= source.height) {
        out.data[di] = 255;
        out.data[di + 1] = 255;
        out.data[di + 2] = 255;
        out.data[di + 3] = 255;
        continue;
      }
      const si = (sy * source.width + sx) * 4;
      out.data[di] = src.data[si];
      out.data[di + 1] = src.data[si + 1];
      out.data[di + 2] = src.data[si + 2];
      out.data[di + 3] = 255;
    }
  }
  destCtx.putImageData(out, 0, 0);
  return dest;
};

export const flattenPage = async (image, corners) => {
  const width = 1000;
  const height = 1294;
  try {
    const scanner = await withTimeout(loadScanner(), 4000);
    const canvas = scanner.extractPaper(image, width, height, corners);
    if (canvas) return canvas;
  } catch {
    /* use the canvas fallback */
  }
  return warpFallback(image, corners, width, height);
};

export const enhanceScan = (canvas, mode = "bw") => {
  const ctx = canvas.getContext("2d");
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  let min = 255;
  let max = 0;
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (gray < min) min = gray;
    if (gray > max) max = gray;
  }
  const span = Math.max(1, max - min);
  for (let i = 0; i < data.length; i += 4) {
    let r = ((data[i] - min) / span) * 255;
    let g = ((data[i + 1] - min) / span) * 255;
    let b = ((data[i + 2] - min) / span) * 255;
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    if (mode === "bw") {
      const value = gray > 168 ? 255 : gray < 92 ? 0 : Math.round((gray - 92) * (255 / 76));
      r = g = b = value;
    } else if (gray > 210) {
      r = g = b = 255;
    }
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
  const copy = new Uint8ClampedArray(data);
  const w = canvas.width;
  for (let y = 1; y < canvas.height - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c += 1) {
        const sharp = copy[i + c] * 5 - copy[i - 4 + c] - copy[i + 4 + c] - copy[i - w * 4 + c] - copy[i + w * 4 + c];
        data[i + c] = Math.max(0, Math.min(255, sharp));
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};

export const rotateCanvas = (canvas, turns = 1) => {
  const next = document.createElement("canvas");
  const quarter = ((turns % 4) + 4) % 4;
  next.width = quarter % 2 ? canvas.height : canvas.width;
  next.height = quarter % 2 ? canvas.width : canvas.height;
  const ctx = next.getContext("2d");
  ctx.translate(next.width / 2, next.height / 2);
  ctx.rotate((quarter * Math.PI) / 2);
  ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
  return next;
};

export const canvasToJpeg = (canvas, quality = 0.62) =>
  new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));

export const assessQuality = (canvas) => {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let sum = 0;
  let bright = 0;
  let lapSum = 0;
  let lapSq = 0;
  let count = 0;
  const grayAt = (x, y) => {
    const i = (y * width + x) * 4;
    return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  };
  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      const gray = grayAt(x, y);
      sum += gray;
      if (gray > 245) bright += 1;
      const lap = grayAt(x, y) * 4 - grayAt(x - 1, y) - grayAt(x + 1, y) - grayAt(x, y - 1) - grayAt(x, y + 1);
      lapSum += lap;
      lapSq += lap * lap;
      count += 1;
    }
  }
  const mean = sum / Math.max(1, count);
  const variance = lapSq / Math.max(1, count) - (lapSum / Math.max(1, count)) ** 2;
  const glare = bright / Math.max(1, count);
  const reasons = [];
  if (variance < 18) reasons.push("blur");
  if (mean < 55) reasons.push("dark");
  if (glare > 0.18) reasons.push("glare");
  return { ok: reasons.length === 0, reasons, mean, variance, glare };
};

export const removeShadows = (canvas) => {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  const smallW = Math.max(8, Math.round(width / 16));
  const smallH = Math.max(8, Math.round(height / 16));
  const small = document.createElement("canvas");
  small.width = smallW;
  small.height = smallH;
  small.getContext("2d").drawImage(canvas, 0, 0, smallW, smallH);
  const bg = small.getContext("2d").getImageData(0, 0, smallW, smallH).data;
  for (let y = 0; y < height; y += 1) {
    const sy = Math.min(smallH - 1, Math.round((y / height) * (smallH - 1)));
    for (let x = 0; x < width; x += 1) {
      const sx = Math.min(smallW - 1, Math.round((x / width) * (smallW - 1)));
      const bi = (sy * smallW + sx) * 4;
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c += 1) {
        const background = Math.max(32, bg[bi + c]);
        data[i + c] = Math.max(0, Math.min(255, (data[i + c] / background) * 220));
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};

export const uprightCanvas = (canvas) => (canvas.width > canvas.height * 1.08 ? rotateCanvas(canvas, 1) : canvas);

export const detectCornersFromSource = async (source) => {
  const image = source instanceof HTMLCanvasElement
    ? await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.src = source.toDataURL("image/jpeg", 0.7);
      })
    : source;
  return detectCorners(image);
};
