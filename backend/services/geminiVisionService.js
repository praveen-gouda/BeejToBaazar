import { randomUUID } from 'node:crypto';
import { getGeminiApiKey, getGeminiCandidateModels } from './geminiConfig.js';

const DEFAULT_VISION_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_VISION_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];
const SUPPORTED_IMAGE_MODELS = new Set([DEFAULT_VISION_MODEL, ...FALLBACK_VISION_MODELS]);
const REQUEST_TIMEOUT_MS = 22_000;
const TOTAL_DIAGNOSIS_DEADLINE_MS = 48_000;

const plantAnalysisSchema = {
  type: 'OBJECT',
  properties: {
    isPlant: { type: 'STRING', enum: ['YES', 'NO', 'UNKNOWN'] },
    plantName: { type: 'STRING' },
    scientificName: { type: 'STRING' },
    cropCategory: { type: 'STRING' },
    plantPart: { type: 'STRING' },
    imageQuality: { type: 'STRING', enum: ['good', 'fair', 'poor', 'uncertain'] },
    imageQualityNotes: { type: 'STRING' },
    healthStatus: {
      type: 'STRING',
      enum: ['Healthy', 'Diseased', 'Pest Damage', 'Nutrient Deficiency', 'Unable to Determine'],
    },
    diseaseName: { type: 'STRING' },
    diseaseSeverity: {
      type: 'STRING',
      enum: ['Mild', 'Moderate', 'Severe', 'Not Visually Assessable', 'Not Applicable'],
    },
    confidence: { type: 'STRING', enum: ['Low', 'Moderate', 'High', 'Unable to Assess'] },
    visualSymptoms: { type: 'ARRAY', items: { type: 'STRING' } },
    visualObservations: { type: 'ARRAY', items: { type: 'STRING' } },
    possibleCauses: { type: 'ARRAY', items: { type: 'STRING' } },
    diseaseSpread: { type: 'ARRAY', items: { type: 'STRING' } },
    supportingVisualEvidence: { type: 'ARRAY', items: { type: 'STRING' } },
    recommendedTreatment: { type: 'ARRAY', items: { type: 'STRING' } },
    organicManagement: { type: 'ARRAY', items: { type: 'STRING' } },
    prevention: { type: 'ARRAY', items: { type: 'STRING' } },
    recoveryRecommendations: { type: 'ARRAY', items: { type: 'STRING' } },
    additionalChecks: { type: 'ARRAY', items: { type: 'STRING' } },
    diagnosisLimitations: { type: 'ARRAY', items: { type: 'STRING' } },
    alternatives: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          category: { type: 'STRING' },
          evidence: { type: 'STRING' },
        },
        required: ['name', 'category', 'evidence'],
      },
    },
  },
  required: [
    'isPlant',
    'plantName',
    'scientificName',
    'cropCategory',
    'plantPart',
    'imageQuality',
    'imageQualityNotes',
    'healthStatus',
    'diseaseName',
    'diseaseSeverity',
    'confidence',
    'visualSymptoms',
    'visualObservations',
    'possibleCauses',
    'diseaseSpread',
    'supportingVisualEvidence',
    'recommendedTreatment',
    'organicManagement',
    'prevention',
    'recoveryRecommendations',
    'additionalChecks',
    'diagnosisLimitations',
    'alternatives',
  ],
};

function createVisionError(statusCode, status, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.status = status;
  return error;
}

function getApiKey() {
  return getGeminiApiKey();
}

function getCandidateModels() {
  return getGeminiCandidateModels(DEFAULT_VISION_MODEL);
}

export function getVisionModelName() {
  const configuredModel = process.env.GEMINI_MODEL?.trim();
  return SUPPORTED_IMAGE_MODELS.has(configuredModel) ? configuredModel : DEFAULT_VISION_MODEL;
}

function isDevelopment() {
  return process.env.NODE_ENV !== 'production';
}

