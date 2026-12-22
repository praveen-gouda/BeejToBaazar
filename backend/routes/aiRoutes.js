import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'url';
import { diagnoseCropDisease, askKrishiAssistant } from '../services/aiService.js';
import { cropDiseases } from '../database/data.js';
import { getMaxImageBytes } from '../services/plantImageService.js';

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const requestCounts = new Map();
let nextRateLimitCleanup = 0;
const allowedImageTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const allowedImageExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const MAX_FORM_FIELD_BYTES = 64 * 1024;

router.get('/samples', (req, res) => {
  const samples = cropDiseases.map((disease) => ({
    id: disease.id,
    crop: disease.crop,
    diseaseName: disease.diseaseName,
    sampleImage: disease.sampleImage,
    severity: disease.severity,
    isHealthy: disease.id === 'healthy-crop-leaf',
  }));
  res.json({ success: true, count: samples.length, samples });
});

function assignDiagnosisRequestId(req, res, next) {
  req.diagnosisRequestId = randomUUID();
  res.set('X-Request-Id', req.diagnosisRequestId);
  next();
}

function limitDiagnosisRequests(req, res, next) {
  const now = Date.now();
  const configuredWindow = Number(process.env.AI_RATE_LIMIT_WINDOW_MS);
  const configuredMaximum = Number(process.env.AI_RATE_LIMIT_MAX);
  const windowMs = Number.isFinite(configuredWindow) && configuredWindow > 0
    ? configuredWindow
    : RATE_LIMIT_WINDOW_MS;
  const maximum = Number.isFinite(configuredMaximum) && configuredMaximum > 0
    ? Math.max(1, Math.floor(configuredMaximum))
    : RATE_LIMIT_MAX_REQUESTS;
  const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
  const current = requestCounts.get(clientKey);
  const entry = current && current.resetAt > now
    ? current
    : { count: 0, resetAt: now + windowMs };

  if (entry.count >= maximum) {
    res.set('Retry-After', String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
    res.status(429).json({
      success: false,
      status: 'RATE_LIMITED',
      message: 'Too many image analyses were requested. Please wait before scanning another image.',
    });
    return;
  }

  if (now >= nextRateLimitCleanup) {
    for (const [key, value] of requestCounts) {
      if (value.resetAt <= now) requestCounts.delete(key);
    }
    nextRateLimitCleanup = now + Math.min(windowMs, 60_000);
  }
  if (!current && requestCounts.size >= 10_000) {
    res.status(503).json({
      success: false,
      status: 'RATE_LIMITER_BUSY',
      message: 'Image analysis is temporarily busy. Please try again shortly.',
    });
    return;
  }

  entry.count += 1;
  requestCounts.set(clientKey, entry);
  next();
}

function parseImageUpload(req, res, next) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: getMaxImageBytes(),
      fieldSize: MAX_FORM_FIELD_BYTES,
      files: 1,
      fields: 10,
    },
    fileFilter(request, file, callback) {
      const extension = path.extname(file.originalname).toLowerCase();
      const validMimeType = allowedImageTypes.has(file.mimetype);
      const supportedExtension = allowedImageExtensions.has(extension);
      if (!validMimeType && !(file.mimetype === 'application/octet-stream' && supportedExtension)) {
        callback(new Error('Upload a JPEG, PNG, WebP, or AVIF image.'));
        return;
      }
      callback(null, true);
    },
  });

  upload.single('image')(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    const isMulterError = error instanceof multer.MulterError;
    const isFileTooLarge = isMulterError && error.code === 'LIMIT_FILE_SIZE';
    const isFieldTooLarge = isMulterError && error.code === 'LIMIT_FIELD_VALUE';
    const statusCode = isFileTooLarge || isFieldTooLarge ? 413 : 400;
    const status = isFileTooLarge
      ? 'IMAGE_TOO_LARGE'
      : isFieldTooLarge
        ? 'REQUEST_FIELD_TOO_LARGE'
        : 'INVALID_UPLOAD';
    const message = isFileTooLarge
      ? 'Image exceeds the configured upload size limit.'
      : isFieldTooLarge
        ? 'An oversized text field was sent with the image. Upload image data as a file, not as Base64 form text.'
        : error.message || 'The image upload could not be processed.';
    console.warn(
      `[AI Doctor ${req.diagnosisRequestId}] Upload rejected code=${error.code || 'INVALID_UPLOAD'} field=${error.field || 'unknown'}`,
    );
    res.status(statusCode).json({
      success: false,
      status,
      message,
      requestId: req.diagnosisRequestId,
    });
  });
}

