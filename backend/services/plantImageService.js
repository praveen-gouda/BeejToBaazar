import sharp from 'sharp';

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

export async function preprocessPlantImage(buffer, uploadMimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16) {
    throw createImageError(400, 'Please upload valid JPEG, PNG, or WebP image data.');
  }
  if (buffer.length > getMaxImageBytes()) {
    throw createImageError(413, 'Image exceeds the configured upload size limit.');
  }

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

  if (processed.length > MAX_OUTPUT_BYTES) {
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
