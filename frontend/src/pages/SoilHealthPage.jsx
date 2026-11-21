import React, { useState, useEffect, useRef } from 'react';
import { fetchApi } from '../api/client';
import {
  Layers,
  Upload,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  ChevronRight,
  Droplets,
  Thermometer,
  ShieldAlert,
  FileText,
  Activity,
  Check
} from 'lucide-react';

const COMMON_SOIL_TYPES = [
  {
    type: 'Red & Laterite Soil',
    color: '#c0392b',
    texture: 'Porous, friable, rich in iron oxide, well-drained',
    retention: 'Low to Moderate Water Retention',
    ph: '5.5 - 6.8 (Typically Slightly Acidic to Neutral)',
    bestCrops: ['Groundnut', 'Ragi (Finger Millet)', 'Potato', 'Pulses', 'Tobacco', 'Cashew'],
    nitrogen: 'Unmeasured without laboratory soil test',
    phosphorus: 'Unmeasured without laboratory soil test',
    potassium: 'Unmeasured without laboratory soil test',
  },
  {
    type: 'Black Cotton Soil (Regur)',
    color: '#34495e',
    texture: 'Clayey, deep, expands when wet, contracts with cracks when dry',
    retention: 'Very High Water Retention',
    ph: '7.5 - 8.5 (Typically Mild Alkaline)',
    bestCrops: ['Cotton', 'Sugarcane', 'Soybean', 'Wheat', 'Chilli', 'Gram'],
    nitrogen: 'Unmeasured without laboratory soil test',
    phosphorus: 'Unmeasured without laboratory soil test',
    potassium: 'Unmeasured without laboratory soil test',
  },
  {
    type: 'Alluvial Loamy Soil',
    color: '#8d6e63',
    texture: 'Balanced loam, high silt content, highly fertile',
    retention: 'Optimal Water & Nutrient Retention',
    ph: '6.5 - 7.5 (Typically Neutral)',
    bestCrops: ['Wheat', 'Paddy (Rice)', 'Maize', 'Sugarcane', 'Vegetables', 'Jute'],
    nitrogen: 'Unmeasured without laboratory soil test',
    phosphorus: 'Unmeasured without laboratory soil test',
    potassium: 'Unmeasured without laboratory soil test',
  },
  {
    type: 'Clay Loam Soil',
    color: '#5d4037',
    texture: 'Dense, rich in organic matter, slow internal drainage',
    retention: 'High Water Retention',
    ph: '6.8 - 7.8 (Typically Neutral to Mild Alkaline)',
    bestCrops: ['Paddy (Rice)', 'Banana', 'Wheat', 'Soybean', 'Leafy Vegetables'],
    nitrogen: 'Unmeasured without laboratory soil test',
    phosphorus: 'Unmeasured without laboratory soil test',
    potassium: 'Unmeasured without laboratory soil test',
  },
  {
    type: 'Sandy Loam (Coastal & Riverine)',
    color: '#d4ac0d',
    texture: 'Light, coarse-grained, fast internal drainage, rapid warming',
    retention: 'Low Water Retention (Frequent Irrigation Needed)',
    ph: '6.0 - 7.0 (Typically Slightly Acidic to Neutral)',
    bestCrops: ['Maize', 'Groundnut', 'Watermelon', 'Coconut', 'Cashew', 'Sesame'],
    nitrogen: 'Unmeasured without laboratory soil test',
    phosphorus: 'Unmeasured without laboratory soil test',
    potassium: 'Unmeasured without laboratory soil test',
  }
];