function decodeBase64Image(value) {
  const dataUrlMatch = /^data:(image\/(?:jpeg|png|webp|avif));base64,([\s\S]+)$/i.exec(value);
  if (value.startsWith('data:') && !dataUrlMatch) {
    const error = new Error('The image data URL must contain JPEG, PNG, WebP, or AVIF Base64 data.');
    error.statusCode = 400;
    error.status = 'INVALID_IMAGE';
    throw error;
  }

  const encoded = dataUrlMatch ? dataUrlMatch[2] : value;
  const uploadMimeType = dataUrlMatch ? dataUrlMatch[1].toLowerCase() : 'application/octet-stream';
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded) || encoded.length % 4 === 1) {
    const error = new Error('The image data is not valid Base64.');
    error.statusCode = 400;
    error.status = 'INVALID_IMAGE';
    throw error;
  }

  const maxEncodedBytes = Math.ceil(getMaxImageBytes() / 3) * 4;
  if (encoded.length > maxEncodedBytes) {
    const error = new Error('Image exceeds the configured upload size limit.');
    error.statusCode = 413;
    error.status = 'IMAGE_TOO_LARGE';
    throw error;
  }

  const padded = encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '=');
  const imageBuffer = Buffer.from(padded, 'base64');
  if (
    imageBuffer.length === 0
    || imageBuffer.length > getMaxImageBytes()
    || imageBuffer.toString('base64').replace(/=+$/, '') !== encoded.replace(/=+$/, '')
  ) {
    const tooLarge = imageBuffer.length > getMaxImageBytes();
    const error = new Error(tooLarge
      ? 'Image exceeds the configured upload size limit.'
      : 'The image data is not valid Base64.');
    error.statusCode = tooLarge ? 413 : 400;
    error.status = tooLarge ? 'IMAGE_TOO_LARGE' : 'INVALID_IMAGE';
    throw error;
  }

  return { imageBuffer, uploadMimeType };
}

router.get('/models', (req, res) => {
  const metadataPath = path.resolve(__dirname, '../ml_engine/models/model_metadata.json');
  try {
    if (!fs.existsSync(metadataPath)) {
      return res.status(404).json({ success: false, message: 'Model metadata not found.' });
    }

    return res.json({ success: true, ...JSON.parse(fs.readFileSync(metadataPath, 'utf8')) });
  } catch (error) {
    console.error('Error fetching AI model metadata:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to retrieve model metadata.' });
  }
});

router.post('/diagnose', assignDiagnosisRequestId, limitDiagnosisRequests, parseImageUpload, async (req, res) => {
  try {
    let imageBuffer;
    let uploadMimeType = 'image/jpeg';
    let filename = 'scan-upload.jpg';

    if (req.file) {
      imageBuffer = req.file.buffer;
      uploadMimeType = req.file.mimetype;
      filename = path.basename(req.file.originalname).replace(/[\r\n]/g, '').slice(0, 200);
    } else if (req.body?.base64Data || req.body?.image) {
      const base64Image = req.body.base64Data || req.body.image;
      if (typeof base64Image !== 'string') {
        return res.status(400).json({
          success: false,
          status: 'REQUEST_VALIDATION_ERROR',
          message: 'The image must be sent as a file or Base64 string.',
          requestId: req.diagnosisRequestId,
        });
      }
      ({ imageBuffer, uploadMimeType } = decodeBase64Image(base64Image));
      filename = 'captured-leaf.jpg';
    }

    if (!imageBuffer) {
      return res.status(400).json({
        success: false,
        status: 'NO_IMAGE_PROVIDED',
        message: 'Please upload a valid plant or leaf image.',
        requestId: req.diagnosisRequestId,
      });
    }

    if (process.env.NODE_ENV !== 'production') {
      console.info(
        `[AI Doctor ${req.diagnosisRequestId}] Upload received filename="${filename}" mime="${uploadMimeType}" bytes=${imageBuffer.length}`,
      );
    }

    const cropType = req.body?.cropType || req.body?.cropHint || '';
    const location = req.body?.location || '';
    const growthStage = req.body?.growthStage || '';
    const soilCondition = req.body?.soilCondition || '';

    const diagnosisResult = await diagnoseCropDisease({
      imageBuffer,
      filename,
      uploadMimeType,
      requestId: req.diagnosisRequestId,
      cropType,
      location,
      growthStage,
      soilCondition
    });

    res.json({
      success: true,
      status: diagnosisResult.confidenceLevel || diagnosisResult.confidence,
      message: 'AI Disease Analysis Complete',
      requestId: req.diagnosisRequestId,
      diagnosis: diagnosisResult,
      prescription: diagnosisResult.prescription || null,
      recommendation1: diagnosisResult.recommendation1 || null,
      recommendation2: diagnosisResult.recommendation2 || null,
      intelligentRecommendations: diagnosisResult.intelligentRecommendations || null
    });
  } catch (error) {
    console.error('Diagnosis route error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      status: error.status || 'AI_UNAVAILABLE',
      message: error.statusCode ? error.message : 'AI analysis is currently unavailable. Please try again.',
      requestId: req.diagnosisRequestId,
    });
  }
});

// POST /api/ai/assistant
// Multilingual AI Krishi Assistant (ಕೃಷಿ ಮಿತ್ರ / कृषि मित्र) powered by Google Gemini
router.post('/assistant', async (req, res) => {
  try {
    const { message, language = 'en', conversationHistory = [], context = {} } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A message prompt is required.'
      });
    }

    const assistantResult = await askKrishiAssistant({
      message: message.trim(),
      language,
      conversationHistory,
      context
    });

    res.json({
      success: true,
      ...assistantResult
    });
  } catch (error) {
    console.error('Krishi Assistant route error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'AI Krishi Assistant is currently busy. Please try again.'
    });
  }
});

export default router;
