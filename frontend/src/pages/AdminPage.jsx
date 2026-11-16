import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  LogOut,
  Plus,
  Edit2,
  Trash2,
  FileText,
  Video,
  Package,
  Layers,
  Search,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Eye,
  EyeOff,
  User,
  Activity,
  X
} from 'lucide-react';
import {
  adminLogin,
  adminGetStats,
  adminGetAuditLogs,
  adminGetPosts,
  adminCreatePost,
  adminUpdatePost,
  adminTogglePublishPost,
  adminDeletePost,
  adminGetVideos,
  adminCreateVideo,
  adminUpdateVideo,
  adminTogglePublishVideo,
  adminDeleteVideo,
  adminGetFertilizers,
  adminCreateFertilizer,
  adminUpdateFertilizer,
  adminTogglePublishFertilizer,
  adminDeleteFertilizer,
} from '../api/client';

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem('beej_admin_token') || '');
  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('beej_admin_user') || 'null');
    } catch {
      return null;
    }
  });

  // Auth Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState('');

  // Active Tab: 'dashboard' | 'posts' | 'videos' | 'fertilizers' | 'audit'
  const [activeTab, setActiveTab] = useState('dashboard');

  // Stats & Logs
  const [stats, setStats] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [isLoadingStats, setIsLoadingStats] = useState(false);

  // Content Lists
  const [posts, setPosts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [fertilizers, setFertilizers] = useState([]);
  const [isLoadingContent, setIsLoadingContent] = useState(false);

  // Search & Filters inside Admin
  const [filterSearch, setFilterSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal States
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [postForm, setPostForm] = useState({ title: '', description: '', category: 'Crop Cultivation', status: 'published' });

  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [videoForm, setVideoForm] = useState({ title: '', youtubeUrl: '', category: 'Disease', crop: 'General', disease: 'General', status: 'published' });

  const [isFertModalOpen, setIsFertModalOpen] = useState(false);
  const [editingFert, setEditingFert] = useState(null);
  const [fertForm, setFertForm] = useState({
    name: '',
    brand: 'Syngenta / AgriChem',
    category: 'Crop Protection',
    applicableCrop: 'All Crops',
    applicableDisease: 'Fungal Blight & Wilt',
    usageInstructions: 'Mix 2g per liter of water and spray on foliage.',
    safetyInstructions: 'Keep away from children; use gloves.',
    price: 450,
    productUrl: '',
    status: 'published'
  });

  // Success / Action notification
  const [actionSuccess, setActionSuccess] = useState('');

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setAuthError('');
    try {
      const res = await adminLogin(loginEmail, loginPassword);
      setToken(res.token);
      setAdminUser(res.admin);
      localStorage.setItem('beej_admin_token', res.token);
      localStorage.setItem('beej_admin_user', JSON.stringify(res.admin));
    } catch (err) {
      setAuthError(err.message || 'Login failed.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setToken('');
    setAdminUser(null);
    localStorage.removeItem('beej_admin_token');
    localStorage.removeItem('beej_admin_user');
  };

  // Load Dashboard Data
  const loadDashboard = () => {
    if (!token) return;
    setIsLoadingStats(true);
    Promise.all([adminGetStats(token), adminGetAuditLogs(token)])
      .then(([statsRes, logsRes]) => {
        setStats(statsRes);
        setAuditLogs(logsRes);
      })
      .catch((err) => {
        if (err.message.includes('expired') || err.message.includes('Unauthorized')) {
          handleLogout();
        }
      })
      .finally(() => setIsLoadingStats(false));
  };

  // Load Active Tab Content
  const loadContent = () => {
    if (!token) return;
    setIsLoadingContent(true);
    if (activeTab === 'posts') {
      adminGetPosts(token, { search: filterSearch, category: filterCategory, status: filterStatus })
        .then(setPosts)
        .catch(console.error)
        .finally(() => setIsLoadingContent(false));
    } else if (activeTab === 'videos') {
      adminGetVideos(token, { search: filterSearch, category: filterCategory, status: filterStatus })
        .then(setVideos)
        .catch(console.error)
        .finally(() => setIsLoadingContent(false));
    } else if (activeTab === 'fertilizers') {
      adminGetFertilizers(token, { search: filterSearch, category: filterCategory, status: filterStatus })
        .then(setFertilizers)
        .catch(console.error)
        .finally(() => setIsLoadingContent(false));
    } else if (activeTab === 'dashboard') {
      loadDashboard();
      setIsLoadingContent(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadContent();
    }
  }, [token, activeTab, filterCategory, filterStatus]);

  const showNotification = (msg) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(''), 3000);
  };

  // POST CRUD handlers
  const handleSavePost = async (e) => {
    e.preventDefault();
    try {
      if (editingPost) {
        await adminUpdatePost(token, editingPost.id, postForm);
        showNotification('Post updated successfully!');
      } else {
        await adminCreatePost(token, postForm);
        showNotification('New post published successfully!');
      }
      setIsPostModalOpen(false);
      setEditingPost(null);
      loadContent();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleTogglePostPublish = async (post) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    await adminTogglePublishPost(token, post.id, nextStatus);
    showNotification(`Post is now ${nextStatus}.`);
    loadContent();
  };

  const handleDeletePost = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      await adminDeletePost(token, id);
      showNotification('Post deleted.');
      loadContent();
    }
  };

  // VIDEO CRUD handlers
  const handleSaveVideo = async (e) => {
    e.preventDefault();
    try {
      if (editingVideo) {
        await adminUpdateVideo(token, editingVideo.id, videoForm);
        showNotification('Video updated successfully!');
      } else {
        await adminCreateVideo(token, videoForm);
        showNotification('YouTube masterclass added successfully!');
      }
      setIsVideoModalOpen(false);
      setEditingVideo(null);
      loadContent();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleVideoPublish = async (video) => {
    const nextStatus = video.status === 'published' ? 'draft' : 'published';
    await adminTogglePublishVideo(token, video.id, nextStatus);
    showNotification(`Video is now ${nextStatus}.`);
    loadContent();
  };

  const handleDeleteVideo = async (id) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      await adminDeleteVideo(token, id);
      showNotification('Video deleted.');
      loadContent();
    }
  };

  // FERTILIZER CRUD handlers
  const handleSaveFertilizer = async (e) => {
    e.preventDefault();
    try {
      if (editingFert) {
        await adminUpdateFertilizer(token, editingFert.id, fertForm);
        showNotification('Product updated successfully!');
      } else {
        await adminCreateFertilizer(token, fertForm);
        showNotification('New fertilizer/product added successfully!');
      }
      setIsFertModalOpen(false);
      setEditingFert(null);
      loadContent();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleFertPublish = async (fert) => {
    const nextStatus = fert.status === 'published' ? 'draft' : 'published';
    await adminTogglePublishFertilizer(token, fert.id, nextStatus);
    showNotification(`Product is now ${nextStatus}.`);
    loadContent();
  };

  const handleDeleteFert = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await adminDeleteFertilizer(token, id);
      showNotification('Product deleted.');
      loadContent();
    }
  };

  // ==========================================
  // RENDER: LOGIN FORM
  // ==========================================
  if (!token) {
    return (
      <div className="scanner-app">
        <main className="scanner-main" style={{ maxWidth: '440px', padding: '80px 20px' }}>
          <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '18px', padding: '36px 30px', boxShadow: '0 8px 30px rgba(0,0,0,0.04)' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#16a34a', color: '#fff', display: 'grid', placeItems: 'center', margin: '0 auto 14px' }}>
                <ShieldCheck size={26} />
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#14532d', margin: '0 0 6px' }}>BeejToBaazar Admin CMS</h2>
              <p style={{ fontSize: '13px', color: '#55695d', margin: 0 }}>Secure role-based administrator access.</p>
            </div>

            {authError && (
              <div className="error-banner" style={{ margin: '0 0 18px', padding: '12px' }}>
                <AlertTriangle size={17} />
                <span style={{ fontSize: '13px' }}>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#33443a', display: 'block', marginBottom: '4px' }}>
                  Admin Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@beejtobaazar.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid #d3e2d6', fontSize: '14px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#33443a', display: 'block', marginBottom: '4px' }}>
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid #d3e2d6', fontSize: '14px', outline: 'none' }}
                />
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                style={{ marginTop: '8px', padding: '12px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                {isLoggingIn ? <RefreshCw className="spin" size={16} /> : <Lock size={16} />}
                {isLoggingIn ? 'Verifying Credentials…' : 'Sign In as Administrator'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // ==========================================
  // RENDER: AUTHENTICATED ADMIN PORTAL
  // ==========================================
  return (
    <div className="scanner-app">
      <main className="scanner-main" style={{ width: 'min(100% - 40px, 1140px)' }}>
        {/* Header Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '14px' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#16a34a', letterSpacing: '0.8px' }}>ADMINISTRATIVE CONTROL PANEL</span>
            <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#14532d', margin: '4px 0' }}>Content Management System</h1>
            <p style={{ margin: 0, fontSize: '13px', color: '#687e70' }}>Logged in as: <strong>{adminUser?.email}</strong> (Role: Administrator)</p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleLogout}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: '#fff', border: '1px solid #d9e4db', borderRadius: '8px', fontSize: '12px', fontWeight: 700, color: '#c0392b', cursor: 'pointer' }}
            >
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>

        {/* Action Success Toast */}
        {actionSuccess && (
          <div style={{ background: '#eafaf1', border: '1px solid #2ecc71', color: '#27ae60', padding: '12px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
            <CheckCircle size={16} /> {actionSuccess}
          </div>
        )}

        {/* Tabs Bar */}
        <div style={{ display: 'flex', overflowX: 'auto', gap: '8px', background: '#fff', padding: '8px', borderRadius: '12px', border: '1px solid #e1ebe2', marginBottom: '24px' }}>
          {[
            { id: 'dashboard', label: 'Dashboard & Stats', icon: Activity },
            { id: 'posts', label: 'Post Management', icon: FileText },
            { id: 'videos', label: 'YouTube Video CMS', icon: Video },
            { id: 'fertilizers', label: 'Fertilizers & Products', icon: Package },
            { id: 'audit', label: 'Audit Logs', icon: Layers },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setFilterSearch('');
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isActive ? '#16a34a' : 'transparent',
                  color: isActive ? '#fff' : '#55695d',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ======================================================== */}
        {/* 1. DASHBOARD & STATS TAB */}
        {/* ======================================================== */}
        {activeTab === 'dashboard' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '14px', padding: '20px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#687e70' }}>REGISTERED FARMERS</span>
                <div style={{ fontSize: '30px', fontWeight: 800, color: '#14532d', margin: '4px 0' }}>{stats?.totalRegisteredUsers || 0}</div>
                <span style={{ fontSize: '11px', color: '#889c8f' }}>Active user records</span>
              </div>

              <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '14px', padding: '20px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#16a34a' }}>PUBLISHED POSTS</span>
                <div style={{ fontSize: '30px', fontWeight: 800, color: '#16a34a', margin: '4px 0' }}>{stats?.publishedPosts || 0}</div>
                <span style={{ fontSize: '11px', color: '#889c8f' }}>out of {stats?.totalPosts || 0} total</span>
              </div>

              <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '14px', padding: '20px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#e74c3c' }}>YOUTUBE VIDEOS</span>
                <div style={{ fontSize: '30px', fontWeight: 800, color: '#e74c3c', margin: '4px 0' }}>{stats?.publishedVideos || 0}</div>
                <span style={{ fontSize: '11px', color: '#889c8f' }}>Integrated masterclasses</span>
              </div>

              <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '14px', padding: '20px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#2980b9' }}>AGRICULTURAL PRODUCTS</span>
                <div style={{ fontSize: '30px', fontWeight: 800, color: '#2980b9', margin: '4px 0' }}>{stats?.publishedFertilizers || 0}</div>
                <span style={{ fontSize: '11px', color: '#889c8f' }}>Active disease treatments</span>
              </div>
            </div>

            {/* Recent Activity & Content Streams */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '16px', padding: '22px' }}>
                <h3 style={{ margin: '0 0 14px', fontSize: '16px', color: '#14532d' }}>Recent Content Updates</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {stats?.recentContentUpdates?.map((upd, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8faf8', borderRadius: '8px', border: '1px solid #eef3ef', fontSize: '12px' }}>
                      <div>
                        <span style={{ fontWeight: 800, color: '#16a34a', marginRight: '6px' }}>[{upd.type}]</span>
                        <strong style={{ color: '#14532d' }}>{upd.title?.slice(0, 42)}…</strong>
                      </div>
                      <span style={{ fontSize: '10px', color: '#7a8e81' }}>{new Date(upd.updatedAt).toLocaleDateString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '16px', padding: '22px' }}>
                <h3 style={{ margin: '0 0 14px', fontSize: '16px', color: '#14532d' }}>Recent Administrative Logs</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {stats?.recentAuditLogs?.map((log) => (
                    <div key={log.id} style={{ padding: '10px 12px', background: '#f8faf8', borderRadius: '8px', border: '1px solid #eef3ef', fontSize: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <strong style={{ color: '#2c3e50' }}>{log.action}</strong>
                        <span style={{ fontSize: '10px', color: '#889c8f' }}>{new Date(log.timestamp).toLocaleTimeString('en-IN')}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '11px', color: '#687e70' }}>{log.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 2. POST MANAGEMENT TAB */}
        {/* ======================================================== */}
        {activeTab === 'posts' && (
          <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', color: '#14532d' }}>All Knowledge Posts ({posts.length})</h3>
              <button
                onClick={() => {
                  setEditingPost(null);
                  setPostForm({ title: '', description: '', category: 'Crop Cultivation', status: 'published' });
                  setIsPostModalOpen(true);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
              >
                <Plus size={16} /> Create New Post
              </button>
            </div>

            {/* Posts Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e6ede7', color: '#55695d' }}>
                    <th style={{ padding: '10px' }}>TITLE</th>
                    <th style={{ padding: '10px' }}>CATEGORY</th>
                    <th style={{ padding: '10px' }}>STATUS</th>
                    <th style={{ padding: '10px' }}>DATE</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f0f4f1' }}>
                      <td style={{ padding: '12px 10px', fontWeight: 700, color: '#14532d' }}>{p.title}</td>
                      <td style={{ padding: '12px 10px', color: '#55695d' }}>{p.category}</td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '999px', background: p.status === 'published' ? '#eff9f0' : '#fef9e7', color: p.status === 'published' ? '#27ae60' : '#b7791f', border: `1px solid ${p.status === 'published' ? '#c8ebcf' : '#fce69a'}` }}>
                          {p.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 10px', color: '#889c8f' }}>{p.publicationDate || p.createdAt?.slice(0, 10)}</td>
                      <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleTogglePostPublish(p)}
                            title={p.status === 'published' ? 'Unpublish to Draft' : 'Publish'}
                            style={{ padding: '6px', background: '#f5f8f5', border: '1px solid #dbe6dd', borderRadius: '6px', cursor: 'pointer', color: '#33443a' }}
                          >
                            {p.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                          <button
                            onClick={() => {
                              setEditingPost(p);
                              setPostForm({ title: p.title, description: p.description, category: p.category || 'Crop Cultivation', status: p.status });
                              setIsPostModalOpen(true);
                            }}
                            title="Edit Post"
                            style={{ padding: '6px', background: '#f5f8f5', border: '1px solid #dbe6dd', borderRadius: '6px', cursor: 'pointer', color: '#16a34a' }}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeletePost(p.id)}
                            title="Delete Post"
                            style={{ padding: '6px', background: '#fdf2f2', border: '1px solid #f8c6c6', borderRadius: '6px', cursor: 'pointer', color: '#c0392b' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 3. YOUTUBE VIDEO CMS TAB */}
        {/* ======================================================== */}
        {activeTab === 'videos' && (
          <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#14532d' }}>YouTube Masterclasses ({videos.length})</h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#687e70' }}>Published videos feed directly into AI Disease Scanner recommendations.</p>
              </div>
              <button
                onClick={() => {
                  setEditingVideo(null);
                  setVideoForm({ title: '', youtubeUrl: '', category: 'Disease', crop: 'General', disease: 'General', status: 'published' });
                  setIsVideoModalOpen(true);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
              >
                <Plus size={16} /> Add YouTube Video
              </button>
            </div>

            {/* Videos Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e6ede7', color: '#55695d' }}>
                    <th style={{ padding: '10px' }}>THUMBNAIL</th>
                    <th style={{ padding: '10px' }}>TITLE & YOUTUBE ID</th>
                    <th style={{ padding: '10px' }}>CATEGORY</th>
                    <th style={{ padding: '10px' }}>CROP / DISEASE</th>
                    <th style={{ padding: '10px' }}>STATUS</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {videos.map(v => (
                    <tr key={v.id} style={{ borderBottom: '1px solid #f0f4f1' }}>
                      <td style={{ padding: '12px 10px', width: '90px' }}>
                        <img
                          src={v.thumbnail || `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`}
                          alt={v.title}
                          style={{ width: '80px', height: '48px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <strong style={{ color: '#14532d', display: 'block' }}>{v.title}</strong>
                        <span style={{ fontSize: '11px', color: '#889c8f' }}>ID: {v.videoId}</span>
                      </td>
                      <td style={{ padding: '12px 10px', color: '#55695d' }}>{v.category}</td>
                      <td style={{ padding: '12px 10px', color: '#55695d' }}>{v.crop || 'All'} / {v.disease || 'All'}</td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '999px', background: v.status === 'published' ? '#eff9f0' : '#fef9e7', color: v.status === 'published' ? '#27ae60' : '#b7791f', border: `1px solid ${v.status === 'published' ? '#c8ebcf' : '#fce69a'}` }}>
                          {v.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleToggleVideoPublish(v)}
                            title={v.status === 'published' ? 'Unpublish' : 'Publish'}
                            style={{ padding: '6px', background: '#f5f8f5', border: '1px solid #dbe6dd', borderRadius: '6px', cursor: 'pointer' }}
                          >
                            {v.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                          <button
                            onClick={() => {
                              setEditingVideo(v);
                              setVideoForm({ title: v.title, youtubeUrl: v.youtubeUrl || `https://www.youtube.com/watch?v=${v.videoId}`, category: v.category, crop: v.crop || 'General', disease: v.disease || 'General', status: v.status });
                              setIsVideoModalOpen(true);
                            }}
                            title="Edit"
                            style={{ padding: '6px', background: '#f5f8f5', border: '1px solid #dbe6dd', borderRadius: '6px', cursor: 'pointer', color: '#16a34a' }}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteVideo(v.id)}
                            title="Delete"
                            style={{ padding: '6px', background: '#fdf2f2', border: '1px solid #f8c6c6', borderRadius: '6px', cursor: 'pointer', color: '#c0392b' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 4. FERTILIZER & PRODUCT MANAGEMENT TAB */}
        {/* ======================================================== */}
        {activeTab === 'fertilizers' && (
          <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#14532d' }}>Agricultural Products & Fertilizers ({fertilizers.length})</h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#687e70' }}>Published treatments appear under AI Disease Scanner recommendations.</p>
              </div>
              <button
                onClick={() => {
                  setEditingFert(null);
                  setFertForm({
                    name: '',
                    brand: 'Syngenta / AgriChem',
                    category: 'Crop Protection',
                    applicableCrop: 'All Crops',
                    applicableDisease: 'Fungal Blight & Wilt',
                    usageInstructions: 'Mix 2g per liter of clean water.',
                    safetyInstructions: 'Use protective equipment.',
                    price: 450,
                    productUrl: '',
                    status: 'published'
                  });
                  setIsFertModalOpen(true);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
              >
                <Plus size={16} /> Add Product / Formulation
              </button>
            </div>

            {/* Products Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e6ede7', color: '#55695d' }}>
                    <th style={{ padding: '10px' }}>PRODUCT & BRAND</th>
                    <th style={{ padding: '10px' }}>CATEGORY</th>
                    <th style={{ padding: '10px' }}>TARGET CROP & DISEASE</th>
                    <th style={{ padding: '10px' }}>PRICE</th>
                    <th style={{ padding: '10px' }}>STATUS</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {fertilizers.map(f => (
                    <tr key={f.id} style={{ borderBottom: '1px solid #f0f4f1' }}>
                      <td style={{ padding: '12px 10px' }}>
                        <strong style={{ color: '#14532d', display: 'block' }}>{f.name}</strong>
                        <span style={{ fontSize: '11px', color: '#889c8f' }}>{f.brand}</span>
                      </td>
                      <td style={{ padding: '12px 10px', color: '#55695d' }}>{f.category}</td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ display: 'block', color: '#2c3e50' }}>{f.applicableCrop}</span>
                        <span style={{ fontSize: '11px', color: '#7a8e81' }}>{f.applicableDisease}</span>
                      </td>
                      <td style={{ padding: '12px 10px', fontWeight: 800, color: '#16a34a' }}>₹{f.price}</td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '999px', background: f.status === 'published' ? '#eff9f0' : '#fef9e7', color: f.status === 'published' ? '#27ae60' : '#b7791f', border: `1px solid ${f.status === 'published' ? '#c8ebcf' : '#fce69a'}` }}>
                          {f.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleToggleFertPublish(f)}
                            title={f.status === 'published' ? 'Unpublish' : 'Publish'}
                            style={{ padding: '6px', background: '#f5f8f5', border: '1px solid #dbe6dd', borderRadius: '6px', cursor: 'pointer' }}
                          >
                            {f.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                          <button
                            onClick={() => {
                              setEditingFert(f);
                              setFertForm({
                                name: f.name,
                                brand: f.brand,
                                category: f.category,
                                applicableCrop: f.applicableCrop,
                                applicableDisease: f.applicableDisease,
                                usageInstructions: f.usageInstructions,
                                safetyInstructions: f.safetyInstructions,
                                price: f.price,
                                productUrl: f.productUrl || '',
                                status: f.status
                              });
                              setIsFertModalOpen(true);
                            }}
                            title="Edit"
                            style={{ padding: '6px', background: '#f5f8f5', border: '1px solid #dbe6dd', borderRadius: '6px', cursor: 'pointer', color: '#16a34a' }}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteFert(f.id)}
                            title="Delete"
                            style={{ padding: '6px', background: '#fdf2f2', border: '1px solid #f8c6c6', borderRadius: '6px', cursor: 'pointer', color: '#c0392b' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 5. AUDIT LOGS TAB */}
        {/* ======================================================== */}
        {activeTab === 'audit' && (
          <div style={{ background: '#fff', border: '1px solid #e1ebe2', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '18px', color: '#14532d' }}>System & Admin Audit Logs</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {auditLogs.map(log => (
                <div key={log.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', padding: '12px 16px', background: '#fcfdfc', border: '1px solid #edf3ef', borderRadius: '10px', fontSize: '13px', gap: '8px' }}>
                  <div>
                    <span style={{ fontWeight: 800, color: '#16a34a', marginRight: '8px' }}>{log.action}</span>
                    <span style={{ color: '#2c3e50' }}>{log.details}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#889c8f' }}>
                    {log.adminEmail} • {new Date(log.timestamp).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MODAL: POST CREATE / EDIT */}
        {/* ======================================================== */}
        {isPostModalOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 1000, padding: '20px' }}>
            <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', maxWidth: '540px', width: '100%', position: 'relative' }}>
              <button onClick={() => setIsPostModalOpen(false)} style={{ position: 'absolute', right: '16px', top: '16px', background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
              <h3 style={{ margin: '0 0 16px', fontSize: '18px', color: '#14532d' }}>{editingPost ? 'Edit Post' : 'Create New Knowledge Post'}</h3>

              <form onSubmit={handleSavePost} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Title</label>
                  <input
                    type="text"
                    required
                    value={postForm.title}
                    onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Category</label>
                  <select
                    value={postForm.category}
                    onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  >
                    <option value="Crop Cultivation">Crop Cultivation</option>
                    <option value="Government Schemes">Government Schemes</option>
                    <option value="Organic Farming">Organic Farming</option>
                    <option value="Irrigation & Tech">Irrigation & Tech</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Content / Description</label>
                  <textarea
                    rows={4}
                    required
                    value={postForm.description}
                    onChange={(e) => setPostForm({ ...postForm, description: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Status</label>
                  <select
                    value={postForm.status}
                    onChange={(e) => setPostForm({ ...postForm, status: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <button type="submit" style={{ padding: '12px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                  {editingPost ? 'Save Changes' : 'Create & Publish'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MODAL: VIDEO CREATE / EDIT */}
        {/* ======================================================== */}
        {isVideoModalOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 1000, padding: '20px' }}>
            <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', maxWidth: '540px', width: '100%', position: 'relative' }}>
              <button onClick={() => setIsVideoModalOpen(false)} style={{ position: 'absolute', right: '16px', top: '16px', background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
              <h3 style={{ margin: '0 0 16px', fontSize: '18px', color: '#14532d' }}>{editingVideo ? 'Edit Video' : 'Add YouTube Video Masterclass'}</h3>

              <form onSubmit={handleSaveVideo} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>YouTube Video URL</label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={videoForm.youtubeUrl}
                    onChange={(e) => setVideoForm({ ...videoForm, youtubeUrl: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Video Title</label>
                  <input
                    type="text"
                    required
                    value={videoForm.title}
                    onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Target Crop</label>
                    <input
                      type="text"
                      placeholder="e.g. Tomato, Rice, Maize"
                      value={videoForm.crop}
                      onChange={(e) => setVideoForm({ ...videoForm, crop: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Target Disease / Pest</label>
                    <input
                      type="text"
                      placeholder="e.g. Early Blight, Stem Borer"
                      value={videoForm.disease}
                      onChange={(e) => setVideoForm({ ...videoForm, disease: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Category</label>
                  <select
                    value={videoForm.category}
                    onChange={(e) => setVideoForm({ ...videoForm, category: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  >
                    <option value="Disease">Disease</option>
                    <option value="Pesticides">Pesticides</option>
                    <option value="Organic">Organic</option>
                    <option value="Equipment">Equipment</option>
                  </select>
                </div>

                <button type="submit" style={{ padding: '12px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                  {editingVideo ? 'Update Video' : 'Add Video to Platform'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MODAL: FERTILIZER CREATE / EDIT */}
        {/* ======================================================== */}
        {isFertModalOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 1000, padding: '20px' }}>
            <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', maxWidth: '540px', width: '100%', position: 'relative' }}>
              <button onClick={() => setIsFertModalOpen(false)} style={{ position: 'absolute', right: '16px', top: '16px', background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
              <h3 style={{ margin: '0 0 16px', fontSize: '18px', color: '#14532d' }}>{editingFert ? 'Edit Product' : 'Add Fertilizer / Agri Product'}</h3>

              <form onSubmit={handleSaveFertilizer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Product Name</label>
                    <input
                      type="text"
                      required
                      value={fertForm.name}
                      onChange={(e) => setFertForm({ ...fertForm, name: e.target.value })}
                      style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={fertForm.price}
                      onChange={(e) => setFertForm({ ...fertForm, price: e.target.value })}
                      style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Brand / Manufacturer</label>
                    <input
                      type="text"
                      value={fertForm.brand}
                      onChange={(e) => setFertForm({ ...fertForm, brand: e.target.value })}
                      style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Category</label>
                    <select
                      value={fertForm.category}
                      onChange={(e) => setFertForm({ ...fertForm, category: e.target.value })}
                      style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                    >
                      <option value="Crop Protection">Crop Protection</option>
                      <option value="Pest Management">Pest Management</option>
                      <option value="Organic & Bio-Control">Organic & Bio-Control</option>
                      <option value="Fertilizers & Nutrients">Fertilizers & Nutrients</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Applicable Crops</label>
                    <input
                      type="text"
                      placeholder="e.g. Tomato, Cotton, Rice"
                      value={fertForm.applicableCrop}
                      onChange={(e) => setFertForm({ ...fertForm, applicableCrop: e.target.value })}
                      style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Applicable Disease / Target</label>
                    <input
                      type="text"
                      placeholder="e.g. Blight, Leaf Spot, Wilt"
                      value={fertForm.applicableDisease}
                      onChange={(e) => setFertForm({ ...fertForm, applicableDisease: e.target.value })}
                      style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Usage Instructions</label>
                  <input
                    type="text"
                    value={fertForm.usageInstructions}
                    onChange={(e) => setFertForm({ ...fertForm, usageInstructions: e.target.value })}
                    style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Safety Instructions</label>
                  <input
                    type="text"
                    value={fertForm.safetyInstructions}
                    onChange={(e) => setFertForm({ ...fertForm, safetyInstructions: e.target.value })}
                    style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #d3e2d6' }}
                  />
                </div>

                <button type="submit" style={{ padding: '12px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                  {editingFert ? 'Save Product' : 'Add Product to Catalog'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

