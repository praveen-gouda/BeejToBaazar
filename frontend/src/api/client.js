const isNativePlatform = typeof window !== 'undefined' && Boolean(
  window.Capacitor?.isNativePlatform?.() ||
  window.location?.protocol === 'capacitor:' ||
  (window.location?.hostname === 'localhost' && window.location?.port !== '5173')
);

export const PRODUCTION_API_URL = 'https://beejtobaazar-five.vercel.app/api';

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || (isNativePlatform ? PRODUCTION_API_URL : '/api')).trim();
let API_BASE = rawApiBase.replace(/\/+$/, '');
if (!API_BASE.endsWith('/api')) {
  API_BASE = API_BASE ? `${API_BASE}/api` : '/api';
}

function imageBlobFromDataUrl(dataUrl) {
  const match = /^data:(image\/(?:jpeg|png|webp|avif));base64,([A-Za-z0-9+/]+={0,2})$/i.exec(dataUrl);
  if (!match || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(match[2])) {
    throw new TypeError('The selected image data is invalid.');
  }

  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  const mimeType = match[1].toLowerCase();
  const extension = mimeType.split('/')[1] === 'jpeg' ? 'jpg' : mimeType.split('/')[1];
  return {
    blob: new Blob([bytes], { type: mimeType }),
    filename: `scanner-capture.${extension}`,
  };
}

const MAX_CLIENT_IMAGE_DIMENSION = 1280;
const CLIENT_COMPRESS_THRESHOLD_BYTES = 350 * 1024;

async function optimizeImageBlobForUpload(blob, filename) {
  if (
    typeof document === 'undefined' ||
    typeof createImageBitmap === 'undefined' ||
    !(blob instanceof Blob)
  ) {
    return { blob, filename };
  }

  // Keep already-compact standard images untouched unless oversized
  if (blob.size <= CLIENT_COMPRESS_THRESHOLD_BYTES && blob.type === 'image/jpeg') {
    return { blob, filename };
  }

  try {
    const bitmap = await createImageBitmap(blob);
    const maxSide = Math.max(bitmap.width, bitmap.height);
    const shouldResize = maxSide > MAX_CLIENT_IMAGE_DIMENSION || blob.size > CLIENT_COMPRESS_THRESHOLD_BYTES;

    if (!shouldResize) {
      bitmap.close?.();
      return { blob, filename };
    }

    const scale = maxSide > MAX_CLIENT_IMAGE_DIMENSION ? MAX_CLIENT_IMAGE_DIMENSION / maxSide : 1;
    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close?.();
      return { blob, filename };
    }
    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close?.();

    const compressedBlob = await new Promise((resolve) =>
      canvas.toBlob((out) => resolve(out), 'image/jpeg', 0.84),
    );

    if (compressedBlob && compressedBlob.size > 0 && compressedBlob.size < blob.size) {
      const baseName = (filename || 'scanner-upload').replace(/\.[^.]+$/, '');
      return { blob: compressedBlob, filename: `${baseName}.jpg` };
    }
  } catch {
    // Fall back safely to original image blob
  }

  return { blob, filename };
}

async function createDiagnosisFormData(imageFile, imageSource) {
  const formData = new FormData();

  if (typeof Blob !== 'undefined' && imageFile instanceof Blob) {
    const rawName = typeof File !== 'undefined' && imageFile instanceof File
      ? imageFile.name
      : 'scanner-upload.jpg';
    const optimized = await optimizeImageBlobForUpload(imageFile, rawName);
    formData.append('image', optimized.blob, optimized.filename);
    return formData;
  }

  if (typeof imageSource === 'string' && imageSource.startsWith('data:')) {
    const { blob, filename } = imageBlobFromDataUrl(imageSource);
    const optimized = await optimizeImageBlobForUpload(blob, filename);
    formData.append('image', optimized.blob, optimized.filename);
  } else if (typeof imageSource === 'string') {
    const url = new URL(imageSource, window.location.href);
    const isAllowedOrigin = url.origin === window.location.origin ||
      url.origin === 'https://beejtobaazar-five.vercel.app';
    if (!isAllowedOrigin) {
      throw new TypeError('The selected sample image must be hosted by this site.');
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('The selected sample image could not be loaded.');
    }
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) {
      throw new TypeError('The selected sample is not a valid image.');
    }
    const filename = url.pathname.split('/').pop() || 'scanner-sample.jpg';
    const optimized = await optimizeImageBlobForUpload(blob, filename);
    formData.append('image', optimized.blob, optimized.filename);
  }

  return formData;
}

