// ضغط وتصغير الصور في المتصفح وتحويلها لـ Base64 (Data URL)
// الفلو: المستخدم يختار الصورة ← تتضغط وتتصغر على Canvas ← تتحول Base64 ←
// تتخزن في Firebase Realtime Database جوه بيانات المدرس ← تظهر في الأدمن والموقع.
export const DEFAULT_MAX_SIZE = 720; // أقصى طول أو عرض بالبكسل
export const DEFAULT_QUALITY = 0.82; // جودة JPEG الابتدائية
export const MAX_IMAGE_BYTES = 300 * 1024; // أقصى حجم مقبول للصورة بعد الضغط

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("مش قادر أقرا الملف"));
    reader.readAsDataURL(file);
  });
}

async function loadBitmap(file) {
  // createImageBitmap بيحل مشكلة دوران صور الموبايل (EXIF) لوحده
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // بعض المتصفحات القديمة مش بتدعم الخيارات دي، بنكمل بالطريقة العادية
    }
  }
  const dataUrl = await readAsDataUrl(file);
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("الملف المختار مش صورة صالحة"));
    image.src = dataUrl;
  });
}

// عدد البايتات التقريبي جوه الـ Base64
export function dataUrlBytes(dataUrl) {
  if (!dataUrl) return 0;
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  return Math.round((base64.length * 3) / 4);
}

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return bytes + " بايت";
  return Math.round(bytes / 1024) + " كيلوبايت";
}

// بيرجع { dataUrl, width, height, bytes, quality }
export async function compressImage(
  file,
  { maxSize = DEFAULT_MAX_SIZE, quality = DEFAULT_QUALITY } = {}
) {
  if (!file) throw new Error("مفيش صورة مختارة");
  if (file.type && !file.type.startsWith("image/")) {
    throw new Error("الملف المختار مش صورة");
  }

  const bitmap = await loadBitmap(file);
  const srcWidth = bitmap.width || bitmap.naturalWidth || 0;
  const srcHeight = bitmap.height || bitmap.naturalHeight || 0;
  if (!srcWidth || !srcHeight) throw new Error("مقدرتش أقرا أبعاد الصورة");

  const scale = Math.min(1, maxSize / Math.max(srcWidth, srcHeight));
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  // خلفية غامقة بدل الشفافية عشان صور PNG الشفافة متطلعش سودة
  ctx.fillStyle = "#0d1426";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  if (typeof bitmap.close === "function") bitmap.close();

  let q = quality;
  let dataUrl = canvas.toDataURL("image/jpeg", q);
  while (dataUrlBytes(dataUrl) > MAX_IMAGE_BYTES && q > 0.4) {
    q = Math.round((q - 0.08) * 100) / 100;
    dataUrl = canvas.toDataURL("image/jpeg", q);
  }

  return {
    dataUrl,
    width,
    height,
    bytes: dataUrlBytes(dataUrl),
    quality: q,
  };
}
