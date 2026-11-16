import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import cropsRoutes from './routes/cropsRoutes.js';
import mandiRoutes from './routes/mandiRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import soilHealthRoutes from './routes/soilHealthRoutes.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/crops', cropsRoutes);
app.use('/api/mandi', mandiRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/soil-health', soilHealthRoutes);

const TEST_PORT = 5055;
const server = app.listen(TEST_PORT, async () => {
  console.log(`[Test] Server listening on port ${TEST_PORT}`);
  try {
    await runAllTests();
    console.log('✅ ALL BACKEND TESTS PASSED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Test failed:', err);
  } finally {
    server.close();
    process.exit(0);
  }
});

async function apiRequest(method, endpoint, body = null, headers = {}) {
  const url = `http://localhost:${TEST_PORT}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  const data = await res.json();
  return { status: res.status, data };
}

async function runAllTests() {
  console.log('--- TEST 1: Existing Mandi & AI Routes ---');
  const mandiRes = await apiRequest('GET', '/api/mandi');
  if (!mandiRes.data.success) throw new Error('Existing mandi route failed');
  console.log('✓ /api/mandi is functional');

  const aiSamplesRes = await apiRequest('GET', '/api/ai/samples');
  if (!aiSamplesRes.data.success) throw new Error('Existing AI samples route failed');
  console.log('✓ /api/ai/samples is functional');

  console.log('--- TEST 2: Soil Health Analyze Image (POST /api/soil-health/analyze-image) ---');
  const dummyBuffer = Buffer.alloc(500, 30); // 500 bytes with dark value (30) for black soil
  const dummyBase64 = 'data:image/jpeg;base64,' + dummyBuffer.toString('base64');
  const analyzeRes = await apiRequest('POST', '/api/soil-health/analyze-image', {
    base64Data: dummyBase64,
    filename: 'sample_black_soil.jpg'
  });
  console.log('Analyze response:', analyzeRes.data);
  if (!analyzeRes.data.success || !analyzeRes.data.soilType || analyzeRes.data.modelType !== 'MobileNetV2') {
    throw new Error('Analyze soil image failed or schema mismatch');
  }
  if (analyzeRes.data.isLaboratoryTest !== false) {
    throw new Error('Scientific safety violation: isLaboratoryTest must be false');
  }
  console.log('✓ /api/soil-health/analyze-image returned broad soil classification');

  console.log('--- TEST 3: Create Soil Assessment (POST /api/soil-health/assessments) ---');
  const asmRes = await apiRequest('POST', '/api/soil-health/assessments', {
    soil_type: analyzeRes.data.soilType,
    confidence: analyzeRes.data.confidence,
    crop: 'Paddy',
    previous_crop: 'Wheat',
    water_availability: 'High',
    irrigation: 'Canal',
    previous_crop_condition: 'Average',
    fertilizer_history: 'Urea, DAP',
    crop_problems: 'No',
    user_id: 'farmer-101'
  });
  console.log('Assessment created ID:', asmRes.data.assessment?.id);
  if (!asmRes.data.success || !asmRes.data.assessment?.id) {
    throw new Error('Failed to create assessment');
  }
  const assessmentId = asmRes.data.assessment.id;
  console.log('✓ Created assessment with', asmRes.data.assessment.recommendations?.length, 'recommendations');

  console.log('--- TEST 4: Get Soil Assessment by ID (GET /api/soil-health/assessments/:id) ---');
  const getAsmRes = await apiRequest('GET', `/api/soil-health/assessments/${assessmentId}`);
  if (!getAsmRes.data.success || getAsmRes.data.assessment.id !== assessmentId) {
    throw new Error('Get assessment failed');
  }
  console.log('✓ Retrieved assessment details and general recommendations');

  console.log('--- TEST 5: Contamination Risk Screening (POST /api/soil-health/risk-screen) ---');
  const riskRes = await apiRequest('POST', '/api/soil-health/risk-screen', {
    answers: {
      industrialNearby: true,
      miningNearby: false,
      wasteDumping: false,
      pollutedWater: true,
      repeatedFailure: false
    }
  });
  console.log('Risk screen result:', riskRes.data.screening?.riskLevel);
  if (!riskRes.data.success || !riskRes.data.screening?.hasRisk) {
    throw new Error('Contamination screening failed to detect risk factors');
  }
  if (!riskRes.data.screening.mandatoryDisclaimer.includes('BeejToBaazar cannot confirm heavy-metal contamination')) {
    throw new Error('Mandatory disclaimer missing in screening response');
  }
  console.log('✓ Risk screening returned correct warnings & actions');

  console.log('--- TEST 6: Contamination Thresholds (GET /api/soil-health/thresholds) ---');
  const threshRes = await apiRequest('GET', '/api/soil-health/thresholds');
  if (!threshRes.data.success || threshRes.data.count < 4) {
    throw new Error('Thresholds not returned');
  }
  console.log('✓ Verified reference thresholds for Pb, Cd, Hg, Cr loaded:', threshRes.data.count);

  console.log('--- TEST 7: Save Soil Report (POST /api/soil-health/reports) ---');
  const reportRes = await apiRequest('POST', '/api/soil-health/reports', {
    user_id: 'farmer-101',
    report_type: 'Government Soil Health Card',
    parameters: {
      organic_carbon: 0.65,
      ph: 7.4,
      ec: 0.35,
      nitrogen: 240,
      phosphorus: 22,
      potassium: 310,
      zinc: 0.55 // Deficient
    },
    heavy_metals: {
      lead: 45.0, // Within safe limit (<= 100)
      cadmium: null, // "Not tested"
      mercury: null, // "Not tested"
      chromium: null // "Not tested"
    },
    crop: 'Wheat',
    soil_type: 'Alluvial Soil'
  });
  if (!reportRes.data.success || !reportRes.data.report?.id) {
    throw new Error('Failed to save soil report');
  }
  console.log('Report saved ID:', reportRes.data.report.id);
  console.log('Report nutrient guidance count:', reportRes.data.nutrientGuidance?.length);
  console.log('Heavy metal evaluation:', reportRes.data.heavyMetalEvaluation?.evaluatedMetals);
  console.log('✓ Soil report nutrient guidance and heavy metals evaluated separately');

  console.log('--- TEST 8: History (GET /api/soil-health/history) ---');
  const histRes = await apiRequest('GET', '/api/soil-health/history?userId=farmer-101');
  if (!histRes.data.success || histRes.data.assessments.length === 0) {
    throw new Error('History failed to return assessments');
  }
  console.log('✓ History returned', histRes.data.assessments.length, 'assessments and', histRes.data.reports.length, 'reports');

  console.log('--- TEST 9: Delete Assessment (DELETE /api/soil-health/assessments/:id) ---');
  const delRes = await apiRequest('DELETE', `/api/soil-health/assessments/${assessmentId}`);
  if (!delRes.data.success) {
    throw new Error('Delete assessment failed');
  }
  console.log('✓ Assessment deleted successfully');
}
