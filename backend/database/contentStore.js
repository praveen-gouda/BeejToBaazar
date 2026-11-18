import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { knowledgeArticles, videoTutorials, products, registeredUsers } from './data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.join(__dirname, 'contentStore.json');

// Memory cache of store
let storeData = null;

// Initialize store with existing data if file doesn't exist
function initStore() {
  if (fs.existsSync(STORE_PATH)) {
    try {
      const content = fs.readFileSync(STORE_PATH, 'utf-8');
      storeData = JSON.parse(content);
      return;
    } catch (err) {
      console.warn('Failed to parse contentStore.json, recreating fresh store:', err.message);
    }
  }

  // Generate initial salt & hash for initial admin
  const salt = bcrypt.genSaltSync(10);
  const initialAdminPassword = process.env.INITIAL_ADMIN_PASSWORD || 'BeejAdmin@2026#Secure';
  const adminHash = bcrypt.hashSync(initialAdminPassword, salt);

  const initialAdmins = [
    {
      id: 'admin-1',
      name: 'BeejToBaazar Lead Admin',
      email: (process.env.INITIAL_ADMIN_EMAIL || 'admin@beejtobaazar.com').toLowerCase(),
      passwordHash: adminHash,
      role: 'admin',
      createdAt: new Date().toISOString(),
      lastLogin: null
    }
  ];

  const initialPosts = (knowledgeArticles || []).map((art, idx) => ({
    id: art.id || `post-${idx + 1}`,
    title: art.title,
    description: art.summary || art.title,
    category: art.category || 'Agronomy',
    author: art.author || 'Agronomy Specialist',
    image: art.image || '/images/fresh-tomato-harvest.jpg',
    status: 'published',
    publicationDate: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));

  const initialVideos = (videoTutorials || []).map((vid, idx) => ({
    id: vid.id || `vid-${idx + 1}`,
    videoId: vid.videoId || 'B9syuEgahyQ',
    youtubeUrl: `https://www.youtube.com/watch?v=${vid.videoId || 'B9syuEgahyQ'}`,
    title: vid.title,
    description: vid.summary || vid.title,
    category: vid.category || 'Crop Protection',
    crop: vid.crop || 'General',
    disease: vid.disease || 'General',
    thumbnail: `https://img.youtube.com/vi/${vid.videoId || 'B9syuEgahyQ'}/hqdefault.jpg`,
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));

  const initialFertilizers = (products || []).map((prod, idx) => ({
    id: prod.id || `fert-${idx + 1}`,
    name: prod.name,
    brand: prod.brand || 'AgriChem Specialist',
    category: prod.category || 'Fertilizers & Nutrients',
    applicableCrop: prod.crop || 'All Crops',
    applicableDisease: (prod.targetDiseases && prod.targetDiseases.join(', ')) || 'General Foliar Care',
    usageInstructions: prod.applicationRate || 'Dissolve 2-3g per liter of clean water and apply thoroughly to crop canopy.',
    safetyInstructions: prod.safetyInterval || 'Wear protective gloves, mask, and do not spray during high winds.',
    price: prod.price || 450,
    productUrl: prod.url || '',
    image: prod.image || '/images/products/kavach-pro.jpg',
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));

  const initialAuditLogs = [
    {
      id: `audit-${Date.now()}`,
      action: 'SYSTEM_INIT',
      entity: 'STORE',
      entityId: 'contentStore',
      adminEmail: 'system',
      timestamp: new Date().toISOString(),
      details: 'Content store initialized with baseline articles, masterclasses, and certified products.'
    }
  ];

  storeData = {
    admins: initialAdmins,
    posts: initialPosts,
    videos: initialVideos,
    fertilizers: initialFertilizers,
    auditLogs: initialAuditLogs
  };

  saveStore();
}

function saveStore() {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(storeData, null, 2), 'utf-8');
  } catch (err) {
    try {
      const tmpPath = path.join(os.tmpdir(), 'contentStore.json');
      fs.writeFileSync(tmpPath, JSON.stringify(storeData, null, 2), 'utf-8');
    } catch {
      // In-memory store continues functioning for session duration
    }
    console.warn('[ContentStore] Local file is read-only. Data retained in memory/tmp:', err.message);
  }
}

// Ensure store is loaded on start
initStore();

export function getStore() {
  if (!storeData) initStore();
  return storeData;
}

// Admin helper functions
export function findAdminByEmail(email) {
  if (!email) return null;
  const store = getStore();
  return store.admins.find(a => a.email.toLowerCase() === email.trim().toLowerCase());
}

export function updateAdminLastLogin(adminId) {
  const store = getStore();
  const admin = store.admins.find(a => a.id === adminId);
  if (admin) {
    admin.lastLogin = new Date().toISOString();
    saveStore();
  }
}

// Audit Log
export function addAuditLog({ action, entity, entityId, adminEmail, details }) {
  const store = getStore();
  const log = {
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    action,
    entity,
    entityId: String(entityId || ''),
    adminEmail: adminEmail || 'admin',
    timestamp: new Date().toISOString(),
    details: details || ''
  };
  store.auditLogs.unshift(log);
  // Keep last 200 logs
  if (store.auditLogs.length > 200) {
    store.auditLogs = store.auditLogs.slice(0, 200);
  }
  saveStore();
  return log;
}

// Posts CRUD
export function getAllPosts({ search, category, status } = {}) {
  const store = getStore();
  let list = [...store.posts];
  if (status && status !== 'all') {
    list = list.filter(p => p.status === status);
  }
  if (category && category !== 'all') {
    list = list.filter(p => p.category?.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(p => p.title?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q));
  }
  return list;
}

export function getPublishedPosts() {
  return getAllPosts({ status: 'published' });
}

export function createPost(postData, adminEmail) {
  const store = getStore();
  const newPost = {
    id: `post-${Date.now()}`,
    title: postData.title.trim(),
    description: postData.description.trim(),
    category: postData.category || 'Agronomy',
    author: postData.author || 'BeejToBaazar Agronomist',
    image: postData.image || '/images/fresh-tomato-harvest.jpg',
    status: postData.status === 'draft' ? 'draft' : 'published',
    publicationDate: postData.publicationDate || new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  store.posts.unshift(newPost);
  saveStore();
  addAuditLog({
    action: 'CREATE_POST',
    entity: 'POST',
    entityId: newPost.id,
    adminEmail,
    details: `Created post: "${newPost.title}" (${newPost.status})`
  });
  return newPost;
}

export function updatePost(id, postData, adminEmail) {
  const store = getStore();
  const idx = store.posts.findIndex(p => p.id === id);
  if (idx === -1) return null;

  store.posts[idx] = {
    ...store.posts[idx],
    ...postData,
    id, // preserve id
    updatedAt: new Date().toISOString()
  };
  saveStore();
  addAuditLog({
    action: 'UPDATE_POST',
    entity: 'POST',
    entityId: id,
    adminEmail,
    details: `Updated post: "${store.posts[idx].title}"`
  });
  return store.posts[idx];
}

export function deletePost(id, adminEmail) {
  const store = getStore();
  const idx = store.posts.findIndex(p => p.id === id);
  if (idx === -1) return false;
  const deleted = store.posts.splice(idx, 1)[0];
  saveStore();
  addAuditLog({
    action: 'DELETE_POST',
    entity: 'POST',
    entityId: id,
    adminEmail,
    details: `Deleted post: "${deleted.title}"`
  });
  return true;
}

// Videos CRUD
export function getAllVideos({ search, category, status } = {}) {
  const store = getStore();
  let list = [...store.videos];
  if (status && status !== 'all') {
    list = list.filter(v => v.status === status);
  }
  if (category && category !== 'all') {
    list = list.filter(v => v.category?.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(v => 
      v.title?.toLowerCase().includes(q) || 
      v.description?.toLowerCase().includes(q) ||
      v.crop?.toLowerCase().includes(q) ||
      v.disease?.toLowerCase().includes(q)
    );
  }
  return list;
}

export function getPublishedVideos() {
  return getAllVideos({ status: 'published' });
}

export function extractYouTubeId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = String(url).match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export function createVideo(videoData, adminEmail) {
  const store = getStore();
  const videoId = extractYouTubeId(videoData.youtubeUrl) || videoData.videoId;
  if (!videoId) {
    throw new Error('Invalid YouTube URL or video ID.');
  }

  const newVideo = {
    id: `vid-${Date.now()}`,
    videoId,
    youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
    title: videoData.title.trim(),
    description: (videoData.description || '').trim(),
    category: videoData.category || 'Crop Protection',
    crop: videoData.crop || 'General',
    disease: videoData.disease || 'General',
    thumbnail: videoData.thumbnail || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    status: videoData.status === 'draft' ? 'draft' : 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  store.videos.unshift(newVideo);
  saveStore();
  addAuditLog({
    action: 'CREATE_VIDEO',
    entity: 'VIDEO',
    entityId: newVideo.id,
    adminEmail,
    details: `Added YouTube video: "${newVideo.title}" (${videoId})`
  });
  return newVideo;
}

export function updateVideo(id, videoData, adminEmail) {
  const store = getStore();
  const idx = store.videos.findIndex(v => v.id === id);
  if (idx === -1) return null;

  let videoId = store.videos[idx].videoId;
  let youtubeUrl = store.videos[idx].youtubeUrl;
  let thumbnail = store.videos[idx].thumbnail;

  if (videoData.youtubeUrl) {
    const extracted = extractYouTubeId(videoData.youtubeUrl);
    if (extracted) {
      videoId = extracted;
      youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;
      thumbnail = videoData.thumbnail || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }
  }

  store.videos[idx] = {
    ...store.videos[idx],
    ...videoData,
    id,
    videoId,
    youtubeUrl,
    thumbnail: videoData.thumbnail || thumbnail,
    updatedAt: new Date().toISOString()
  };
  saveStore();
  addAuditLog({
    action: 'UPDATE_VIDEO',
    entity: 'VIDEO',
    entityId: id,
    adminEmail,
    details: `Updated video: "${store.videos[idx].title}"`
  });
  return store.videos[idx];
}

export function deleteVideo(id, adminEmail) {
  const store = getStore();
  const idx = store.videos.findIndex(v => v.id === id);
  if (idx === -1) return false;
  const deleted = store.videos.splice(idx, 1)[0];
  saveStore();
  addAuditLog({
    action: 'DELETE_VIDEO',
    entity: 'VIDEO',
    entityId: id,
    adminEmail,
    details: `Deleted video: "${deleted.title}"`
  });
  return true;
}

// Fertilizers / Products CRUD
export function getAllFertilizers({ search, category, status } = {}) {
  const store = getStore();
  let list = [...store.fertilizers];
  if (status && status !== 'all') {
    list = list.filter(f => f.status === status);
  }
  if (category && category !== 'all') {
    list = list.filter(f => f.category?.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(f =>
      f.name?.toLowerCase().includes(q) ||
      f.brand?.toLowerCase().includes(q) ||
      f.applicableCrop?.toLowerCase().includes(q) ||
      f.applicableDisease?.toLowerCase().includes(q)
    );
  }
  return list;
}

export function getPublishedFertilizers() {
  return getAllFertilizers({ status: 'published' });
}

export function createFertilizer(fertData, adminEmail) {
  const store = getStore();
  const newFert = {
    id: `fert-${Date.now()}`,
    name: fertData.name.trim(),
    brand: fertData.brand ? fertData.brand.trim() : 'Agri Formulation',
    category: fertData.category || 'Crop Protection',
    applicableCrop: fertData.applicableCrop || 'All Crops',
    applicableDisease: fertData.applicableDisease || 'General Foliar Care',
    usageInstructions: fertData.usageInstructions || '',
    safetyInstructions: fertData.safetyInstructions || '',
    price: fertData.price ? Number(fertData.price) : 0,
    productUrl: fertData.productUrl || '',
    image: fertData.image || '/images/products/kavach-pro.jpg',
    status: fertData.status === 'draft' ? 'draft' : 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  store.fertilizers.unshift(newFert);
  saveStore();
  addAuditLog({
    action: 'CREATE_FERTILIZER',
    entity: 'FERTILIZER',
    entityId: newFert.id,
    adminEmail,
    details: `Added agricultural product: "${newFert.name}" (${newFert.brand})`
  });
  return newFert;
}

export function updateFertilizer(id, fertData, adminEmail) {
  const store = getStore();
  const idx = store.fertilizers.findIndex(f => f.id === id);
  if (idx === -1) return null;

  store.fertilizers[idx] = {
    ...store.fertilizers[idx],
    ...fertData,
    id,
    price: fertData.price !== undefined ? Number(fertData.price) : store.fertilizers[idx].price,
    updatedAt: new Date().toISOString()
  };
  saveStore();
  addAuditLog({
    action: 'UPDATE_FERTILIZER',
    entity: 'FERTILIZER',
    entityId: id,
    adminEmail,
    details: `Updated agricultural product: "${store.fertilizers[idx].name}"`
  });
  return store.fertilizers[idx];
}

export function deleteFertilizer(id, adminEmail) {
  const store = getStore();
  const idx = store.fertilizers.findIndex(f => f.id === id);
  if (idx === -1) return false;
  const deleted = store.fertilizers.splice(idx, 1)[0];
  saveStore();
  addAuditLog({
    action: 'DELETE_FERTILIZER',
    entity: 'FERTILIZER',
    entityId: id,
    adminEmail,
    details: `Deleted agricultural product: "${deleted.name}"`
  });
  return true;
}

// Content Matchers for AI Scanner Recommendations
export function getRecommendedProductsForCropOrDisease(cropName, diseaseName) {
  const published = getPublishedFertilizers();
  if (!cropName && !diseaseName) return [];

  const crop = (cropName || '').toLowerCase();
  const disease = (diseaseName || '').toLowerCase();

  return published.filter(p => {
    const pCrop = (p.applicableCrop || '').toLowerCase();
    const pDisease = (p.applicableDisease || '').toLowerCase();
    const pName = (p.name || '').toLowerCase();

    // Check crop match
    const cropMatch = pCrop.includes(crop) || (crop && crop.includes(pCrop)) || pCrop.includes('all');
    // Check disease match
    const diseaseMatch = disease && (
      pDisease.includes(disease) ||
      disease.includes(pDisease) ||
      pName.includes(disease)
    );

    return diseaseMatch || (crop && cropMatch);
  }).slice(0, 4);
}

export function getRelevantVideosForCropOrDisease(cropName, diseaseName) {
  const published = getPublishedVideos();
  if (!cropName && !diseaseName) return [];

  const crop = (cropName || '').toLowerCase();
  const disease = (diseaseName || '').toLowerCase();

  return published.filter(v => {
    const vCrop = (v.crop || '').toLowerCase();
    const vDisease = (v.disease || '').toLowerCase();
    const vTitle = (v.title || '').toLowerCase();
    const vCategory = (v.category || '').toLowerCase();

    const matchesCrop = crop && (vCrop.includes(crop) || vTitle.includes(crop));
    const matchesDisease = disease && (vDisease.includes(disease) || vTitle.includes(disease));
    const isDiseaseCategory = vCategory.includes('disease') || vCategory.includes('pesticide');

    return matchesDisease || matchesCrop || isDiseaseCategory;
  }).slice(0, 3);
}

// Dashboard statistics
export function getDashboardStats() {
  const store = getStore();
  const totalRegisteredUsers = (registeredUsers || []).length;
  const publishedPosts = store.posts.filter(p => p.status === 'published').length;
  const publishedVideos = store.videos.filter(v => v.status === 'published').length;
  const publishedFertilizers = store.fertilizers.filter(f => f.status === 'published').length;

  return {
    totalRegisteredUsers,
    totalPosts: store.posts.length,
    publishedPosts,
    totalVideos: store.videos.length,
    publishedVideos,
    totalFertilizers: store.fertilizers.length,
    publishedFertilizers,
    recentAuditLogs: store.auditLogs.slice(0, 10),
    recentContentUpdates: [
      ...store.posts.map(p => ({ type: 'Post', title: p.title, status: p.status, updatedAt: p.updatedAt })),
      ...store.videos.map(v => ({ type: 'Video', title: v.title, status: v.status, updatedAt: v.updatedAt })),
      ...store.fertilizers.map(f => ({ type: 'Fertilizer', title: f.name, status: f.status, updatedAt: f.updatedAt })),
    ].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 8)
  };
}

