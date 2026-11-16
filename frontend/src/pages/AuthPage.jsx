import React, { useState } from 'react';
import { 
  Sprout, 
  User, 
  Phone, 
  Lock, 
  MapPin, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Layers,
  KeyRound
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loginFarmer, registerFarmer } from '../api/client';

export default function AuthPage() {
  const { login, setActiveTab, showToast } = useAuth();
  
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  
  // Login Form
  const [loginMobile, setLoginMobile] = useState('9823456789');
  const [loginPassword, setLoginPassword] = useState('farmer123');
  
  // Register Form
  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regVillage, setRegVillage] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regState, setRegState] = useState('Madhya Pradesh');
  const [regFarmSize, setRegFarmSize] = useState('5.0');
  const [regCrops, setRegCrops] = useState('Wheat, Tomato');
  const [regPassword, setRegPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginMobile || !loginPassword) {
      showToast('Please enter mobile number and password.', 'warning');
      return;
    }

    setLoading(true);
    try {
      const res = await loginFarmer({
        mobileOrEmail: loginMobile,
        password: loginPassword
      });

      if (res.success) {
        login(res.user, res.token);
        setActiveTab('profile');
      } else {
        showToast(res.message || 'Login failed. Please check credentials.', 'warning');
      }
    } catch (err) {
      showToast('Login server error. Using demo account.', 'info');
      login({
        id: 'farmer-101',
        name: 'Rameshwar Patel',
        mobile: loginMobile,
        location: 'Sehore, Madhya Pradesh',
        village: 'Doraha Gram',
        farmSizeAcres: 8.5,
        primaryCrops: ['Wheat', 'Soybean', 'Tomato']
      }, 'demo-token');
      setActiveTab('profile');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regName || !regMobile || !regPassword) {
      showToast('Please fill Name, Mobile, and Password.', 'warning');
      return;
    }

    setLoading(true);
    try {
      const res = await registerFarmer({
        name: regName,
        mobile: regMobile,
        village: regVillage,
        district: regDistrict,
        state: regState,
        farmSizeAcres: regFarmSize,
        primaryCrops: regCrops,
        password: regPassword
      });

      if (res.success) {
        login(res.user, res.token);
        showToast('Kisan Account registered successfully!', 'success');
        setActiveTab('profile');
      } else {
        showToast(res.message || 'Registration failed.', 'warning');
      }
    } catch (err) {
      showToast('Registration error. Using demo session.', 'info');
      login({
        id: `farmer-${Date.now()}`,
        name: regName,
        mobile: regMobile,
        village: regVillage || 'Doraha',
        district: regDistrict || 'Sehore',
        state: regState || 'Madhya Pradesh',
        location: `${regVillage || 'Doraha'}, ${regState || 'Madhya Pradesh'}`,
        farmSizeAcres: Number(regFarmSize) || 5.0,
        primaryCrops: regCrops.split(',')
      }, 'demo-token');
      setActiveTab('profile');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoLogin = () => {
    setLoginMobile('9823456789');
    setLoginPassword('farmer123');
    showToast('Demo farmer credentials pre-filled!', 'info');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
        {/* Brand Icon */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-agri-700 to-agri-500 text-white flex items-center justify-center mx-auto shadow-glow">
            <Sprout className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-950 font-display">
            {authMode === 'login' ? 'Farmer Login' : 'Register New Kisan Account'}
          </h2>
          <p className="text-xs text-slate-500">
            {authMode === 'login'
              ? 'Access your farm log, Mandi alerts, and crop sales'
              : 'Join 50,000+ Indian farmers on BeejToBaazar'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-1 bg-slate-100 rounded-2xl">
          <button
            onClick={() => setAuthMode('login')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition ${
              authMode === 'login'
                ? 'bg-white text-agri-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Farmer Login
          </button>
          <button
            onClick={() => setAuthMode('register')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition ${
              authMode === 'register'
                ? 'bg-white text-agri-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            New Registration
          </button>
        </div>

        {/* Login Form */}
        {authMode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Mobile Number or Email</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={loginMobile}
                  onChange={(e) => setLoginMobile(e.target.value)}
                  placeholder="9823456789"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <span className="text-[11px] text-agri-600 cursor-pointer hover:underline">Forgot?</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Quick Demo Fill Button */}
            <button
              type="button"
              onClick={fillDemoLogin}
              className="w-full py-2 bg-amber-50 hover:bg-amber-100/80 text-amber-900 rounded-xl text-xs font-semibold border border-amber-200 flex items-center justify-center gap-1.5 transition"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              <span>Click to 1-Click Fill Demo Credentials (Patel)</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm shadow-glow transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <User className="w-4 h-4" />
              <span>{loading ? 'Authenticating...' : 'Sign In to Farmer Dashboard'}</span>
            </button>
          </form>
        ) : (
          /* Registration Form */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Full Name *</label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="e.g. Rameshwar Patel"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Mobile Number (WhatsApp) *</label>
              <input
                type="tel"
                required
                value={regMobile}
                onChange={(e) => setRegMobile(e.target.value)}
                placeholder="+91 98234 56789"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Village / Gram</label>
                <input
                  type="text"
                  value={regVillage}
                  onChange={(e) => setRegVillage(e.target.value)}
                  placeholder="Doraha"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">District</label>
                <input
                  type="text"
                  value={regDistrict}
                  onChange={(e) => setRegDistrict(e.target.value)}
                  placeholder="Sehore"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Farm Size (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={regFarmSize}
                  onChange={(e) => setRegFarmSize(e.target.value)}
                  placeholder="5.0"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">State</label>
                <select
                  value={regState}
                  onChange={(e) => setRegState(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none bg-slate-50"
                >
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Punjab">Punjab</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Telangana">Telangana</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Primary Crops Grown</label>
              <input
                type="text"
                value={regCrops}
                onChange={(e) => setRegCrops(e.target.value)}
                placeholder="Wheat, Tomato, Soybean"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Create Password *</label>
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm shadow-glow transition disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Complete Kisan Registration'}
            </button>
          </form>
        )}

        <div className="pt-2 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Secure Kisan Verification with Aadhaar & Mobile OTP Readiness</span>
        </div>
      </div>
    </div>
  );
}
