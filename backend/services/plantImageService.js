const MAX_PIXELS = 40_000_000;
const MAX_OUTPUT_BYTES = 12 * 1024 * 1024;
const DEFAULT_MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const SUPPORTED_FORMATS = new Set(['jpeg', 'png', 'webp', 'avif', 'heif']);
const MIME_FORMATS = new Map([
  ['image/jpeg', 'jpeg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/avif', 'heif'],
  ['image/heic', 'heif'],
]);

export function getMaxImageBytes() {
  const configuredLimit = Number(process.env.AI_MAX_IMAGE_BYTES);
  return Number.isSafeInteger(configuredLimit) && configuredLimit > 0
    ? configuredLimit
    : DEFAULT_MAX_IMAGE_BYTES;
}

function createImageError(status, message) {
  const error = new Error(message);
  error.statusCode = status;
  error.status = status === 413 ? 'IMAGE_TOO_LARGE' : 'INVALID_IMAGE';
  return error;
}

let sharpModule = null;
let sharpLoadAttempted = false;

async function getSharp() {
  if (sharpLoadAttempted) return sharpModule;
  sharpLoadAttempted = true;
  try {
    const mod = await import('sharp');
    sharpModule = mod.default || mod;
    return sharpModule;
  } catch (err) {
    console.warn('[plantImageService] Native sharp module is not available in current environment:', err.message);
    sharpModule = null;
    return null;
  }
}

function detectImageFormat(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    return 'jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4E &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0D &&
    buffer[5] === 0x0A &&
    buffer[6] === 0x1A &&
    buffer[7] === 0x0A
  ) {
    return 'png';
  }
  // WebP: RIFF .... WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function parseDimensionsFallback(buffer, format) {
  if (format === 'png' && buffer.length >= 24) {
    return {
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20),
    };
  }
  if (format === 'jpeg') {
    let offset = 2;
    while (offset < buffer.length - 8) {
      if (buffer[offset] !== 0xFF) break;
      const marker = buffer[offset + 1];
      if (marker === 0xC0 || marker === 0xC2) {
        return {
          height: buffer.readUInt16BE(offset + 5),
          width: buffer.readUInt16BE(offset + 7),
        };
      }
      const len = buffer.readUInt16BE(offset + 2);
      offset += 2 + len;
    }
  }
  return null;
}

export async function preprocessPlantImage(buffer, uploadMimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16) {
    throw createImageError(400, 'Please upload valid JPEG, PNG, or WebP image data.');
  }
  if (buffer.length > getMaxImageBytes()) {
    throw createImageError(413, 'Image exceeds the configured upload size limit.');
  }

  const sharp = await getSharp();

  // If sharp is available, use it for full preprocessing, rotation, resizing & mozjpeg compression
  if (sharp) {
    let metadata;
    try {
      metadata = await sharp(buffer, {
        failOn: 'error',
        limitInputPixels: MAX_PIXELS,
        animated: false,
      }).metadata();
    } catch {
      throw createImageError(
        400,
        'This image format could not be decoded. Upload a valid JPEG, PNG, WebP, or AVIF image.',
      );
    }

    if (!SUPPORTED_FORMATS.has(metadata.format) || !metadata.width || !metadata.height) {
      throw createImageError(
        400,
        'This image format is not supported. Upload a JPEG, PNG, WebP, or AVIF image.',
      );
    }
    const expectedFormat = MIME_FORMATS.get(uploadMimeType?.toLowerCase());
    if (
      uploadMimeType
      && uploadMimeType !== 'application/octet-stream'
      && (!expectedFormat || expectedFormat !== metadata.format)
    ) {
      throw createImageError(400, 'The image content does not match its declared MIME type.');
    }

    let processed;
    try {
      for (const quality of [90, 85, 80, 75]) {
        processed = await sharp(buffer, {
          failOn: 'error',
          limitInputPixels: MAX_PIXELS,
          animated: false,
        })
          .rotate()
          .resize({
            width: 2048,
            height: 2048,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .jpeg({
            quality,
            chromaSubsampling: '4:4:4',
            mozjpeg: true,
          })
          .toBuffer();

        if (processed.length <= MAX_OUTPUT_BYTES) break;
      }
    } catch {
      throw createImageError(400, 'The image could not be prepared for analysis. Try another image.');
    }

    if (!processed || processed.length > MAX_OUTPUT_BYTES) {
      throw createImageError(413, 'The prepared image is too large to analyze. Choose a smaller image.');
    }
    const processedMetadata = await sharp(processed).metadata();

    return {
      buffer: processed,
      width: metadata.width,
      height: metadata.height,
      processedWidth: processedMetadata.width,
      processedHeight: processedMetadata.height,
      format: metadata.format,
      mimeType: 'image/jpeg',
    };
  }

  // Graceful fallback when sharp native binary is not available in runtime
  const detectedFormat = detectImageFormat(buffer);
  if (!detectedFormat) {
    throw createImageError(
      400,
      'This image format could not be decoded. Upload a valid JPEG, PNG, or WebP image.',
    );
  }

  const expectedMime = MIME_FORMATS.get(uploadMimeType?.toLowerCase());
  if (
    uploadMimeType
    && uploadMimeType !== 'application/octet-stream'
    && expectedMime
    && expectedMime !== detectedFormat
  ) {
    throw createImageError(400, 'The image content does not match its declared MIME type.');
  }

  if (buffer.length > MAX_OUTPUT_BYTES) {
    throw createImageError(413, 'The uploaded image exceeds the 12MB limit. Please upload a smaller image.');
  }

  const dims = parseDimensionsFallback(buffer, detectedFormat);
  const width = dims?.width || 1024;
  const height = dims?.height || 1024;

  return {
    buffer,
    width,
    height,
    processedWidth: width,
    processedHeight: height,
    format: detectedFormat,
    mimeType: detectedFormat === 'jpeg' ? 'image/jpeg' : detectedFormat === 'png' ? 'image/png' : 'image/webp',
  };
}