export async function fetchApi(endpoint, options = {}) {
  const token = localStorage.getItem('beej_auth_token');
  const headers = {
    ...options.headers,
  };

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If not FormData, default content-type
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // Normalize endpoint: ensure leading slash, and strip any leading /api prefix to eliminate duplicate /api
  let cleanEndpoint = endpoint.trim().replace(/^(\/?api)+(\/|$)/i, '/');
  if (!cleanEndpoint.startsWith('/')) {
    cleanEndpoint = `/${cleanEndpoint}`;
  }

  const finalUrl = `${API_BASE}${cleanEndpoint}`;

  try {
    const response = await fetch(finalUrl, {
      ...options,
      headers
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText || 'Request failed'}`;
      if (isJson) {
        try {
          const errData = await response.json();
          errorMessage = errData.message || errData.error || errorMessage;
          const error = new Error(errorMessage);
          error.status = response.status;
          error.data = errData;
          throw error;
        } catch (e) {
          if (e.status) throw e;
        }
      } else {
        await response.text();
        if (response.status === 404) {
          errorMessage = `API endpoint not found (404) at ${finalUrl}. Ensure the backend service is deployed and accessible.`;
        } else if (response.status >= 500) {
          errorMessage = `Backend server error (${response.status}) at ${finalUrl}.`;
        }
      }
      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }

    if (!isJson) {
      const text = await response.text();
      throw new Error(`Expected JSON response from ${finalUrl} but received '${contentType || 'non-JSON'}'.`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
      console.warn(`Network failure connecting to ${finalUrl}:`, error.message);
      const netError = new Error(`Cannot connect to BeejToBaazar API at ${finalUrl}. Please check your network connection or verify the backend service is online.`);
      netError.isNetworkError = true;
      throw netError;
    }
    console.warn(`API call failed for ${endpoint}:`, error.message);
    throw error;
  }
}

// AI Scanner API
export async function scanCropLeaf(formDataOrPayload) {
  if (formDataOrPayload instanceof FormData) {
    const image = formDataOrPayload.get('image');
    const dataUrl = formDataOrPayload.get('base64Data')
      || (typeof image === 'string' ? image : null);
    const formData = await createDiagnosisFormData(image, dataUrl);
    return fetchApi('/ai/diagnose', {
      method: 'POST',
      body: formData
    });
  }

  if (formDataOrPayload && typeof formDataOrPayload === 'object') {
    const formData = await createDiagnosisFormData(
      formDataOrPayload.file,
      formDataOrPayload.base64Data || formDataOrPayload.image,
    );
    if (formDataOrPayload.cropType || formDataOrPayload.cropHint) {
      formData.append('cropType', formDataOrPayload.cropType || formDataOrPayload.cropHint);
    }
    if (formDataOrPayload.location) formData.append('location', formDataOrPayload.location);
    if (formDataOrPayload.growthStage) formData.append('growthStage', formDataOrPayload.growthStage);
    if (formDataOrPayload.soilCondition) formData.append('soilCondition', formDataOrPayload.soilCondition);

    return fetchApi('/ai/diagnose', {
      method: 'POST',
      body: formData
    });
  }

  return fetchApi('/ai/diagnose', { method: 'POST', body: new FormData() });
}

export async function askKrishiAssistant({ message, language = 'en', conversationHistory = [], context = {} }) {
  return fetchApi('/ai/assistant', {
    method: 'POST',
    body: JSON.stringify({ message, language, conversationHistory, context })
  });
}

export async function compareMandiPrices(commodity) {
  return fetchApi(`/mandi/compare?commodity=${encodeURIComponent(commodity)}`);
}

export async function getSampleLeaves() {
  return fetchApi('/ai/samples');
}

// Mandi API
export async function getMandiPrices(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/mandi${query ? `?${query}` : ''}`);
}

export async function createMandiAlert(alertData) {
  return fetchApi('/mandi/alerts', {
    method: 'POST',
    body: JSON.stringify(alertData)
  });
}

// Crops Marketplace API
export async function getCropListings(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/crops${query ? `?${query}` : ''}`);
}

export async function createCropListing(listingData) {
  return fetchApi('/crops', {
    method: 'POST',
    body: JSON.stringify(listingData)
  });
}

export async function submitCropInquiry(listingId, inquiryData) {
  return fetchApi(`/crops/${listingId}/inquire`, {
    method: 'POST',
    body: JSON.stringify(inquiryData)
  });
}

// Weather API
export async function getWeatherAdvisory(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/weather${query ? `?${query}` : ''}`);
}

// Products API
export async function getProducts(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/products${query ? `?${query}` : ''}`);
}

export async function placeOrder(orderData) {
  return fetchApi('/products/checkout', {
    method: 'POST',
    body: JSON.stringify(orderData)
  });
}

// Payment & Razorpay/UPI API (Integrated with YouPI-PG & Razorpay)
export async function getPaymentConfig() {
  return fetchApi('/payment/config');
}

export async function createPaymentOrder(orderData) {
  return fetchApi('/payment/create-order', {
    method: 'POST',
    body: JSON.stringify(orderData)
  });
}

export async function verifyPayment(verificationData) {
  return fetchApi('/payment/verify', {
    method: 'POST',
    body: JSON.stringify(verificationData)
  });
}

export async function getOrderStatus(orderId) {
  return fetchApi(`/payment/order/${orderId}`);
}

// Knowledge & Videos API
export async function getKnowledgeArticles(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/knowledge${query ? `?${query}` : ''}`);
}