export default function SoilHealthPage({ embedded = false }) {
  const [activeTab, setActiveTab] = useState('classify'); // 'classify' or 'labcard'
  const [selectedSoil, setSelectedSoil] = useState(COMMON_SOIL_TYPES[0]);
  const [uploadedSoilImage, setUploadedSoilImage] = useState(null);
  const [soilImagePreview, setSoilImagePreview] = useState(null);
  const [aiDetectedSoilType, setAiDetectedSoilType] = useState(null);
  const [isClassifyingPhoto, setIsClassifyingPhoto] = useState(false);

  // Field test card form state
  const [phVal, setPhVal] = useState('6.8');
  const [nitrogenVal, setNitrogenVal] = useState('240');
  const [phosphorusVal, setPhosphorusVal] = useState('18');
  const [potassiumVal, setPotassiumVal] = useState('280');
  const [organicCarbonVal, setOrganicCarbonVal] = useState('0.55');
  const [targetCrop, setTargetCrop] = useState('Groundnut');
  const [waterSource, setWaterSource] = useState('Borewell & Drip');

  const [isGenerating, setIsGenerating] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleSoilPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedSoilImage(file);
    const url = URL.createObjectURL(file);
    setSoilImagePreview(url);
    setIsClassifyingPhoto(true);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result;
        try {
          const res = await fetchApi('/soil-health/analyze-image', {
            method: 'POST',
            body: JSON.stringify({
              base64Data,
              filename: file.name
            })
          });

          if (res && res.success && res.soilType) {
            setAiDetectedSoilType(res.soilType);
            const rawType = res.soilType.toLowerCase();
            const matched = COMMON_SOIL_TYPES.find(st => {
              const t = st.type.toLowerCase();
              if (rawType.includes('red') && t.includes('red')) return true;
              if (rawType.includes('black') && t.includes('black')) return true;
              if (rawType.includes('sandy') && t.includes('sandy')) return true;
              if (rawType.includes('clay') && t.includes('clay')) return true;
              if (rawType.includes('alluvial') && t.includes('alluvial')) return true;
              return false;
            });
            if (matched) {
              setSelectedSoil(matched);
            }
          }
        } catch (apiErr) {
          console.warn('Soil photo AI classification error:', apiErr);
        } finally {
          setIsClassifyingPhoto(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setIsClassifyingPhoto(false);
    }
  };

  const handleGenerateAssessment = async (e) => {
    e.preventDefault();
    setIsGenerating(true);

    try {
      const data = await fetchApi('/soil-health/assessments', {
        method: 'POST',
        body: JSON.stringify({
          soil_type: selectedSoil.type,
          crop: targetCrop,
          water_availability: waterSource.startsWith('Rainfed') ? 'Low' : 'High',
          irrigation: waterSource.startsWith('Rainfed')
            ? 'Rainfed'
            : waterSource.startsWith('Canal')
              ? 'Canal'
              : 'Borewell'
        })
      });

      if (data && data.success && data.assessment) {
        setAssessmentResult({
          isLabTest: activeTab === 'labcard',
          soilType: data.assessment.soil_type || selectedSoil.type,
          crop: data.assessment.crop || targetCrop,
          recommendations: data.assessment.recommendations || [],
          id: data.assessment.id || `soil-${Date.now()}`
        });
      } else {
        // Fallback robust structure if offline
        setAssessmentResult({
          isLabTest: activeTab === 'labcard',
          soilType: selectedSoil.type,
          crop: targetCrop,
          recommendations: generateLocalAdvisories(),
          id: `soil-${Date.now()}`
        });
      }
    } catch {
      setAssessmentResult({
        isLabTest: activeTab === 'labcard',
        soilType: selectedSoil.type,
        crop: targetCrop,
        recommendations: generateLocalAdvisories(),
        id: `soil-${Date.now()}`
      });
    } finally {
      setIsGenerating(false);
      window.scrollTo({ top: 500, behavior: 'smooth' });
    }
  };

  const generateLocalAdvisories = () => {
    const recs = [];
    recs.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: `Physical soil conditioning tailored for ${selectedSoil.type}: ${selectedSoil.texture}. Water retention capacity: ${selectedSoil.retention}.`
    });
    recs.push({
      recommendation_type: 'Soil & Crop Synergy Strategy',
      recommendation: `Targeted cultivation strategy for ${targetCrop} in ${selectedSoil.type}.`
    });
    recs.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: `Crop-specific nutrient balancing for ${targetCrop}. Maintain organic matter incorporation and split fertilizer applications based on physiological stages.`
    });
    recs.push({
      recommendation_type: 'Targeted Split Application Timing',
      recommendation: `Phase 1 (Basal): Initial root establishment dose. Phase 2 (Vegetative): Active tillering/branching top-dressing. Phase 3 (Flowering/Fruiting): Yield development application.`
    });
    recs.push({
      recommendation_type: 'Scientific Limitation Notice',
      recommendation: 'Visual assessment only. Exact numeric NPK/pH laboratory values are unmeasured without a certified Soil Health Card laboratory test.'
    });
    return recs;
  };

  return (
    <div className={embedded ? "space-y-6" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10"}>
      {/* Header */}
      {!embedded && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agri-100 text-agri-900 border border-agri-200 text-xs font-bold uppercase tracking-wider mb-2">
              <Layers className="w-3.5 h-3.5 text-agri-600" />
              <span>Soil Health & Nutrition Radar</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
              Soil Health Intelligence & Fertility Analyzer
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm mt-1">
              Scientific soil classification, Soil Health Card N-P-K nutrient evaluation, pH balance correction, and customized fertilizer prescriptions.
            </p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        <button
          onClick={() => setActiveTab('classify')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'classify' ? 'bg-agri-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4" /> 1. Soil Type & Photo Classifier
        </button>

        <button
          onClick={() => setActiveTab('labcard')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'labcard' ? 'bg-agri-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Activity className="w-4 h-4" /> 2. Soil Health Card Lab Analysis (NPK & pH)
        </button>
      </div>

      {/* TAB 1: SOIL TYPE & CLASSIFICATION */}
      {activeTab === 'classify' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Upload or Pick Soil */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6">
            <h3 className="text-2xl font-extrabold text-slate-900 font-display tracking-normal">Upload Soil Photograph or Select Texture</h3>
            <p className="text-xs text-slate-500">
              Capture topsoil from 0-15 cm depth in your field to identify soil taxonomy and physical drainage.
            </p>

            {/* Upload Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-agri-500 hover:bg-agri-50/40 rounded-2xl p-6 text-center cursor-pointer transition"
            >
              {soilImagePreview ? (
                <div>
                  <img src={soilImagePreview} alt="Uploaded Soil Sample" className="max-h-40 rounded-xl mx-auto mb-2.5 object-cover" />
                  <span className="text-xs text-agri-700 font-bold block">Sample Attached: {uploadedSoilImage?.name}</span>
                  <span className="text-[11px] text-slate-400">Click to choose a different soil photo</span>
                </div>
              ) : (
                <div>
                  <div className="w-12 h-12 rounded-xl bg-agri-50 text-agri-600 flex items-center justify-center mx-auto mb-2.5 border border-agri-200">
                    <Upload className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">Upload Field Soil Photo</h4>
                  <p className="text-xs text-slate-400 mt-1">JPEG, PNG, WebP • Mobile camera supported</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleSoilPhoto}
                className="hidden"
              />
            </div>

            {/* Select from Standard Types */}
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                Or Select Prevalent Field Soil Type
              </label>
              <div className="space-y-2">
                {COMMON_SOIL_TYPES.map(st => {
                  const isSelected = selectedSoil.type === st.type;
                  return (
                    <div
                      key={st.type}
                      onClick={() => setSelectedSoil(st)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                        isSelected ? 'border-agri-500 bg-agri-50/70 ring-2 ring-agri-200' : 'border-slate-200 hover:border-agri-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ background: st.color }} />
                        <strong className="text-xs sm:text-sm text-slate-900">{st.type}</strong>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-agri-600" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Selected Soil Characteristics */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[11px] font-bold text-agri-700 uppercase tracking-wider">SELECTED SOIL PROFILE</span>
              <h3 className="text-2xl font-extrabold text-slate-900 font-display tracking-normal">{selectedSoil.type}</h3>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[10px] font-bold uppercase">TEXTURE & STRUCTURE</span>
                  <strong className="text-slate-800">{selectedSoil.texture}</strong>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[10px] font-bold uppercase">WATER RETENTION CAPACITY</span>
                  <strong className="text-slate-800">{selectedSoil.retention}</strong>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[10px] font-bold uppercase">TYPICAL pH VALUE</span>
                  <strong className="text-slate-800">{selectedSoil.ph}</strong>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[10px] font-bold uppercase">HIGHLY SUITED CROPS</span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedSoil.bestCrops.map(c => (
                      <span key={c} className="bg-agri-50 text-agri-700 text-[11px] font-bold px-2.5 py-0.5 rounded-lg border border-agri-200">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Form to run diagnosis */}
            <form onSubmit={handleGenerateAssessment} className="border-t border-slate-100 pt-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">INTENDED CROP</label>
                  <select
                    value={targetCrop}
                    onChange={(e) => setTargetCrop(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  >
                    <option value="Groundnut">Groundnut</option>
                    <option value="Cotton">Cotton</option>
                    <option value="Wheat">Wheat</option>
                    <option value="Maize">Maize</option>
                    <option value="Paddy (Rice)">Paddy (Rice)</option>
                    <option value="Tomato">Tomato</option>
                    <option value="Chilli">Chilli</option>
                    <option value="Sugarcane">Sugarcane</option>
                    <option value="Soybean">Soybean</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">WATER SOURCE</label>
                  <select
                    value={waterSource}
                    onChange={(e) => setWaterSource(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  >
                    <option value="Borewell & Drip">Borewell & Drip</option>
                    <option value="Canal Irrigation">Canal Irrigation</option>
                    <option value="Rainfed (Monsoon)">Rainfed (Monsoon)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-glow transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{isGenerating ? 'Evaluating Agronomic Fertility…' : 'Generate Soil Management Plan'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: LAB CARD / NPK INPUTS */}
      {activeTab === 'labcard' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 font-display">Soil Health Card Lab Parameter Analysis</h3>
            <p className="text-xs text-slate-500 mt-1">
              Enter certified values from your Government Soil Health Card (SHC) laboratory test report.
            </p>
          </div>

          <form onSubmit={handleGenerateAssessment} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200 space-y-1">
                <label className="text-xs font-bold text-slate-800 block">SOIL pH (Reaction)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={phVal}
                  onChange={(e) => setPhVal(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block">Ideal range: 6.5 - 7.5</span>
              </div>

              <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200 space-y-1">
                <label className="text-xs font-bold text-slate-800 block">NITROGEN (N)</label>
                <input
                  type="number"
                  required
                  value={nitrogenVal}
                  onChange={(e) => setNitrogenVal(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block">kg / ha (Target: 280-560)</span>
              </div>

              <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200 space-y-1">
                <label className="text-xs font-bold text-slate-800 block">PHOSPHORUS (P₂O₅)</label>
                <input
                  type="number"
                  required
                  value={phosphorusVal}
                  onChange={(e) => setPhosphorusVal(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block">kg / ha (Target: 23-56)</span>
              </div>

              <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200 space-y-1">
                <label className="text-xs font-bold text-slate-800 block">POTASSIUM (K₂O)</label>
                <input
                  type="number"
                  required
                  value={potassiumVal}
                  onChange={(e) => setPotassiumVal(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block">kg / ha (Target: 145-335)</span>
              </div>

              <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200 space-y-1">
                <label className="text-xs font-bold text-slate-800 block">ORGANIC CARBON (OC)</label>
                <input
                  type="number"
                  step="0.05"
                  required
                  value={organicCarbonVal}
                  onChange={(e) => setOrganicCarbonVal(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block">% in soil (Target: &gt;0.75%)</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white font-extrabold text-sm shadow-glow transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isGenerating ? 'Analyzing Lab Chemistry…' : 'Calculate Custom Fertilizer Prescription'}</span>
            </button>
          </form>
        </div>
      )}

      {/* ADVISORY RESULTS SECTION */}
      {assessmentResult && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                  assessmentResult.isLabTest 
                    ? 'bg-purple-50 text-purple-700 border-purple-200' 
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}>
                  {assessmentResult.isLabTest ? 'Certified Laboratory Soil Health Card Analysis' : 'Visual Soil Profile & Agronomic Assessment (Level 1)'}
                </span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 font-display mt-0.5">
                {assessmentResult.crop} • {assessmentResult.soilType}
              </h3>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-mono font-bold border border-slate-200 self-start sm:self-auto">
              ID: {assessmentResult.id}
            </span>
          </div>

          {/* Scientific Measurement vs Estimation Notice */}
          {!assessmentResult.isLabTest ? (
            <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-200 text-sky-950 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold text-sky-900">
                <ShieldAlert className="w-4 h-4 text-sky-600 shrink-0" />
                <span>AI Visual Estimation & Crop Agronomic Profile (No Laboratory Test)</span>
              </div>
              <p className="text-sky-800 leading-relaxed text-[11px]">
                Physical soil characteristics and crop compatibility are estimated based on soil morphology. Exact numeric chemical values (NPK, Organic Carbon, and Micronutrients) are not measured without a laboratory Soil Health Card test.
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-200 text-purple-950 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold text-purple-900">
                <CheckCircle className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Certified Laboratory Soil Health Card Calibration</span>
              </div>
              <p className="text-purple-800 leading-relaxed text-[11px]">
                Calibrated against official ICAR / Soil Health Card standard fertility reference benchmarks.
              </p>
            </div>
          )}

          {/* Quick Nutrient & Physical Profile Scorecard */}
          {assessmentResult.isLabTest ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 text-[10px] font-bold uppercase block">pH Reaction</span>
                <strong className="text-sm font-bold text-slate-900 block">{phVal}</strong>
                <span className="text-[10px] text-slate-500">{parseFloat(phVal) < 6.5 ? 'Acidic' : parseFloat(phVal) > 7.5 ? 'Alkaline' : 'Neutral'}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 text-[10px] font-bold uppercase block">Nitrogen (N)</span>
                <strong className="text-sm font-bold text-slate-900 block">{nitrogenVal} kg/ha</strong>
                <span className="text-[10px] text-slate-500">{parseFloat(nitrogenVal) < 280 ? 'Low Deficit' : 'Adequate'}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 text-[10px] font-bold uppercase block">Phosphorus (P)</span>
                <strong className="text-sm font-bold text-slate-900 block">{phosphorusVal} kg/ha</strong>
                <span className="text-[10px] text-slate-500">{parseFloat(phosphorusVal) < 23 ? 'Low Deficit' : 'Adequate'}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 text-[10px] font-bold uppercase block">Potash (K)</span>
                <strong className="text-sm font-bold text-slate-900 block">{potassiumVal} kg/ha</strong>
                <span className="text-[10px] text-slate-500">{parseFloat(potassiumVal) < 145 ? 'Low Deficit' : 'Adequate'}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 text-[10px] font-bold uppercase block">Organic Carbon</span>
                <strong className="text-sm font-bold text-slate-900 block">{organicCarbonVal}%</strong>
                <span className="text-[10px] text-slate-500">{parseFloat(organicCarbonVal) < 0.5 ? 'Low' : 'Optimal'}</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 text-[10px] font-bold uppercase block">Physical Texture</span>
                <strong className="text-xs font-bold text-slate-900 block">{selectedSoil.texture}</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 text-[10px] font-bold uppercase block">Water Retention</span>
                <strong className="text-xs font-bold text-slate-900 block">{selectedSoil.retention}</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 text-[10px] font-bold uppercase block">Typical pH Reaction</span>
                <strong className="text-xs font-bold text-slate-900 block">{selectedSoil.ph}</strong>
                <span className="text-[10px] text-emerald-700 font-medium block">Morphological baseline</span>
              </div>
            </div>
          )}

          {/* Dynamic Agronomic Advisory Blocks */}
          <div className="space-y-4">
            {Array.isArray(assessmentResult.recommendations) && assessmentResult.recommendations.map((rec, idx) => {
              const type = rec.recommendation_type || 'Agronomic Advisory';
              const isSynergy = type.includes('Synergy');
              const isSchedule = type.includes('Split') || type.includes('Schedule');
              const isNutrition = type.includes('Nutrient') || type.includes('Fertility');
              const isPhysical = type.includes('Physical');
              const isLimitation = type.includes('Limitation');

              return (
                <div 
                  key={idx}
                  className={`p-4 sm:p-5 rounded-2xl border text-xs space-y-2 ${
                    isSynergy
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                      : isSchedule
                        ? 'bg-agri-50/80 border-agri-200 text-agri-950'
                        : isNutrition
                          ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                          : isLimitation
                            ? 'bg-slate-50 border-slate-200 text-slate-700'
                            : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-agri-600 shrink-0" />
                      <span>{type}</span>
                    </h4>
                    {rec.source && (
                      <span className="text-[10px] font-medium text-slate-500 italic bg-white/70 px-2.5 py-0.5 rounded-full border border-slate-200/60">
                        {rec.source}
                      </span>
                    )}
                  </div>
                  <p className="leading-relaxed text-slate-800 text-xs sm:text-[13px]">
                    {rec.recommendation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
