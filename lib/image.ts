// Shrinks phone photos in the browser before upload (PERF-1). Base64 inside JSON
// adds a third, so a 3.5 MB photo passed Vercel's 4.5 MB body limit only on
// paper. A 2000 px JPEG keeps Bangla print legible and is usually under 1 MB.

/** Longest edge, in pixels, of the image we upload. */
export const MAX_EDGE_PX = 2000;
/** JPEG quality used when re-encoding. */
export const JPEG_QUALITY = 0.85;
/** Largest file we try to read at all; bigger photos are refused before decoding. */
export const MAX_INPUT_BYTES = 15 * 1024 * 1024;
/** Largest image we send, in bytes; matches the server's base64 cap (lib/validate.ts). */
export const MAX_UPLOAD_BYTES = 3_400_000;

/** Returns the size that fits inside maxEdge on the long side, keeping the aspect ratio. */
export function fitWithin(width: number, height: number, maxEdge = MAX_EDGE_PX): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Returns whichever blob to upload: the smaller one that fits, or null when neither does. */
export function pickUpload<T extends { size: number }>(original: T | null, shrunk: T | null, maxBytes = MAX_UPLOAD_BYTES): T | null {
  const candidates = [shrunk, original].filter((b): b is T => !!b && b.size <= maxBytes);
  if (candidates.length === 0) return null;
  return candidates.reduce((a, b) => (b.size < a.size ? b : a));
}

async function decode(file: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if (typeof createImageBitmap === "function") {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => {} };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Returns a downscaled JPEG, or null when this browser cannot decode the file (for example HEIC). */
export async function shrinkImage(file: Blob): Promise<Blob | null> {
  let decoded: Awaited<ReturnType<typeof decode>>;
  try {
    decoded = await decode(file);
  } catch {
    return null;
  }
  try {
    const { width, height } = fitWithin(decoded.width, decoded.height);
    if (!width || !height) return null;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    // JPEG has no transparency; paint white so transparent PNG areas don't turn black.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(decoded.source, 0, 0, width, height);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  } finally {
    decoded.close();
  }
}

/** Returns the blob as base64 without the data-URL prefix. */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || "").split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
