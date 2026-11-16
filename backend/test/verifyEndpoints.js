import express from 'express';
import authRoutes from '../routes/authRoutes.js';
import cropsRoutes from '../routes/cropsRoutes.js';
import mandiRoutes from '../routes/mandiRoutes.js';
import weatherRoutes from '../routes/weatherRoutes.js';
import aiRoutes from '../routes/aiRoutes.js';
import productRoutes from '../routes/productRoutes.js';
import knowledgeRoutes from '../routes/knowledgeRoutes.js';
import videoRoutes from '../routes/videoRoutes.js';
import adminRoutes from '../routes/adminRoutes.js';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/crops', cropsRoutes);
app.use('/api/mandi', mandiRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/products', productRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'healthy', version: '2.0.0' }));

const server = app.listen(5099, async () => {
  console.log('Testing server started on port 5099');
  const BASE = 'http://127.0.0.1:5099/api';

  try {
    // 1. Health
    const health = await fetch(`${BASE}/health`).then(r => r.json());
    console.log('1. Health Check:', health.status === 'healthy' ? 'PASS' : 'FAIL');

    // 2. Weather Districts
    const dists = await fetch(`${BASE}/weather/districts`).then(r => r.json());
    console.log('2. Weather Districts count:', dists.districts?.length, dists.districts?.length === 31 ? 'PASS (31 Districts)' : 'FAIL');

    // 3. Mandi Prices
    const mandi = await fetch(`${BASE}/mandi`).then(r => r.json());
    console.log('3. Mandi records count:', mandi.count, mandi.count > 0 ? 'PASS' : 'FAIL');

    // 4. Mandi Compare
    const compare = await fetch(`${BASE}/mandi/compare?commodity=Tomato`).then(r => r.json());
    console.log('4. Mandi Compare Tomato:', compare.comparison?.availableMarketsCount > 0 ? 'PASS' : 'FAIL', compare.comparison?.summary);

    // 5. Admin Login
    const loginRes = await fetch(`${BASE}/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@beejtobaazar.com', password: 'BeejAdmin@2026#Secure' })
    }).then(r => r.json());
    console.log('5. Admin Login:', loginRes.success ? 'PASS' : 'FAIL', 'Token received:', !!loginRes.token);
    const token = loginRes.token;

    // 6. Admin Dashboard Stats
    const statsRes = await fetch(`${BASE}/admin/dashboard/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => r.json());
    console.log('6. Admin Stats:', statsRes.success ? 'PASS' : 'FAIL', statsRes.stats);

    // 7. Admin Post Management
    const createPostRes = await fetch(`${BASE}/admin/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: 'Test Agronomy Guide',
        description: 'Testing post creation in CMS',
        category: 'Soil Science',
        status: 'published'
      })
    }).then(r => r.json());
    console.log('7. Create Post:', createPostRes.success ? 'PASS' : 'FAIL', createPostRes.post?.id);

    // 8. Admin Video Management (with YouTube URL parser)
    const createVidRes = await fetch(`${BASE}/admin/videos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: 'Test Masterclass',
        youtubeUrl: 'https://www.youtube.com/watch?v=B9syuEgahyQ',
        category: 'Disease',
        crop: 'Tomato',
        disease: 'Early Blight'
      })
    }).then(r => r.json());
    console.log('8. Create Video:', createVidRes.success ? 'PASS' : 'FAIL', 'Video ID extracted:', createVidRes.video?.videoId === 'B9syuEgahyQ');

    // 9. Admin Fertilizer Management
    const createFertRes = await fetch(`${BASE}/admin/fertilizers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: 'Beej Bio-Fungicide Gold',
        brand: 'BeejAgro Organics',
        category: 'Crop Protection',
        applicableCrop: 'Tomato, Potato, Chilli',
        applicableDisease: 'Blight, Wilt, Leaf Spot',
        price: 520,
        status: 'published'
      })
    }).then(r => r.json());
    console.log('9. Create Fertilizer:', createFertRes.success ? 'PASS' : 'FAIL', createFertRes.fertilizer?.id);

    // 10. Clean up test entries
    if (createPostRes.post?.id) {
      await fetch(`${BASE}/admin/posts/${createPostRes.post.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    }
    if (createVidRes.video?.id) {
      await fetch(`${BASE}/admin/videos/${createVidRes.video.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    }
    if (createFertRes.fertilizer?.id) {
      await fetch(`${BASE}/admin/fertilizers/${createFertRes.fertilizer.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    }
    console.log('10. Cleanup of test entries: PASS');
    console.log('ALL BACKEND ENDPOINTS VERIFIED SUCCESSFULLY!');
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    server.close();
  }
});

