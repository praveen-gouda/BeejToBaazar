import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import express from 'express';
import sharp from 'sharp';
import aiRoutes from '../routes/aiRoutes.js';
import { diagnoseCropDisease } from '../services/aiService.js';
import { preprocessPlantImage } from '../services/plantImageService.js';

const originalFetch = globalThis.fetch;
const originalEnvironment = { ...process.env };

function visionResponse(value) {
  return new Response(JSON.stringify({
    candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }],
  }), { status: 200 });
}

function plantAnalysis(overrides = {}) {
  return {
    isPlant: 'YES',
    plantName: 'Mango',
    scientificName: 'Mangifera indica',
    cropCategory: 'Fruit tree',
    plantPart: 'Leaf',
    imageQuality: 'good',
    imageQualityNotes: 'The leaf is in focus.',
    healthStatus: 'Diseased',
    diseaseName: 'Disease not identified reliably',
    confidence: 'Low',
    visualSymptoms: ['Brown spots'],
    visualObservations: ['Several brown spots are visible'],
    possibleCauses: ['Several causes are possible'],
    diseaseSpread: [],
    supportingVisualEvidence: ['Brown spots on the leaf surface'],
    recommendedTreatment: [],
    organicManagement: [],
    prevention: [],
    recoveryRecommendations: [],
    additionalChecks: ['Upload a close-up of the affected area'],
    diagnosisLimitations: [],
    alternatives: [],
    ...overrides,
  };
}