export async function getVideoTutorials(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/videos${query ? `?${query}` : ''}`);
}

// Auth API
export async function registerFarmer(farmerData) {
  return fetchApi('/auth/register', {
    method: 'POST',
    body: JSON.stringify(farmerData)
  });
}

export async function loginFarmer(credentials) {
  return fetchApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  });
}

export async function getCurrentUser() {
  return fetchApi('/auth/me');
}

export async function updateProfile(profileData) {
  return fetchApi('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData)
  });
}

// Admin CMS API
export async function adminLogin(email, password) {
  const res = await fetchApi('/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  if (!res.success) throw new Error(res.message || 'Admin login failed.');
  return res;
}

export async function adminGetStats(token) {
  const res = await fetchApi('/admin/dashboard/stats', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.success) throw new Error(res.message || 'Failed to load stats');
  return res.stats;
}

export async function adminGetAuditLogs(token) {
  const res = await fetchApi('/admin/audit-logs', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.success) throw new Error(res.message || 'Failed to load audit logs');
  return res.logs || [];
}

export async function adminGetPosts(token, params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchApi(`/admin/posts${query ? `?${query}` : ''}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.success) throw new Error(res.message || 'Failed to load posts');
  return res.posts || [];
}

export async function adminCreatePost(token, postData) {
  const res = await fetchApi('/admin/posts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(postData)
  });
  if (!res.success) throw new Error(res.message || 'Failed to create post');
  return res.post;
}

export async function adminUpdatePost(token, id, postData) {
  const res = await fetchApi(`/admin/posts/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(postData)
  });
  if (!res.success) throw new Error(res.message || 'Failed to update post');
  return res.post;
}

export async function adminTogglePublishPost(token, id, status) {
  const res = await fetchApi(`/admin/posts/${id}/publish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status })
  });
  if (!res.success) throw new Error(res.message || 'Failed to toggle post');
  return res.post;
}

export async function adminDeletePost(token, id) {
  const res = await fetchApi(`/admin/posts/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.success) throw new Error(res.message || 'Failed to delete post');
  return res;
}

export async function adminGetVideos(token, params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchApi(`/admin/videos${query ? `?${query}` : ''}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.success) throw new Error(res.message || 'Failed to load videos');
  return res.videos || [];
}

export async function adminCreateVideo(token, videoData) {
  const res = await fetchApi('/admin/videos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(videoData)
  });
  if (!res.success) throw new Error(res.message || 'Failed to create video');
  return res.video;
}

export async function adminUpdateVideo(token, id, videoData) {
  const res = await fetchApi(`/admin/videos/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(videoData)
  });
  if (!res.success) throw new Error(res.message || 'Failed to update video');
  return res.video;
}

export async function adminTogglePublishVideo(token, id, status) {
  const res = await fetchApi(`/admin/videos/${id}/publish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status })
  });
  if (!res.success) throw new Error(res.message || 'Failed to toggle video');
  return res.video;
}

export async function adminDeleteVideo(token, id) {
  const res = await fetchApi(`/admin/videos/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.success) throw new Error(res.message || 'Failed to delete video');
  return res;
}

export async function adminGetFertilizers(token, params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchApi(`/admin/fertilizers${query ? `?${query}` : ''}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.success) throw new Error(res.message || 'Failed to load fertilizers');
  return res.fertilizers || [];
}

export async function adminCreateFertilizer(token, fertData) {
  const res = await fetchApi('/admin/fertilizers', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(fertData)
  });
  if (!res.success) throw new Error(res.message || 'Failed to create fertilizer');
  return res.fertilizer;
}

export async function adminUpdateFertilizer(token, id, fertData) {
  const res = await fetchApi(`/admin/fertilizers/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(fertData)
  });
  if (!res.success) throw new Error(res.message || 'Failed to update fertilizer');
  return res.fertilizer;
}

export async function adminTogglePublishFertilizer(token, id, status) {
  const res = await fetchApi(`/admin/fertilizers/${id}/publish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status })
  });
  if (!res.success) throw new Error(res.message || 'Failed to toggle fertilizer');
  return res.fertilizer;
}

export async function adminDeleteFertilizer(token, id) {
  const res = await fetchApi(`/admin/fertilizers/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.success) throw new Error(res.message || 'Failed to delete fertilizer');
  return res;
}

// ==========================================
// WEBSITE RATINGS & FEEDBACK API
// ==========================================

export async function getRatingSummary() {
  return fetchApi('/ratings');
}

export async function submitRating(payload) {
  return fetchApi('/ratings', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}
