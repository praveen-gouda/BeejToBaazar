import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import cropsRoutes from './routes/cropsRoutes.js';
import mandiRoutes from './routes/mandiRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import productRoutes from './routes/productRoutes.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import soilHealthRoutes from './routes/soilHealthRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import ratingRoutes from './routes/ratingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables with explicit directory path fallback
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Calculate body limit directly from environment variables without loading sharp
const configuredImageLimit = Number(process.env.AI_MAX_IMAGE_BYTES);
const maxImageBytes = Number.isSafeInteger(configuredImageLimit) && configuredImageLimit > 0
  ? configuredImageLimit
  : 10 * 1024 * 1024;

const JSON_BODY_LIMIT_BYTES = Math.max(
  25 * 1024 * 1024,
  Math.ceil(maxImageBytes / 3) * 4 + 64 * 1024,
);

// Production & local CORS origin management
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
  'https://beejtobaazar-xi.vercel.app',
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL.replace(/\/+$/, '')] : [])
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);

    const isAllowed = allowedOrigins.includes(origin) ||
      /^https:\/\/beejtobaazar.*\.vercel\.app$/.test(origin) ||
      /^http:\/\/localhost:\d+$/.test(origin);

    if (isAllowed) {
      return callback(null, true);
    }
    // Allow with credentials in fallback to maintain compatibility
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'X-Razorpay-Signature']
}));

app.use(express.json({ 
  limit: JSON_BODY_LIMIT_BYTES,
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
// Serve dynamic uploads (supporting /tmp in serverless environments) and static images
const tmpUploadsDir = path.join(os.tmpdir(), 'beejtobaazar', 'uploads');
app.use('/images/uploads', express.static(tmpUploadsDir));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Normalize route prefix when invoked via Vercel serverless functions
app.use((req, res, next) => {
  if (req.url.startsWith('/api/api/')) {
    req.url = req.url.replace(/^\/api\/api\//, '/api/');
  }
  if (!req.url.startsWith('/api') && !req.url.startsWith('/images') && req.url !== '/') {
    req.url = '/api' + (req.url.startsWith('/') ? req.url : '/' + req.url);
  }
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/crops', cropsRoutes);
app.use('/api/mandi', mandiRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/soil-health', soilHealthRoutes);
app.use('/api/products', productRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/payment', paymentRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'BeejToBaazar AI Crop Disease Scanner & Farmer Platform',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Root & API Info routes
const apiInfoHandler = (req, res) => {
  res.json({
    message: 'BeejToBaazar Agricultural Intelligence & CMS API',
    endpoints: [
      '/api/health',
      '/api/ai/diagnose',
      '/api/weather',
      '/api/weather/districts',
      '/api/mandi',
      '/api/mandi/compare',
      '/api/admin/dashboard/stats',
      '/api/admin/posts',
      '/api/admin/videos',
      '/api/admin/fertilizers',
      '/api/ratings'
    ]
  });
};

// Serve frontend static build if available (for full-stack hosting e.g. Embarko/Render)
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

app.get('/api', apiInfoHandler);

// SPA fallback for frontend routes
app.get('*', (req, res, next) => {
  if (req.url.startsWith('/api') || req.url.startsWith('/images')) {
    return next();
  }
  const indexPath = path.join(frontendDistPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) next();
  });
});

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    console.warn(`[Request] Body too large for ${req.method} ${req.path}`);
    return res.status(413).json({
      success: false,
      status: 'IMAGE_TOO_LARGE',
      message: 'Request body exceeds the configured image upload limit.',
    });
  }
  if (err.type === 'entity.parse.failed') {
    console.warn(`[Request] Invalid JSON for ${req.method} ${req.path}`);
    return res.status(400).json({
      success: false,
      status: 'REQUEST_VALIDATION_ERROR',
      message: 'Request body must contain valid JSON.',
    });
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
});

export default app;

// Only start the server listener if run directly (e.g. node server.js in local development)
const isDirectExecution = process.argv[1] && (
  process.argv[1].endsWith('server.js') ||
  process.argv[1].endsWith('server')
) && !process.env.VERCEL;

if (isDirectExecution) {
  app.listen(PORT, () => {
    console.log(`=====================================================`);
    console.log(`BeejToBaazar API running at http://localhost:${PORT}`);
    console.log(`=====================================================`);
  });
}
