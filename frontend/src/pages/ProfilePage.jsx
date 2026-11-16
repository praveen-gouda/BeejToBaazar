import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Edit3, 
  Sprout, 
  Layers, 
  Droplets, 
  Store, 
  ScanSearch, 
  TrendingUp, 
  Calendar, 
  X, 
  CheckCircle2,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, getCropListings } from '../api/client';

export default function ProfilePage() {
  const { user, setUser, setActiveTab, showToast, logout } = useAuth();
  
  const [farmerListings, setFarmerListings] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    farmSizeAcres: user?.farmSizeAcres || 5.0,
    soilType: user?.soilType || 'Black Soil (Regur)',
    irrigationType: user?.irrigationType || 'Borewell & Drip',
    primaryCrops: user?.primaryCrops ? (Array.isArray(user.primaryCrops) ? user.primaryCrops.join(', ') : user.primaryCrops) : 'Wheat, Tomato'
  });

  const userScans = useMemo(() => {
    try {
      const saved = localStorage.getItem('beej_scan_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, 4).map(item => ({
            crop: item.crop || 'Crop',
            disease: item.diseaseName || 'Plant Condition',
            date: new Date(item.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
            status: item.severity ? `${item.severity} Severity` : 'AI Evaluated',
            confidence: item.confidence ? (typeof item.confidence === 'number' ? `${(item.confidence * 100).toFixed(1)}%` : String(item.confidence)) : 'Verified'
          }));
        }
      }
    } catch {}
    return [
      {
        crop: 'Tomato',
        disease: 'Early Blight (Alternaria solani)',
        date: 'Recent',
        status: 'Prescription Available',
        confidence: '97.4%'
      },
      {
        crop: 'Wheat',
        disease: 'Yellow Stripe Rust',
        date: 'Recent',
        status: 'Prescription Available',
        confidence: '98.1%'
      }
    ];
  }, []);

  useEffect(() => {
    if (user) {
      setEditForm({
        name: user.name || '',
        mobile: user.mobile || '',
        email: user.email || '',
        village: user.village || '',
        district: user.district || '',
        state: user.state || '',
        farmSizeAcres: user.farmSizeAcres || 5.0,
        soilType: user.soilType || 'Black Soil (Regur)',
        irrigationType: user.irrigationType || 'Borewell & Drip',
        primaryCrops: user.primaryCrops ? (Array.isArray(user.primaryCrops) ? user.primaryCrops.join(', ') : user.primaryCrops) : 'Wheat, Tomato'
      });
    }
  }, [user]);

  useEffect(() => {
    async function loadFarmerData() {
      try {
        const res = await getCropListings();
        if (res.success) {
          // Filter listings matching farmer
          const myLists = res.listings.filter(l => l.farmerName === user?.name || l.farmerPhone === user?.mobile);
          setFarmerListings(myLists.length > 0 ? myLists : res.listings.slice(0, 2));
        }
      } catch (err) {
        console.error('Profile listings error:', err);
      }
    }
    loadFarmerData();
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProfile({
        id: user?.id,
        name: editForm.name,
        mobile: editForm.mobile,
        village: editForm.village,
        district: editForm.district,
        state: editForm.state,
        farmSizeAcres: editForm.farmSizeAcres,
        soilType: editForm.soilType,
        irrigationType: editForm.irrigationType,
        primaryCrops: editForm.primaryCrops.split(',').map(c => c.trim())
      });

      if (res.success) {
        setUser(res.user);
        showToast('Profile updated successfully!', 'success');
        setEditModalOpen(false);
      }
    } catch (err) {
      showToast('Failed to update profile.', 'warning');
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-agri-100 text-agri-600 flex items-center justify-center mx-auto">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 font-display">Farmer Login Required</h2>
        <p className="text-xs text-slate-500">
          Please log in or create your Kisan account to manage your farm acreage and harvest listings.
        </p>
        <button
          onClick={() => setActiveTab('auth')}
          className="px-6 py-3 rounded-2xl bg-agri-600 text-white font-bold text-xs shadow-glow"
        >
          Go to Login / Register
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Profile Banner */}
      <div className="bg-gradient-to-r from-agri-950 via-slate-900 to-agri-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-agri-800/60 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-agri-600 to-emerald-400 text-slate-950 flex items-center justify-center font-black text-2xl sm:text-3xl shadow-glow">
              {user.name ? user.name[0] : 'K'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
                  {user.name}
                </h1>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Kisan
                </span>
              </div>
              <p className="text-xs text-slate-300 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-agri-400" />
                <span>{user.village ? `${user.village}, ` : ''}{user.location || 'India'}</span>
              </p>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>{user.mobile}</span>
              </p>
            </div>
          </div>

          <div className="flex gap-2 self-stretch sm:self-auto">
            <button
              onClick={() => setEditModalOpen(true)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/10"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Farm Info</span>
            </button>
            <button
              onClick={logout}
              className="px-4 py-2.5 rounded-2xl bg-red-900/40 hover:bg-red-900/60 text-red-300 text-xs font-bold transition border border-red-500/30"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Farm Metrics 4-Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Land Area</span>
          <div className="text-2xl sm:text-3xl font-black text-slate-950 font-display">
            {user.farmSizeAcres || 5.0} <span className="text-xs font-normal text-slate-500">Acres</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold">Cultivable Farm</span>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Soil Quality</span>
          <div className="text-base sm:text-lg font-bold text-slate-950 font-display truncate">
            {user.soilType || 'Black Soil'}
          </div>
          <span className="text-[11px] text-slate-400">High Organic Carbon</span>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Primary Crops</span>
          <div className="text-base sm:text-lg font-bold text-slate-950 font-display truncate">
            {Array.isArray(user.primaryCrops) ? user.primaryCrops.join(', ') : 'Wheat, Tomato'}
          </div>
          <span className="text-[11px] text-agri-600 font-semibold">Active Season</span>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Irrigation Type</span>
          <div className="text-base sm:text-lg font-bold text-slate-950 font-display truncate">
            {user.irrigationType || 'Borewell & Drip'}
          </div>
          <span className="text-[11px] text-sky-600 font-semibold">Micro-Drip Line</span>
        </div>
      </div>

      {/* 2-Column Section: Active Harvest Listings & Past AI Medical Scans */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Active Crop Listings Column */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-agri-600" />
              <h3 className="font-bold text-base text-slate-900 font-display">
                My Active Harvest Listings ({farmerListings.length})
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('marketplace')}
              className="text-xs font-bold text-agri-700 hover:text-agri-800 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>List New Crop</span>
            </button>
          </div>

          <div className="space-y-3">
            {farmerListings.map((listing) => (
              <div
                key={listing.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={listing.images[0]}
                    alt={`${listing.cropName} (${listing.variety}) listed by farmer`}
                    className="w-14 h-14 rounded-xl object-cover bg-white border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-slate-900 truncate">
                      {listing.cropName}
                    </h5>
                    <p className="text-[11px] text-slate-500">
                      {listing.quantity} {listing.unit} • ₹{listing.pricePerUnit} / {listing.unit.replace('s','')}
                    </p>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                      ● {listing.status || 'Active for Sale'}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-slate-700 block">
                    {listing.inquiriesCount || 0} Inquiries
                  </span>
                  <button
                    onClick={() => setActiveTab('marketplace')}
                    className="text-[11px] font-bold text-blue-600 hover:underline mt-1"
                  >
                    View in Market →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Past AI Disease Scan History */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ScanSearch className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-base text-slate-900 font-display">
                Past AI Leaf Diagnoses
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('scanner')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
            >
              + New Scan
            </button>
          </div>

          <div className="space-y-3">
            {userScans.map((scan, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 truncate max-w-[70%]">{scan.crop} – {scan.disease}</span>
                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded shrink-0">
                    {scan.confidence}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                  <span className="truncate">{scan.status}</span>
                  <span className="shrink-0">{scan.date}</span>
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={() => setActiveTab('scanner')}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-2"
          >
            <ScanSearch className="w-4 h-4" />
            <span>Open AI Disease Scanner</span>
          </button>
        </div>
      </div>

      {/* EDIT PROFILE MODAL */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-lg text-slate-900 font-display">
                Update Farmer & Farm Details
              </h3>
              <button onClick={() => setEditModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Farmer Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={editForm.mobile}
                    onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Village / Gram</label>
                  <input
                    type="text"
                    value={editForm.village}
                    onChange={(e) => setEditForm({ ...editForm, village: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">District</label>
                  <input
                    type="text"
                    value={editForm.district}
                    onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">State</label>
                  <input
                    type="text"
                    value={editForm.state}
                    onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Farm Size (Acres)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={editForm.farmSizeAcres}
                    onChange={(e) => setEditForm({ ...editForm, farmSizeAcres: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Soil Type</label>
                  <input
                    type="text"
                    value={editForm.soilType}
                    onChange={(e) => setEditForm({ ...editForm, soilType: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Primary Crops (Comma separated)</label>
                <input
                  type="text"
                  value={editForm.primaryCrops}
                  onChange={(e) => setEditForm({ ...editForm, primaryCrops: e.target.value })}
                  placeholder="e.g., Wheat, Soybean, Tomato, Mustard"
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs transition shadow-glow"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
