import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import aiRoutes from './routes/aiRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use('/api/ai', aiRoutes);

const TEST_PORT = 5088;
const server = app.listen(TEST_PORT, async () => {
  console.log(`[AI Test Server] Running on http://localhost:${TEST_PORT}`);
  try {
    await runTests();
    console.log('\n======================================================');
    console.log('✅ ALL AI 5-CROP BACKEND INTEGRATION TESTS PASSED!');
    console.log('======================================================\n');
  } catch (err) {
    console.error('❌ AI Integration Test Failure:', err);
    process.exit(1);
  } finally {
    server.close();
    process.exit(0);
  }
});

async function runTests() {
  console.log('--- Test 1: GET /api/ai/models (Metadata & Evaluation Report) ---');
  const modelsRes = await fetch(`http://localhost:${TEST_PORT}/api/ai/models`);
  const modelsData = await modelsRes.json();
  console.log(`Status: ${modelsRes.status}, Success: ${modelsData.success}`);
  if (!modelsData.success || !modelsData.crops) {
    throw new Error('GET /api/ai/models failed to return crops metadata');
  }
  const cropKeys = Object.keys(modelsData.crops);
  console.log(`Supported crops in model metadata: ${cropKeys.join(', ')}`);
  if (cropKeys.length !== 5) {
    throw new Error(`Expected exactly 5 supported crops, got ${cropKeys.length}`);
  }

  console.log('\n--- Test 2: POST /api/ai/diagnose with Sample Tomato Image ---');
  const sampleTomatoPath = path.resolve(__dirname, '../frontend/public/images/tomato-early-blight.jpg');
  const tomatoBuffer = fs.readFileSync(sampleTomatoPath);
  const base64Tomato = `data:image/jpeg;base64,${tomatoBuffer.toString('base64')}`;

  const diagRes = await fetch(`http://localhost:${TEST_PORT}/api/ai/diagnose`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      base64Data: base64Tomato,
      cropHint: 'Tomato',
      filename: 'tomato-early-blight.jpg'
    })
  });
  const diagData = await diagRes.json();
  console.log(`Diagnosis status: ${diagData.status}, Disease: ${diagData.diagnosis?.diseaseName}, Confidence: ${diagData.diagnosis?.confidence}%, Source: ${diagData.diagnosis?.source}`);
  if (!diagData.success || !diagData.diagnosis) {
    throw new Error('Diagnosis failed on tomato test image');
  }

  console.log('\n--- Test 3: POST /api/ai/diagnose with Unsupported Crop (Apple) ---');
  const applePath = path.resolve(__dirname, '../frontend/public/images/apple-scab.jpg');
  const appleBuffer = fs.readFileSync(applePath);
  const base64Apple = `data:image/jpeg;base64,${appleBuffer.toString('base64')}`;

  const appleRes = await fetch(`http://localhost:${TEST_PORT}/api/ai/diagnose`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      base64Data: base64Apple,
      cropHint: 'Apple',
      filename: 'apple-scab.jpg'
    })
  });
  const appleData = await appleRes.json();
  console.log(`Unsupported crop response status: ${appleData.status}, message: ${appleData.message}`);
  if (appleData.status !== 'UNSUPPORTED_CROP' && !appleData.message.includes('not supported')) {
    throw new Error('Expected UNSUPPORTED_CROP rejection for Apple');
  }

  console.log('\n--- Test 4: Verification of 5 Model Files on Disk ---');
  for (const crop of ['tomato', 'potato', 'corn', 'rice', 'wheat']) {
    const modelPath = path.resolve(__dirname, `ml_engine/models/${crop}_disease_model_v1.joblib`);
    if (!fs.existsSync(modelPath)) {
      throw new Error(`Model file missing: ${modelPath}`);
    }
    const stats = fs.statSync(modelPath);
    console.log(`  • ${crop.padEnd(8)}: ${modelPath} (${Math.round(stats.size / 1024)} KB)`);
  }
}