async function executeGeminiRequest(modelName, apiKey, image, prompt, requestId, timeoutMs = REQUEST_TIMEOUT_MS) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const generationConfig = {
    responseMimeType: 'application/json',
    responseSchema: plantAnalysisSchema,
    temperature: 0.1,
  };

  if (modelName === 'gemini-2.5-flash') {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  try {
    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inlineData: { mimeType: image.mimeType, data: image.buffer.toString('base64') } },
            ],
          }],
          generationConfig,
        }),
        signal: controller.signal,
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        throw createVisionError(
          504,
          'VISION_AI_TIMEOUT',
          'Gemini image analysis timed out. Please try again.',
        );
      }
      throw createVisionError(
        502,
        'VISION_AI_NETWORK_ERROR',
        'Could not connect to Gemini image analysis. Please try again later.',
      );
    }

    return { response, status: response.status };
  } finally {
    clearTimeout(timeout);
  }
}

async function requestPlantAnalysis({ image, filename, scanId, context = {} }) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw createVisionError(
      503,
      'VISION_AI_NOT_CONFIGURED',
      'Plant image analysis is not configured. Add GEMINI_API_KEY to the backend environment.',
    );
  }

  const contextNotes = [];
  if (context.cropType) contextNotes.push(`Farmer Specified Crop: ${context.cropType}`);
  if (context.location) contextNotes.push(`Location: ${context.location}`);
  if (context.growthStage) contextNotes.push(`Growth Stage: ${context.growthStage}`);
  if (context.soilCondition) contextNotes.push(`Soil Conditions: ${context.soilCondition}`);
  const contextString = contextNotes.length > 0
    ? `\nFARMER REPORTED CONTEXT (Factor into agronomic severity and treatment suitability, but verify plant and symptoms visually from the image itself):\n${contextNotes.join(' | ')}\n`
    : '';

  const prompt = [
    'Independently analyze the single image attached to this request. Treat it as a brand-new, unrelated upload; do not assume any crop, diagnosis, filename meaning, or prior context.',
    contextString,
    'Inspect the image itself. Determine if it visibly contains a real plant, crop, leaf, flower, fruit, stem, root, tuber, rhizome, or other plant part.',
    'Identify the plant common name (e.g. Rice, Wheat, Maize, Tomato, Potato, Cotton, Chilli, Groundnut, Sugarcane, Soybean, Mango, etc.) and scientific name if visually identifiable. Support ANY agricultural crop or plant. Use the exact string UNKNOWN whenever the plant species or part cannot be reliably determined. Never guess a crop.',
    'Assess whether visible plant symptoms indicate a healthy-looking plant, disease, pest damage, nutrient deficiency, or an issue that cannot be determined. Do not force a disease label. Use diseaseName UNKNOWN unless a specific disease is supported by visible evidence. Identify the visible plant part and only diagnose conditions whose defining symptoms are actually visible on that part; never infer a tuber disease from a leaf or a leaf disease from an unseen part.',
    'Visually assess diseaseSeverity as Mild, Moderate, Severe, Not Visually Assessable, or Not Applicable based on lesion coverage, defoliation, or discoloration seen.',
    'List only symptoms and visual evidence actually visible in this image. Give alternative diagnoses separately with the visual evidence for each. If the image does not show enough defining evidence to distinguish a disease from alternatives, set healthStatus to Unable to Determine and diseaseName to UNKNOWN. State uncertainty and missing information explicitly.',
    'For non-plant images (e.g. animals, cars, humans, or indoor items with no visible plant), set isPlant to NO, plantName to UNKNOWN, diseaseName to UNKNOWN, diseaseSeverity to Not Applicable, healthStatus to Unable to Determine, confidence to Unable to Assess, and return empty recommendation lists. Analyze visible roots, tubers, rhizomes, fruits, stems, and leaves as plant parts; do not reject them for not being leaves.',
    'For unclear or blurry images, set imageQuality to poor or uncertain. If diagnosis cannot be made with certainty, use healthStatus Unable to Determine, diseaseName UNKNOWN, and confidence Low or Unable to Assess.',
    'Confidence is qualitative only (Low, Moderate, High, Unable to Assess). Never return fake percentages or claim a confirmed laboratory diagnosis.',
    'Give practical, conservative cultural and organic management recommendations based strictly on observed symptoms. Do not recommend chemical dosages or unverified pesticides.',
    'Return only the structured JSON required by the response schema.',
  ].join('\n');

  const requestId = scanId || randomUUID();

  if (isDevelopment()) {
    console.info(
      `[AI Doctor ${requestId}] Gemini Vision analysis requested filename="${filename || 'upload'}" mime="${image.mimeType}" bytes=${image.buffer.length}`,
    );
  }

  const candidateModels = getCandidateModels();
  const startedAt = Date.now();
  let lastError = null;

  for (const model of candidateModels) {
    const remainingMs = TOTAL_DIAGNOSIS_DEADLINE_MS - (Date.now() - startedAt);
    if (remainingMs < 3000) {
      console.warn(`[AI Doctor ${requestId}] Stopping fallback retries after reaching overall deadline.`);
      break;
    }
    const perAttemptTimeoutMs = Math.min(REQUEST_TIMEOUT_MS, remainingMs);

    try {
      if (isDevelopment()) {
        console.info(`[AI Doctor ${requestId}] Attempting Gemini model: ${model}`);
      }

      const { response, status } = await executeGeminiRequest(
        model,
        apiKey,
        image,
        prompt,
        requestId,
        perAttemptTimeoutMs,
      );

      if (status === 401 || status === 403) {
        throw createVisionError(
          503,
          'VISION_AI_CREDENTIALS_INVALID',
          'The Gemini API credentials were rejected. Check the backend GEMINI_API_KEY configuration.',
        );
      }

      // If rate limited (429), set specific error
      if (status === 429) {
        console.warn(`[AI Doctor ${requestId}] Model ${model} returned HTTP 429 rate limit. Trying next candidate model...`);
        lastError = createVisionError(429, 'VISION_AI_RATE_LIMITED', 'The Gemini Vision service is currently rate limited.');
        continue;
      }

      // If model not found (404), overloaded (503), or server error, try next candidate model
      if (status === 404 || status === 503 || status === 500 || status === 502) {
        console.warn(`[AI Doctor ${requestId}] Model ${model} returned HTTP ${status}. Trying next candidate model...`);
        lastError = createVisionError(502, 'VISION_AI_SERVICE_BUSY', `Gemini model ${model} unavailable (HTTP ${status}).`);
        continue;
      }

      if (!response.ok) {
        console.error(`[AI Doctor ${requestId}] Gemini returned HTTP ${response.status} for model ${model}. Trying next model...`);
        lastError = createVisionError(502, 'VISION_AI_SERVICE_ERROR', `Gemini returned HTTP ${response.status} for model ${model}.`);
        continue;
      }

      let responseBody;
      try {
        responseBody = await response.json();
      } catch {
        throw createVisionError(
          502,
          'VISION_AI_INVALID_RESPONSE',
          'The plant image analysis service returned an unreadable response.',
        );
      }

      const responseText = responseBody.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || '')
        .join('')
        .trim();

      if (!responseText) {
        console.error(`[AI Doctor ${requestId}] Gemini returned no structured text.`);
        throw createVisionError(
          502,
          'VISION_AI_EMPTY_RESPONSE',
          'The plant image analysis service returned an empty assessment.',
        );
      }

      let parsed;
      try {
        parsed = JSON.parse(responseText);
      } catch {
        const cleaned = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        try {
          parsed = JSON.parse(cleaned);
        } catch {
          console.error(`[AI Doctor ${requestId}] Gemini returned malformed structured data.`);
          throw createVisionError(
            502,
            'VISION_AI_INVALID_RESPONSE',
            'The plant image analysis service returned an invalid assessment.',
          );
        }
      }

      console.info(
        `[AI Doctor ${requestId}] Gemini analysis SUCCESS using model=${model} isPlant=${parsed.isPlant} crop="${parsed.plantName}" disease="${parsed.diseaseName}" health="${parsed.healthStatus}" confidence="${parsed.confidence}"`,
      );

      parsed._usedModel = model;
      return parsed;
    } catch (err) {
      if (err.status === 'VISION_AI_CREDENTIALS_INVALID') {
        throw err;
      }
      console.warn(`[AI Doctor ${requestId}] Candidate model ${model} failed: ${err.message}. Trying next model...`);
      lastError = err;
    }
  }

  throw lastError || createVisionError(502, 'VISION_AI_REQUEST_FAILED', 'Failed to analyze image with Gemini Vision AI.');
}

export async function analyzePlantImage(image, scanId, filename, context = {}) {
  return requestPlantAnalysis({ image, filename, scanId, context });
}
