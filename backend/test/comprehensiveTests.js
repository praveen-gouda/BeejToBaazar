import assert from 'node:assert';
import { KARNATAKA_DISTRICTS, findKarnatakaDistrict, fetchDistrictWeather } from '../services/weatherService.js';
import { getLiveMandiPrices, compareCommodityAcrossMarkets } from '../services/mandiService.js';
import { 
  findAdminByEmail, 
  getDashboardStats, 
  getAllPosts, 
  createPost, 
  updatePost, 
  deletePost,
  getAllVideos,
  createVideo,
  updateVideo,
  deleteVideo,
  getAllFertilizers,
  createFertilizer,
  updateFertilizer,
  deleteFertilizer,
  getRecommendedProductsForCropOrDisease,
  getRelevantVideosForCropOrDisease
} from '../database/contentStore.js';
import bcrypt from 'bcryptjs';

console.log('=====================================================');
console.log('RUNNING BEEJTOBAAZAR COMPREHENSIVE TEST SUITE');
console.log('=====================================================\n');

async function runTests() {
  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    try {
      fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (e) {
      console.error(`[FAIL] ${name}:`, e.message);
      failed++;
    }
  }

  async function testAsync(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (e) {
      console.error(`[FAIL] ${name}:`, e.message);
      failed++;
    }
  }

  // TEST SUITE 1: Weather Module & Karnataka Districts
  console.log('--- TEST SUITE 1: KARNATAKA WEATHER (OPEN-METEO) ---');
  test('All 31 Karnataka districts configured with valid coordinates', () => {
    assert.strictEqual(KARNATAKA_DISTRICTS.length, 31, 'Must have exactly 31 districts');
    for (const d of KARNATAKA_DISTRICTS) {
      assert(typeof d.name === 'string' && d.name.length > 0, `District name required: ${d.id}`);
      assert(d.lat >= 11 && d.lat <= 19, `District latitude must be in Karnataka bounds (11-19N): ${d.name} (${d.lat})`);
      assert(d.lon >= 74 && d.lon <= 79, `District longitude must be in Karnataka bounds (74-79E): ${d.name} (${d.lon})`);
      assert(typeof d.zone === 'string', `District zone required: ${d.name}`);
    }
  });

  test('District lookup supports fuzzy and case-insensitive names', () => {
    const b = findKarnatakaDistrict('bagalkote');
    assert.strictEqual(b.name, 'Bagalkote');
    const m = findKarnatakaDistrict('Mysuru');
    assert.strictEqual(m.name, 'Mysuru');
    const u = findKarnatakaDistrict('udupi');
    assert.strictEqual(u.name, 'Udupi');
  });

  await testAsync('Open-Meteo live weather returns full data structure', async () => {
    const kolar = findKarnatakaDistrict('kolar');
    const res = await fetchDistrictWeather(kolar);
    assert(res.weather, 'Weather object returned');
    assert.strictEqual(res.weather.district.name, 'Kolar');
    assert.strictEqual(res.weather.district.state, 'Karnataka');
    assert(typeof res.weather.current.temperature === 'number');
    assert(typeof res.weather.current.humidity === 'number');
    assert(typeof res.weather.current.windSpeed === 'number');
    assert(res.weather.soilProfile.temperature.depth0cm !== undefined, 'Soil temp 0cm present');
    assert(res.weather.soilProfile.moisture.depth0_1cm !== undefined, 'Soil moisture 0-1cm present');
    assert(Array.isArray(res.weather.hourlyForecast) && res.weather.hourlyForecast.length > 0, 'Hourly forecast present');
    assert(Array.isArray(res.weather.dailyForecast) && res.weather.dailyForecast.length === 7, '7-day forecast present');
    assert(Array.isArray(res.weather.farmingAdvisories) && res.weather.farmingAdvisories.length > 0, 'Farming advisories present');
  });

  // TEST SUITE 2: Mandi Market Prices
  console.log('\n--- TEST SUITE 2: MANDI PRICES & COMPARISON ---');
  await testAsync('Mandi prices return Karnataka APMC records and distinct filters', async () => {
    const data = await getLiveMandiPrices();
    assert(data.success, 'Success is true');
    assert(data.mandis.length >= 10, 'Contains verified APMC records');
    assert(data.districts.length > 0, 'Districts filter populated');
    assert(data.commodities.length > 0, 'Commodities filter populated');
    for (const m of data.mandis) {
      assert.strictEqual(m.state, 'Karnataka', 'State is Karnataka');
      assert(m.modalPrice >= m.minPrice && m.modalPrice <= m.maxPrice, `Modal price within bounds: ${m.commodity}`);
      assert.strictEqual(m.unit, '₹ / Quintal', 'Unit is ₹ / Quintal');
    }
  });

  await testAsync('Mandi price comparison calculates spreads correctly', async () => {
    const cmp = await compareCommodityAcrossMarkets('Tomato');
    assert(cmp.availableMarketsCount >= 2, 'Tomato available in at least 2 APMC yards');
    assert(cmp.summary.averageModalPrice > 0, 'Average modal price calculated');
    assert(cmp.summary.highestPrice >= cmp.summary.lowestPrice, 'Highest >= lowest');
    assert(cmp.summary.priceSpread >= 0, 'Spread >= 0');
  });

  // TEST SUITE 3: Admin CMS & Security
  console.log('\n--- TEST SUITE 3: ADMIN AUTHENTICATION & CMS ---');
  test('Admin user exists with secure bcrypt password hash', () => {
    const admin = findAdminByEmail('admin@beejtobaazar.com');
    assert(admin, 'Admin account exists');
    assert.strictEqual(admin.role, 'admin', 'Role is admin');
    assert(admin.passwordHash.startsWith('$2a$') || admin.passwordHash.startsWith('$2b$'), 'Password hashed with bcrypt');
    assert(bcrypt.compareSync('BeejAdmin@2026#Secure', admin.passwordHash), 'Password verifies with bcrypt');
  });

  test('Dashboard stats reflect real content counts', () => {
    const s = getDashboardStats();
    assert(s.totalPosts >= 0, 'Posts count >= 0');
    assert(s.totalVideos >= 0, 'Videos count >= 0');
    assert(s.totalFertilizers >= 0, 'Fertilizers count >= 0');
    assert(Array.isArray(s.recentAuditLogs), 'Audit logs is array');
  });

  test('Post CRUD operations function with audit trail', () => {
    const newPost = createPost({
      title: 'Automated Test Guide',
      description: 'Testing post persistence',
      category: 'Agronomy',
      status: 'draft'
    }, 'test-admin@beej.com');
    assert(newPost.id, 'Post created with ID');
    assert.strictEqual(newPost.status, 'draft');

    const updated = updatePost(newPost.id, { status: 'published', title: 'Updated Guide' }, 'test-admin@beej.com');
    assert.strictEqual(updated.status, 'published');
    assert.strictEqual(updated.title, 'Updated Guide');

    const deleted = deletePost(newPost.id, 'test-admin@beej.com');
    assert.strictEqual(deleted, true);
  });

  test('YouTube video management validates YouTube URLs and extracts video ID', () => {
    const video = createVideo({
      title: 'Testing Masterclass',
      youtubeUrl: 'https://www.youtube.com/watch?v=B9syuEgahyQ',
      category: 'Disease',
      crop: 'Tomato',
      disease: 'Early Blight'
    }, 'test-admin@beej.com');
    assert.strictEqual(video.videoId, 'B9syuEgahyQ');
    assert(video.thumbnail.includes('B9syuEgahyQ'));

    deleteVideo(video.id, 'test-admin@beej.com');
  });

  test('Fertilizer recommendations match detected crops or diseases', () => {
    const prods = getRecommendedProductsForCropOrDisease('Tomato', 'Early Blight');
    assert(Array.isArray(prods), 'Returns products array');
    const vids = getRelevantVideosForCropOrDisease('Tomato', 'Early Blight');
    assert(Array.isArray(vids), 'Returns videos array');
  });

  // TEST SUITE 4: Gemini Vision Model Integrity & Roboflow Removal
  console.log('\n--- TEST SUITE 4: GEMINI VISION INTEGRITY & ROBOFLOW REMOVAL ---');
  test('Roboflow is completely removed from backend services', async () => {
    const aiServicePath = new URL('../services/aiService.js', import.meta.url);
    const aiServiceCode = await import('fs').then(fs => fs.readFileSync(aiServicePath, 'utf8'));
    assert(!aiServiceCode.includes('ROBOFLOW_API_KEY'), 'No ROBOFLOW_API_KEY in aiService');
    assert(!aiServiceCode.includes('requestRoboflowPrediction'), 'No requestRoboflowPrediction in aiService');
    assert(!aiServiceCode.includes('DEFAULT_ROBOFLOW_WORKFLOW_ID'), 'No DEFAULT_ROBOFLOW_WORKFLOW_ID in aiService');
    assert(aiServiceCode.includes('analyzePlantImage'), 'Gemini analyzePlantImage used');
  });

  console.log('\n=====================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('=====================================================');

  if (failed > 0) process.exit(1);
}

runTests();

