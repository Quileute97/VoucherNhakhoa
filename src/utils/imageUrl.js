/**
 * Chuẩn hóa URL ảnh nhúng, hỗ trợ trực tiếp mọi định dạng link chia sẻ Google Drive:
 * - https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing
 * - https://drive.google.com/file/d/<FILE_ID>/preview
 * - https://drive.google.com/open?id=<FILE_ID>
 * - https://drive.google.com/uc?id=<FILE_ID>&export=view
 * - https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w1200
 * - https://lh3.googleusercontent.com/d/<FILE_ID>=w1600
 */

export function extractGoogleDriveFileId(rawUrl = '') {
  const input = String(rawUrl || '').trim();
  if (!input) return '';

  // 1. /file/d/<ID>/... or /d/<ID>
  const filePathMatch = input.match(
    /(?:drive\.google\.com\/(?:file\/d|uc\/d)|lh3\.googleusercontent\.com\/d)\/([a-zA-Z0-9_-]{15,})/i
  );
  if (filePathMatch?.[1]) return filePathMatch[1];

  // 2. ?id=<ID> or &id=<ID> on drive.google.com
  if (/drive\.google\.com/i.test(input)) {
    const queryIdMatch = input.match(/[?&]id=([a-zA-Z0-9_-]{15,})/i);
    if (queryIdMatch?.[1]) return queryIdMatch[1];
  }

  return '';
}

export function isGoogleDriveUrl(rawUrl = '') {
  return Boolean(extractGoogleDriveFileId(rawUrl));
}

export function normalizeEmbedImageUrl(rawUrl = '', width = 1600) {
  const clean = String(rawUrl || '').trim();
  if (!clean) return '';

  const driveId = extractGoogleDriveFileId(clean);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}=w${width}`;
  }

  return clean;
}

export function getGoogleDriveFallbackUrl(rawUrl = '', width = 1600) {
  const driveId = extractGoogleDriveFileId(rawUrl);
  if (!driveId) return '';
  return `https://drive.google.com/thumbnail?id=${driveId}&sz=w${width}`;
}

/**
 * Handler `onError` dùng chung cho <img> hỗ trợ fallback Google Drive -> ảnh mặc định
 */
export function handleEmbedImageError(e, rawUrl = '', defaultFallback = '/hhdental/hero-implant.webp') {
  const img = e?.currentTarget;
  if (!img) return;
  const driveFallback = getGoogleDriveFallbackUrl(rawUrl || img.src);
  if (driveFallback && !img.dataset.triedDriveThumb) {
    img.dataset.triedDriveThumb = '1';
    img.src = driveFallback;
    return;
  }
  if (defaultFallback && img.src !== defaultFallback && !img.dataset.triedDefault) {
    img.dataset.triedDefault = '1';
    img.src = defaultFallback;
  }
}
