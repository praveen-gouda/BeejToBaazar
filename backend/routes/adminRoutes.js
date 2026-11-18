import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import {
  findAdminByEmail,
  updateAdminLastLogin,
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
  getStore
} from '../database/contentStore.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'beejtobaazar_secure_jwt_secret_key_2026_agro';

// Resolve writable upload directory lazily without executing filesystem writes at module load time
function getUploadDir() {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const tmpUploadDir = path.join(os.tmpdir(), 'beejtobaazar', 'uploads');
    try {
      if (!fs.existsSync(tmpUploadDir)) {
        fs.mkdirSync(tmpUploadDir, { recursive: true });
      }
      return tmpUploadDir;
    } catch (err) {
      console.warn('[AdminUpload] Failed to create tmp upload dir:', err.message);
      return os.tmpdir();
    }
  }

  // Local development / persistent server environment
  const localDir = path.resolve(__dirname, '../public/images/uploads');
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    return localDir;
  } catch (err) {
    const tmpUploadDir = path.join(os.tmpdir(), 'beejtobaazar', 'uploads');
    try {
      if (!fs.existsSync(tmpUploadDir)) {
        fs.mkdirSync(tmpUploadDir, { recursive: true });
      }
      return tmpUploadDir;
    } catch {
      return os.tmpdir();
    }
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      const dir = getUploadDir();
      cb(null, dir);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `admin-upload-${Date.now()}-${Math.floor(Math.random() * 1000)}${ext}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|avif/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.test(ext) || allowed.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, and AVIF images are permitted.'));
    }
  }
});

// Middleware: Require Admin Authentication & Role
export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized access. Valid admin authentication token required.'
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Administrator privileges required.'
      });
    }
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid token. Please log in again.'
    });
  }
}

// ==========================================
// 1. ADMIN AUTHENTICATION
// ==========================================

// POST /api/admin/auth/login
router.post('/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Administrator email and password are required.'
      });
    }

    const admin = findAdminByEmail(email);
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.'
      });
    }

    const passwordMatches = bcrypt.compareSync(password, admin.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.'
      });
    }

    updateAdminLastLogin(admin.id);

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: 'admin'
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.json({
      success: true,
      message: 'Admin authentication successful.',
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Server error during admin authentication.' });
  }
});

// GET /api/admin/auth/me
router.get('/auth/me', requireAdmin, (req, res) => {
  res.json({
    success: true,
    admin: req.admin
  });
});

// ==========================================
// 2. DASHBOARD STATS & AUDIT LOGS
// ==========================================

// GET /api/admin/dashboard/stats
router.get('/dashboard/stats', requireAdmin, (req, res) => {
  try {
    const stats = getDashboardStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve admin stats.' });
  }
});

// GET /api/admin/audit-logs
router.get('/audit-logs', requireAdmin, (req, res) => {
  try {
    const store = getStore();
    res.json({ success: true, count: store.auditLogs.length, logs: store.auditLogs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve audit logs.' });
  }
});

// ==========================================
// 3. IMAGE UPLOAD
// ==========================================

router.post('/upload', requireAdmin, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file uploaded.' });
    }
    const publicUrl = `/images/uploads/${req.file.filename}`;
    res.json({
      success: true,
      message: 'Image uploaded successfully.',
      imageUrl: publicUrl
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Image upload failed.' });
  }
});

// ==========================================
// 4. POST MANAGEMENT
// ==========================================

// GET /api/admin/posts
router.get('/posts', requireAdmin, (req, res) => {
  try {
    const { search, category, status } = req.query;
    const posts = getAllPosts({ search, category, status });
    res.json({ success: true, count: posts.length, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve posts.' });
  }
});

// POST /api/admin/posts
router.post('/posts', requireAdmin, (req, res) => {
  try {
    const { title, description, category, author, image, status, publicationDate } = req.body;
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and content description are required.' });
    }
    const post = createPost(
      { title, description, category, author, image, status, publicationDate },
      req.admin.email
    );
    res.status(201).json({ success: true, message: 'Post created successfully.', post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create post.' });
  }
});

// PUT /api/admin/posts/:id
router.put('/posts/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const updated = updatePost(id, req.body, req.admin.email);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }
    res.json({ success: true, message: 'Post updated successfully.', post: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update post.' });
  }
});

// PATCH /api/admin/posts/:id/publish
router.patch('/posts/:id/publish', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'published' or 'draft'
    const newStatus = status === 'published' ? 'published' : 'draft';
    const updated = updatePost(id, { status: newStatus }, req.admin.email);
    if (!updated) return res.status(404).json({ success: false, message: 'Post not found.' });
    res.json({ success: true, message: `Post is now ${newStatus}.`, post: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update publish state.' });
  }
});

// DELETE /api/admin/posts/:id
router.delete('/posts/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const success = deletePost(id, req.admin.email);
    if (!success) return res.status(404).json({ success: false, message: 'Post not found.' });
    res.json({ success: true, message: 'Post deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete post.' });
  }
});

// ==========================================
// 5. YOUTUBE VIDEO MANAGEMENT
// ==========================================

// GET /api/admin/videos
router.get('/videos', requireAdmin, (req, res) => {
  try {
    const { search, category, status } = req.query;
    const videos = getAllVideos({ search, category, status });
    res.json({ success: true, count: videos.length, videos });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve videos.' });
  }
});

// POST /api/admin/videos
router.post('/videos', requireAdmin, (req, res) => {
  try {
    const { title, description, youtubeUrl, videoId, category, crop, disease, thumbnail, status } = req.body;
    if (!title || (!youtubeUrl && !videoId)) {
      return res.status(400).json({
        success: false,
        message: 'Video title and valid YouTube URL are required.'
      });
    }
    const video = createVideo(
      { title, description, youtubeUrl, videoId, category, crop, disease, thumbnail, status },
      req.admin.email
    );
    res.status(201).json({ success: true, message: 'YouTube video added successfully.', video });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to add video.' });
  }
});

// PUT /api/admin/videos/:id
router.put('/videos/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const updated = updateVideo(id, req.body, req.admin.email);
    if (!updated) return res.status(404).json({ success: false, message: 'Video not found.' });
    res.json({ success: true, message: 'Video updated successfully.', video: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update video.' });
  }
});

// PATCH /api/admin/videos/:id/publish
router.patch('/videos/:id/publish', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const newStatus = status === 'published' ? 'published' : 'draft';
    const updated = updateVideo(id, { status: newStatus }, req.admin.email);
    if (!updated) return res.status(404).json({ success: false, message: 'Video not found.' });
    res.json({ success: true, message: `Video is now ${newStatus}.`, video: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update publish state.' });
  }
});

// DELETE /api/admin/videos/:id
router.delete('/videos/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const success = deleteVideo(id, req.admin.email);
    if (!success) return res.status(404).json({ success: false, message: 'Video not found.' });
    res.json({ success: true, message: 'Video deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete video.' });
  }
});

// ==========================================
// 6. FERTILIZER & PRODUCT MANAGEMENT
// ==========================================

// GET /api/admin/fertilizers
router.get('/fertilizers', requireAdmin, (req, res) => {
  try {
    const { search, category, status } = req.query;
    const fertilizers = getAllFertilizers({ search, category, status });
    res.json({ success: true, count: fertilizers.length, fertilizers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve products.' });
  }
});

// POST /api/admin/fertilizers
router.post('/fertilizers', requireAdmin, (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      applicableCrop,
      applicableDisease,
      usageInstructions,
      safetyInstructions,
      price,
      productUrl,
      image,
      status
    } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Product name is required.' });
    }

    const fert = createFertilizer(
      {
        name,
        brand,
        category,
        applicableCrop,
        applicableDisease,
        usageInstructions,
        safetyInstructions,
        price,
        productUrl,
        image,
        status
      },
      req.admin.email
    );

    res.status(201).json({ success: true, message: 'Product added successfully.', fertilizer: fert });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to add product.' });
  }
});

// PUT /api/admin/fertilizers/:id
router.put('/fertilizers/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const updated = updateFertilizer(id, req.body, req.admin.email);
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product updated successfully.', fertilizer: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update product.' });
  }
});

// PATCH /api/admin/fertilizers/:id/publish
router.patch('/fertilizers/:id/publish', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const newStatus = status === 'published' ? 'published' : 'draft';
    const updated = updateFertilizer(id, { status: newStatus }, req.admin.email);
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: `Product is now ${newStatus}.`, fertilizer: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update publish state.' });
  }
});

// DELETE /api/admin/fertilizers/:id
router.delete('/fertilizers/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const success = deleteFertilizer(id, req.admin.email);
    if (!success) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
});

export default router;