test('returns the configured sample leaves for the scanner library', async () => {
  const app = express();
  app.use('/api/ai', aiRoutes);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const response = await originalFetch(`http://127.0.0.1:${server.address().port}/api/ai/samples`);
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.success, true);
    assert.ok(result.samples.length > 0);
    assert.equal(result.count, result.samples.length);
    assert.ok(result.samples.every((sample) => sample.id && sample.crop && sample.sampleImage));
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('rejects oversized Base64 multipart fields with file-upload guidance', async () => {
  const app = express();
  app.use('/api/ai', aiRoutes);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const formData = new FormData();
    formData.append('image', new Blob([await createSourceImage()], { type: 'image/jpeg' }), 'leaf.jpg');
    formData.append('base64Data', 'A'.repeat(65 * 1024));
    const response = await originalFetch(`http://127.0.0.1:${server.address().port}/api/ai/diagnose`, {
      method: 'POST',
      body: formData,
    });
    const result = await response.json();

    assert.equal(response.status, 413);
    assert.equal(result.status, 'REQUEST_FIELD_TOO_LARGE');
    assert.match(result.message, /Upload image data as a file, not as Base64 form text/);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

async function createSourceImage(background = '#58a04d') {
  return sharp({
    create: { width: 1200, height: 900, channels: 3, background },
  }).jpeg().toBuffer();
}

test('sends each uploaded image to Gemini and maps its structured response without crop defaults', async () => {
  const source = await createSourceImage();
  const images = [
    ['jpeg', source],
    ['png', await sharp(source).png().toBuffer()],
    ['webp', await sharp(source).webp().toBuffer()],
    ['heif', await sharp(source).avif({ quality: 70 }).toBuffer()],
  ];

  for (const [format, bytes] of images) {
    const processed = await preprocessPlantImage(bytes);
    assert.equal(processed.format, format);
    assert.equal(processed.mimeType, 'image/jpeg');
    const metadata = await sharp(processed.buffer).metadata();
    assert.equal(metadata.format, 'jpeg');
    assert.ok(metadata.width <= 2048 && metadata.height <= 2048);
  }
  await assert.rejects(preprocessPlantImage(Buffer.from('not an image')), { status: 'INVALID_IMAGE' });

  const orientationSample = await sharp({
    create: { width: 40, height: 20, channels: 3, background: '#55aa55' },
  }).jpeg().withMetadata({ orientation: 6 }).toBuffer();
  const orientationResult = await preprocessPlantImage(orientationSample);
  assert.ok(orientationResult.processedWidth < orientationResult.processedHeight);

  process.env.GEMINI_API_KEY = 'test-gemini-key';
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  delete process.env.ROBOFLOW_API_KEY;
  delete process.env.ROBOFLOW_WORKSPACE;

  const sourceImages = [
    await createSourceImage('#58a04d'),
    await createSourceImage('#287a3b'),
    await createSourceImage('#a2c746'),
  ];
  const replies = [
    plantAnalysis({ plantName: 'Mango', scientificName: 'Mangifera indica' }),
    plantAnalysis({ plantName: 'Rose', scientificName: 'Rosa' }),
    plantAnalysis({
      plantName: 'UNKNOWN',
      scientificName: 'UNKNOWN',
      cropCategory: 'UNKNOWN',
      healthStatus: 'Unable to Determine',
      diseaseName: 'UNKNOWN',
      confidence: 'Unable to Assess',
      visualSymptoms: [],
    }),
  ];
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    return visionResponse(replies[requests.length - 1]);
  };

  const diagnoses = [];
  for (let index = 0; index < sourceImages.length; index += 1) {
    diagnoses.push(await diagnoseCropDisease({
      imageBuffer: sourceImages[index],
      filename: `upload-${index}.jpg`,
      requestId: `test-request-${index}`,
      uploadMimeType: 'image/jpeg',
    }));
  }

  assert.deepEqual(diagnoses.map((item) => item.plant.commonName), ['Mango', 'Rose', null]);
  assert.equal(diagnoses[2].diseaseName, 'Disease not identified reliably');
  assert.equal(diagnoses[2].healthAssessment, 'unable_to_determine');
  assert.equal(diagnoses[2].confidence, 'Unable to Assess');
  assert.equal(requests.length, sourceImages.length, 'each scan creates one independent Gemini request');
  assert.equal(new Set(requests.map((request) => request.options.body)).size, sourceImages.length);

  for (let index = 0; index < requests.length; index += 1) {
    assert.ok(requests[index].url.includes('gemini-3.5-flash-lite'));
    assert.equal(requests[index].options.headers['x-goog-api-key'], 'test-gemini-key');
    const body = JSON.parse(requests[index].options.body);
    const imageParts = body.contents[0].parts.filter((part) => part.inlineData);
    assert.equal(imageParts.length, 1, 'the current upload is the only image attached');
    assert.equal(imageParts[0].inlineData.mimeType, 'image/jpeg');
    const processed = await preprocessPlantImage(sourceImages[index]);
    assert.equal(imageParts[0].inlineData.data, processed.buffer.toString('base64'));
    assert.match(body.contents[0].parts[0].text, /Independently analyze the single image/);
    assert.doesNotMatch(body.contents[0].parts[0].text, /assume.*tomato/i);
  }
});

test('resizes large inputs and enforces the configured image byte limit', async () => {
  const largeImage = await sharp({
    create: { width: 3000, height: 1500, channels: 3, background: '#58a04d' },
  }).jpeg().toBuffer();
  const originalLimit = process.env.AI_MAX_IMAGE_BYTES;
  delete process.env.AI_MAX_IMAGE_BYTES;

  try {
    const processed = await preprocessPlantImage(largeImage, 'image/jpeg');
    assert.ok(processed.processedWidth <= 2048);
    assert.ok(processed.processedHeight <= 2048);
    assert.equal(processed.processedWidth / processed.processedHeight, 2);
    await assert.rejects(
      preprocessPlantImage(largeImage, 'image/png'),
      { status: 'INVALID_IMAGE' },
    );

    process.env.AI_MAX_IMAGE_BYTES = String(largeImage.length - 1);
    await assert.rejects(
      preprocessPlantImage(largeImage, 'image/jpeg'),
      { status: 'IMAGE_TOO_LARGE' },
    );
  } finally {
    if (originalLimit === undefined) delete process.env.AI_MAX_IMAGE_BYTES;
    else process.env.AI_MAX_IMAGE_BYTES = originalLimit;
  }
});

test('rejects non-plant images and preserves unknown plant and disease results', async () => {
  process.env.GEMINI_API_KEY = 'test-gemini-key';
  const source = await createSourceImage();
  const replies = [
    plantAnalysis({
      isPlant: 'NO',
      plantName: 'UNKNOWN',
      scientificName: 'UNKNOWN',
      cropCategory: 'UNKNOWN',
      plantPart: 'UNKNOWN',
      healthStatus: 'Unable to Determine',
      diseaseName: 'UNKNOWN',
    }),
    plantAnalysis({
      isPlant: 'UNKNOWN',
      plantName: 'UNKNOWN',
      scientificName: 'UNKNOWN',
      cropCategory: 'UNKNOWN',
      plantPart: 'UNKNOWN',
    }),
  ];
  let call = 0;
  globalThis.fetch = async () => visionResponse(replies[call++]);

  const carResult = await diagnoseCropDisease({ imageBuffer: source, requestId: 'non-plant-test' });
  assert.equal(carResult.plant.isPlant, false);
  assert.equal(carResult.healthAssessment, 'not_a_plant');
  assert.match(carResult.primaryFinding, /does not appear to show a plant or agricultural crop/);
  assert.equal(carResult.plant.commonName, null);

  const unknownResult = await diagnoseCropDisease({ imageBuffer: source, requestId: 'unknown-test' });
  assert.equal(unknownResult.plant.isPlant, null);
  assert.equal(unknownResult.plant.commonName, null);
  assert.equal(unknownResult.diseaseName, 'Disease not identified reliably');
  assert.equal(unknownResult.healthAssessment, 'unable_to_determine');
});

test('forwards the uploaded file bytes through the upload route with a matching processed MIME type', async () => {
  process.env.GEMINI_API_KEY = 'test-gemini-key';
  delete process.env.ROBOFLOW_API_KEY;
  delete process.env.ROBOFLOW_WORKSPACE;

  const uploadedImage = await sharp(await createSourceImage()).png().toBuffer();
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    return visionResponse(plantAnalysis({ plantName: 'Mango' }));
  };

  const app = express();
  app.use('/api/ai', aiRoutes);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const formData = new FormData();
    formData.append('image', new Blob([uploadedImage], { type: 'image/png' }), 'mango-leaf.png');
    const response = await originalFetch(`http://127.0.0.1:${server.address().port}/api/ai/diagnose`, {
      method: 'POST',
      body: formData,
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.success, true);
    assert.equal(result.diagnosis.filename, 'mango-leaf.png');
    assert.equal(result.requestId, response.headers.get('x-request-id'));
    assert.equal(result.diagnosis.diagnosisId, result.requestId);
    assert.equal(requests.length, 1);
    const requestBody = JSON.parse(requests[0].options.body);
    const imagePart = requestBody.contents[0].parts.find((part) => part.inlineData).inlineData;
    assert.equal(imagePart.mimeType, result.diagnosis.imageProcessing.modelFormat);
    assert.equal(imagePart.mimeType, 'image/jpeg');
    const processedUpload = await preprocessPlantImage(uploadedImage);
    assert.equal(imagePart.data, processedUpload.buffer.toString('base64'));
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('decodes JSON Base64 data URLs before sending image bytes to Gemini', async () => {
  process.env.GEMINI_API_KEY = 'test-gemini-key';
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  const uploadedImage = await createSourceImage();
  let geminiRequestBody;
  globalThis.fetch = async (url, options) => {
    geminiRequestBody = JSON.parse(options.body);
    return visionResponse(plantAnalysis({ plantName: 'Mango' }));
  };

  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/ai', aiRoutes);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const response = await originalFetch(`http://127.0.0.1:${server.address().port}/api/ai/diagnose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base64Data: `data:image/jpeg;base64,${uploadedImage.toString('base64')}`,
      }),
    });
    const result = await response.json();
    const imagePart = geminiRequestBody.contents[0].parts.find((part) => part.inlineData).inlineData;
    const processed = await preprocessPlantImage(uploadedImage, 'image/jpeg');

    assert.equal(response.status, 200);
    assert.equal(result.success, true);
    assert.equal(imagePart.mimeType, 'image/jpeg');
    assert.equal(imagePart.data, processed.buffer.toString('base64'));
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('uses Gemini as the only image analysis provider', async () => {
  process.env.GEMINI_API_KEY = 'test-gemini-key';
  process.env.ROBOFLOW_API_KEY = 'test-roboflow-key';
  process.env.ROBOFLOW_WORKSPACE = 'test-workspace';
  process.env.ROBOFLOW_WORKFLOW_ID = 'rVmw4YCBFRJGkTAwpfHy';
  const source = await createSourceImage();
  const requests = [];

  globalThis.fetch = async (url, options) => {
    requests.push(String(url));
    if (requests.length === 1) return visionResponse(plantAnalysis({
      plantName: 'Potato',
      scientificName: 'Solanum tuberosum',
      cropCategory: 'Vegetable crop',
      diseaseName: 'Possible early blight',
      confidence: 'Moderate',
    }));
    return new Response(JSON.stringify({
      outputs: [{ predictions: { predictions: [{ class: 'Tomato___Healthy', confidence: 0.99 }] } }],
    }), { status: 200 });
  };

  const diagnosis = await diagnoseCropDisease({ imageBuffer: source });
  assert.equal(diagnosis.plant.commonName, 'Potato');
  assert.equal(diagnosis.diseaseName, 'Possible early blight');
  assert.equal(diagnosis.confidence, 'Moderate');
  assert.equal(diagnosis.modelEvidence.specialist, null);
  assert.equal(requests.length, 1);
  assert.match(requests[0], /generativelanguage\.googleapis\.com/);
});

test('reports Gemini configuration, rate-limit and API errors without fabricated results', async () => {
  const source = await createSourceImage();
  process.env.GEMINI_API_KEY = '';
  process.env.GOOGLE_API_KEY = '';
  await assert.rejects(
    diagnoseCropDisease({ imageBuffer: source }),
    { status: 'VISION_AI_NOT_CONFIGURED' },
  );

  process.env.GEMINI_API_KEY = 'test-gemini-key';
  globalThis.fetch = async () => new Response('{}', { status: 429 });
  await assert.rejects(
    diagnoseCropDisease({ imageBuffer: source }),
    { status: 'VISION_AI_RATE_LIMITED' },
  );
});

after(() => {
  globalThis.fetch = originalFetch;
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnvironment)) delete process.env[key];
  }
  Object.assign(process.env, originalEnvironment);
});
