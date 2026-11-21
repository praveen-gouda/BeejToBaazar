import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  ScanSearch, 
  Camera, 
  Upload, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  ShoppingBag, 
  Video, 
  Printer, 
  RotateCcw, 
  ChevronRight, 
  Info, 
  Layers, 
  Leaf, 
  Droplets,
  HelpCircle,
  ExternalLink,
  Flame,
  FileText,
  MapPin,
  Calendar,
  Activity,
  BookOpen,
  Clock,
  Trash2,
  Check,
  RefreshCw,
  Compass,
  ArrowRight,
  Sprout,
  Volume2,
  VolumeX,
  Bookmark,
  BookmarkCheck,
  ShieldAlert,
  Pill
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { scanCropLeaf, getSampleLeaves } from '../api/client';
import { ensureStructuredDescription } from '../services/diseaseDescriptionClient';

export default function ScannerPage() {
  const { 
    setActiveTab, 
    setActiveVideo, 
    addToCart, 
    showToast, 
    user, 
    t, 
    getDiseaseInfo, 
    language 
  } = useAuth();
  
  // Navigation between Scanner and Scan History
  const [activeMainTab, setActiveMainTab] = useState('scanner'); // 'scanner' or 'history'
  
  // Input image states
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [sampleLeaves, setSampleLeaves] = useState([]);
  
  // Agronomic contextual parameters
  const [cropHint, setCropHint] = useState('');
  const [farmLocation, setFarmLocation] = useState(
    user?.district ? `${user.district}, ${user.state || 'Karnataka'}` : 'Kolar, Karnataka'
  );
  const [growthStage, setGrowthStage] = useState('Vegetative');
  const [soilCondition, setSoilCondition] = useState('Alluvial Loamy Soil');
  
  // Scan status
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStage, setScanStage] = useState('');
  
  // Diagnosis & Prescription Results
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [scanErrorState, setScanErrorState] = useState(null);
  const [activeResultTab, setActiveResultTab] = useState('prescription'); // 'diagnosis', 'prescription', 'products'
  const [activeTreatmentTab, setActiveTreatmentTab] = useState('organic'); // 'organic' or 'chemical'
  
  // Persistent Scan History
  const [scanHistory, setScanHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('beej_scan_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const CROP_OPTIONS = [
    { label: '🔍 Auto-Detect', value: '' },
    { label: '🍅 Tomato', value: 'Tomato' },
    { label: '🥔 Potato', value: 'Potato' },
    { label: '🌾 Rice / Paddy', value: 'Rice' },
    { label: '🍞 Wheat', value: 'Wheat' },
    { label: '🌽 Corn / Maize', value: 'Corn' },
    { label: '☁️ Cotton', value: 'Cotton' },
    { label: '🍎 Apple', value: 'Apple' },
    { label: '🌶️ Chilli', value: 'Chilli' },
    { label: '🌱 Soybean', value: 'Soybean' },
    { label: '🎋 Sugarcane', value: 'Sugarcane' }
  ];

  const GROWTH_STAGES = [
    { label: '🌱 Seedling', value: 'Seedling' },
    { label: '🌿 Vegetative', value: 'Vegetative' },
    { label: '🌸 Flowering', value: 'Flowering' },
    { label: '🍅 Fruiting / Pod', value: 'Fruiting' },
    { label: '🌾 Pre-Harvest', value: 'Maturity' }
  ];

  const SOIL_TYPES = [
    { label: 'Alluvial Loamy Soil', value: 'Alluvial Loamy Soil' },
    { label: 'Black Cotton Soil (Regur)', value: 'Black Cotton Soil (Regur)' },
    { label: 'Red & Laterite Soil', value: 'Red & Laterite Soil' },
    { label: 'Sandy Loam', value: 'Sandy Loam' },
    { label: 'Clay Loam', value: 'Clay Loam' }
  ];

  useEffect(() => {
    async function loadSamples() {
      try {
        const res = await getSampleLeaves();
        if (res.success) {
          setSampleLeaves(res.samples);
        }
      } catch (err) {
        console.error('Failed to load leaf samples:', err);
      }
    }
    loadSamples();
  }, []);

  // Support Clipboard Paste (Ctrl + V)
  useEffect(() => {
    const handlePaste = (event) => {
      if (isScanning || diagnosisResult || activeMainTab !== 'scanner') return;

      if (event.clipboardData?.files && event.clipboardData.files.length > 0) {
        for (const file of event.clipboardData.files) {
          if (file.type?.startsWith('image/')) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
              setSelectedImage(e.target.result);
              setDiagnosisResult(null);
              setScanErrorState(null);
            };
            reader.readAsDataURL(file);
            return;
          }
        }
      }

      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type?.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            const fileName = blob.name && blob.name !== 'image.png'
              ? blob.name
              : `pasted-crop-${Date.now()}.${blob.type.split('/')[1] || 'png'}`;
            const file = new File([blob], fileName, { type: blob.type || 'image/png' });
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
              setSelectedImage(e.target.result);
              setDiagnosisResult(null);
              setScanErrorState(null);
            };
            reader.readAsDataURL(file);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isScanning, diagnosisResult, activeMainTab]);

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setSelectedImage(ev.target.result);
        setDiagnosisResult(null);
        setScanErrorState(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // WebRTC Camera Controls
  const startCamera = async () => {
    setIsCameraActive(true);
    setSelectedImage(null);
    setSelectedFile(null);
    setDiagnosisResult(null);
    setScanErrorState(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      showToast('Camera access denied or unavailable. Please use file upload.', 'warning');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setSelectedImage(dataUrl);
      setSelectedFile(null);
      setDiagnosisResult(null);
      setScanErrorState(null);
      stopCamera();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target.result);
        setDiagnosisResult(null);
        setScanErrorState(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectSample = (sample) => {
    setSelectedImage(sample.sampleImage);
    setSelectedFile(null);
    setCropHint(sample.crop);
    setDiagnosisResult(null);
    setScanErrorState(null);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  // Run Real AI Diagnosis & Agronomic Prescription
  const runDiagnosis = async () => {
    if (!selectedImage && !selectedFile) {
      showToast('Please select or capture a crop leaf image first.', 'warning');
      return;
    }

    setIsScanning(true);
    setScanProgress(15);
    setScanStage(t('scanner.analyzing') || 'Diagnosing crop leaf pathology...');
    setScanErrorState(null);

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 85) {
          clearInterval(interval);
          return 85;
        }
        return prev + 18;
      });
    }, 250);

    try {
      let matchedSample = sampleLeaves.find(s => s.sampleImage === selectedImage);
      
      const res = await scanCropLeaf({
        file: selectedFile,
        base64Data: selectedImage,
        sampleId: matchedSample ? matchedSample.id : null,
        cropHint: cropHint || '',
        cropType: cropHint || '',
        location: farmLocation || 'Karnataka, India',
        growthStage,
        soilCondition
      });

      clearInterval(interval);
      setScanProgress(100);

      if (res.success && res.diagnosis) {
        setTimeout(() => {
          setDiagnosisResult(res.diagnosis);
          setScanErrorState(null);
          setIsScanning(false);
          setActiveResultTab('prescription');

          // Save to persistent scan history
          const scanItem = {
            id: res.diagnosis.diagnosisId || `scan-${Date.now()}`,
            timestamp: new Date().toISOString(),
            image: selectedImage,
            crop: res.diagnosis.plantName || res.diagnosis.crop || cropHint || 'Crop',
            diseaseName: res.diagnosis.diseaseName || 'Plant Condition',
            severity: res.diagnosis.diseaseSeverity || res.diagnosis.severity || 'Moderate',
            confidence: res.diagnosis.confidence || 'Moderate',
            location: farmLocation,
            growthStage,
            soilCondition,
            diagnosis: res.diagnosis
          };

          setScanHistory((prev) => {
            const updated = [scanItem, ...prev.filter(item => item.id !== scanItem.id).slice(0, 19)];
            localStorage.setItem('beej_scan_history', JSON.stringify(updated));
            return updated;
          });

          window.scrollTo({ top: 180, behavior: 'smooth' });
        }, 350);
      } else {
        setIsScanning(false);
        const errorType = res.status || res.errorType || 'ERROR';
        let errorTitle = t('scanner.aiUnavailableTitle') || 'Crop Disease Diagnosis Unavailable';
        let errorMessage = res.message || t('scanner.invalidImageDesc') || 'Please upload a clear crop leaf photo.';

        setScanErrorState({
          type: errorType,
          title: errorTitle,
          message: errorMessage
        });
        showToast(errorMessage, 'warning');
      }
    } catch (err) {
      clearInterval(interval);
      setIsScanning(false);
      setScanErrorState({
        type: 'AI_UNAVAILABLE',
        title: t('scanner.aiUnavailableTitle') || 'Diagnosis Service Unavailable',
        message: err?.message || 'The AI diagnostic engine is busy. Please try again.'
      });
      showToast(err?.message || 'Diagnostic service error. Please retry.', 'warning');
    }
  };

  const resetScanner = () => {
    setSelectedImage(null);
    setSelectedFile(null);
    setDiagnosisResult(null);
    setScanErrorState(null);
    stopCamera();
  };

  const loadFromHistory = (item) => {
    setSelectedImage(item.image);
    setSelectedFile(null);
    setCropHint(item.crop);
    setFarmLocation(item.location || farmLocation);
    setGrowthStage(item.growthStage || 'Vegetative');
    setSoilCondition(item.soilCondition || 'Alluvial Loamy Soil');
    setDiagnosisResult(item.diagnosis);
    setScanErrorState(null);
    setActiveMainTab('scanner');
    setActiveResultTab('prescription');
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const deleteHistoryItem = (id, e) => {
    e.stopPropagation();
    setScanHistory((prev) => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('beej_scan_history', JSON.stringify(updated));
      return updated;
    });
    showToast('Scan history entry removed.', 'info');
  };

  const clearAllHistory = () => {
    setScanHistory([]);
    localStorage.removeItem('beej_scan_history');
    setShowClearConfirm(false);
    showToast('Scan history cleared.', 'info');
  };

  const getSeverityBadgeStyle = (severity) => {
    const s = String(severity || '').toLowerCase();
    if (s.includes('severe') || s.includes('critical') || s.includes('high')) {
      return 'bg-red-500/95 text-white border border-red-400/80';
    }
    if (s.includes('mod') || s.includes('med')) {
      return 'bg-amber-500/95 text-white border border-amber-400/80';
    }
    if (s.includes('mild') || s.includes('low') || s.includes('healthy')) {
      return 'bg-emerald-500/95 text-white border border-emerald-400/80';
    }
    return 'bg-slate-800/90 text-white border border-slate-700/80';
  };

  const getSeverityDotColor = (severity) => {
    const s = String(severity || '').toLowerCase();
    if (s.includes('severe') || s.includes('critical')) return 'bg-white animate-pulse';
    return 'bg-white';
  };

  const formatConfidence = (confidence) => {
    if (!confidence) return null;
    if (typeof confidence === 'number') {
      const pct = confidence <= 1 ? (confidence * 100).toFixed(1) : confidence.toFixed(1);
      return `${pct}% Match`;
    }
    const str = String(confidence).trim();
    if (str.endsWith('%')) return `${str} Match`;
    return `${str} Confidence`;
  };

  const formatScanDate = (timestamp) => {
    if (!timestamp) return 'Recent Scan';
    try {
      const d = new Date(timestamp);
      return d.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recent Scan';
    }
  };

  // Localized disease content lookup
  const activeDiseaseId = useMemo(() => {
    if (!diagnosisResult) return null;
    return diagnosisResult.diseaseId || diagnosisResult.id || null;
  }, [diagnosisResult]);

  const localizedData = useMemo(() => {
    if (!activeDiseaseId) return null;
    return getDiseaseInfo(activeDiseaseId);
  }, [activeDiseaseId, language]);

  // Derived fields
  const displayCrop = localizedData?.crop || diagnosisResult?.crop || diagnosisResult?.plantName || diagnosisResult?.plant?.commonName || cropHint || 'Crop';
  const displayDiseaseName = localizedData?.diseaseName || diagnosisResult?.diseaseName || 'Plant Condition';
  const displaySeverity = localizedData?.severityText || diagnosisResult?.severity || diagnosisResult?.diseaseSeverity || 'Not Visually Assessable';
  const displaySymptoms = localizedData?.symptoms?.length > 0 ? localizedData.symptoms : (diagnosisResult?.symptoms || diagnosisResult?.visualSymptoms || []);
  const displayCauses = localizedData?.causes?.length > 0 ? localizedData.causes : (diagnosisResult?.causes || diagnosisResult?.possibleCauses || []);
  const displayOrganic = localizedData?.organicTreatment?.length > 0 ? localizedData.organicTreatment : (diagnosisResult?.treatment?.organic || diagnosisResult?.organicManagement || []);
  const displayChemical = localizedData?.chemicalTreatment?.length > 0 ? localizedData.chemicalTreatment : (diagnosisResult?.treatment?.chemical || diagnosisResult?.chemicalTreatment || []);
  const displayPrevention = localizedData?.prevention?.length > 0 ? localizedData.prevention : (diagnosisResult?.prevention || []);
  const prescription = diagnosisResult?.prescription || null;

  // Concise 5-Part Agricultural Description (Sections A, B, C, D, E)
  const structuredDesc = useMemo(() => {
    return ensureStructuredDescription({
      ...diagnosisResult,
      plantName: displayCrop,
      diseaseName: displayDiseaseName,
      severity: displaySeverity,
      visualSymptoms: displaySymptoms,
      possibleCauses: displayCauses
    });
  }, [diagnosisResult, displayCrop, displayDiseaseName, displaySeverity, displaySymptoms, displayCauses]);

  // Two Specific CIBRC / ICAR Recommendations (Module 2 & 3)
  const recs = diagnosisResult?.intelligentRecommendations || {};
  const rec1 = diagnosisResult?.recommendation1 || recs?.recommendation1;
  const rec2 = diagnosisResult?.recommendation2 || recs?.recommendation2;
  const recsNotice = diagnosisResult?.recommendationsNotice || recs?.notice;
  const actionAdvice = recs?.actionAdvice || [];

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Text-to-speech audio is not supported in this browser.', 'info');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!rec1 && !rec2) {
      const notice = recsNotice || 'Specific disease identity cannot be confirmed reliably from this image. Definitive chemical treatments are withheld.';
      const utter = new SpeechSynthesisUtterance(notice);
      utter.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utter);
      return;
    }

    const speechText = `Diagnosis for ${displayCrop}: ${displayDiseaseName}. Recommendation 1: ${rec1?.productName}. ${rec1?.suitableReason}. Dosage: ${rec1?.applicationInstructions?.dosage}. Recommendation 2: ${rec2?.productName}. ${rec2?.suitableReason}. Dosage: ${rec2?.applicationInstructions?.dosage}. Precaution: ${rec1?.safetyPrecautions?.[0] || 'Wear protective equipment.'}`;

    const utter = new SpeechSynthesisUtterance(speechText);
    utter.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleSaveToFavorites = () => {
    try {
      const savedList = JSON.parse(localStorage.getItem('beej_saved_recommendations') || '[]');
      const item = {
        id: `saved-${Date.now()}`,
        crop: displayCrop,
        disease: displayDiseaseName,
        date: new Date().toLocaleDateString('en-IN'),
        recommendation1: rec1,
        recommendation2: rec2
      };
      savedList.unshift(item);
      localStorage.setItem('beej_saved_recommendations', JSON.stringify(savedList.slice(0, 50)));
      setIsSaved(true);
      showToast('Recommendation saved to your offline farm records.', 'success');
    } catch {
      showToast('Failed to save recommendation.', 'warning');
    }
  };

  const handleAskKrishiFollowUp = () => {
    const prompt = `Namaste Krishi Mitra, I just diagnosed my ${displayCrop} with ${displayDiseaseName}. Can you give me detailed field guidance on applying ${rec1?.productName || 'the recommended treatment'} and ${rec2?.productName || 'the complementary protocol'} safely?`;
    window.dispatchEvent(new CustomEvent('open-krishi-assistant', { detail: { prompt } }));
  };

  const confidenceValue = diagnosisResult?.confidence;
  const confidenceText = typeof confidenceValue === 'number'
    ? `${confidenceValue}%`
    : confidenceValue || 'Unable to Assess';
  const highConfidence = confidenceValue === 'High'
    || (typeof confidenceValue === 'number' && confidenceValue >= 80);
  const lowConfidence = confidenceValue === 'Low'
    || confidenceValue === 'Unable to Assess'
    || (typeof confidenceValue === 'number' && confidenceValue < 80);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* 1. Header & Navigation Modes */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-agri-100 text-agri-800 text-xs font-bold uppercase tracking-wider border border-agri-300/60 shadow-2xs mb-2">
            <Sparkles className="w-3.5 h-3.5 text-agri-600" />
            <span>BeejToBaazar AI Crop Doctor & Prescription Studio</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 font-display tracking-[0.005em] leading-[1.15]">
            {t('scanner.title')}
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed mt-1 max-w-2xl">
            Multimodal Gemini Vision disease diagnosis, scientific organic treatments, tailored NPK nutrient plans, and safety protocols for Indian Kisans.
          </p>
        </div>

        {/* Scanner vs History Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 self-start md:self-auto shrink-0">
          <button
            onClick={() => {
              setActiveMainTab('scanner');
              if (diagnosisResult) window.scrollTo({ top: 180, behavior: 'smooth' });
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeMainTab === 'scanner'
                ? 'bg-agri-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>AI Doctor Scan</span>
          </button>

          <button
            onClick={() => setActiveMainTab('history')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeMainTab === 'history'
                ? 'bg-agri-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Scan History</span>
            <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ${
              activeMainTab === 'history' ? 'bg-white/20 text-white' : 'bg-agri-100 text-agri-800'
            }`}>
              {scanHistory.length}
            </span>
          </button>
        </div>
      </div>

      {/* 2. SCAN HISTORY VIEW */}
      {activeMainTab === 'history' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-display flex items-center gap-2">
                <span>Saved Crop Health Records & Prescriptions</span>
                {scanHistory.length > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-agri-100 text-agri-800 border border-agri-200">
                    {scanHistory.length}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Review past field diagnoses, disease progression, and organic treatment prescriptions.
              </p>
            </div>

            {scanHistory.length > 0 && (
              <div className="flex items-center gap-2 shrink-0">
                {showClearConfirm ? (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl animate-fadeIn">
                    <span className="text-xs text-red-700 font-semibold">Delete all {scanHistory.length} records?</span>
                    <button
                      type="button"
                      onClick={clearAllHistory}
                      className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowClearConfirm(false)}
                      className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowClearConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {scanHistory.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-agri-50 text-agri-600 flex items-center justify-center mx-auto border border-agri-200">
                <Clock className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-slate-900 font-display">
                No Past Scans Saved Yet
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Capture or upload any crop leaf in the AI Doctor Scan tab to build your digital farm health ledger.
              </p>
              <button
                type="button"
                onClick={() => setActiveMainTab('scanner')}
                className="px-5 py-2.5 rounded-xl bg-agri-600 text-white font-bold text-xs hover:bg-agri-700 transition shadow-sm inline-flex items-center gap-2"
              >
                <ScanSearch className="w-4 h-4" />
                <span>Start First Scan</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {scanHistory.map((item) => (
                <div
                  key={item.id}
                  onClick={() => loadFromHistory(item)}
                  className="group bg-white rounded-3xl border border-slate-200/90 hover:border-agri-400 shadow-sm hover:shadow-xl transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden h-full"
                >
                  {/* A. Image Section (Standardized 16:9 aspect ratio, 100% width, object-cover) */}
                  <div className="relative w-full aspect-[16/9] bg-slate-900 overflow-hidden shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.crop || 'Crop Scan'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                        <Leaf className="w-8 h-8 opacity-40" />
                      </div>
                    )}

                    {/* Gradient Overlay for badge contrast */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/30 pointer-events-none" />

                    {/* Top Left: Crop Tag */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 max-w-[60%]">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/95 backdrop-blur-md text-slate-900 text-xs font-bold shadow-sm border border-white/60 truncate">
                        <Sprout className="w-3.5 h-3.5 text-agri-600 shrink-0" />
                        <span className="truncate">{item.crop || 'Crop'}</span>
                      </span>
                    </div>

                    {/* Top Right: Severity Badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-extrabold shadow-sm backdrop-blur-md ${
                        getSeverityBadgeStyle(item.severity)
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getSeverityDotColor(item.severity)}`} />
                        <span>{item.severity || 'Moderate'}</span>
                      </span>
                    </div>

                    {/* Bottom Image Overlay: AI Status and Confidence */}
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-semibold text-emerald-300 border border-white/10">
                        <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span>AI Verified</span>
                      </span>
                      {formatConfidence(item.confidence) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-bold text-slate-200 border border-white/10">
                          <span>{formatConfidence(item.confidence)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* B. Information Section */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <h4 
                        className="text-base font-bold text-slate-950 group-hover:text-agri-700 transition font-display line-clamp-1 leading-snug" 
                        title={item.diseaseName}
                      >
                        {item.diseaseName || 'Plant Condition'}
                      </h4>

                      <div className="flex items-center flex-wrap gap-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1 truncate max-w-[150px]">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{item.location || 'Farm Location'}</span>
                        </span>
                        {item.growthStage && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="text-[11px] text-slate-500 font-medium truncate">
                              {item.growthStage}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* C. Action Footer */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-[11px]">
                          {formatScanDate(item.timestamp)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            loadFromHistory(item);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-agri-50 hover:bg-agri-600 text-agri-700 hover:text-white font-bold text-xs transition shadow-2xs group/btn"
                        >
                          <span>Review</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => deleteHistoryItem(item.id, e)}
                          title="Delete scan record"
                          aria-label="Delete scan record"
                          className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. MAIN SCANNER VIEWFINDER (When in Scanner tab and no diagnosis result) */}
      {activeMainTab === 'scanner' && !diagnosisResult && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Camera / Upload Viewfinder */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-[4/3] flex items-center justify-center border-2 border-dashed border-slate-700"
            >
              {isCameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {/* Viewfinder Target Box Overlay */}
                  <div className="absolute inset-8 border-2 border-agri-400/80 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
                    <div className="flex justify-between">
                      <span className="w-4 h-4 border-t-2 border-l-2 border-agri-400" />
                      <span className="w-4 h-4 border-t-2 border-r-2 border-agri-400" />
                    </div>
                    <p className="text-center text-xs font-semibold text-white/90 bg-black/60 py-1 px-3 rounded-full mx-auto backdrop-blur-sm">
                      {t('scanner.alignFrame')}
                    </p>
                    <div className="flex justify-between">
                      <span className="w-4 h-4 border-b-2 border-l-2 border-agri-400" />
                      <span className="w-4 h-4 border-b-2 border-r-2 border-agri-400" />
                    </div>
                  </div>

                  {/* Camera Controls */}
                  <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4">
                    <button
                      onClick={capturePhoto}
                      className="px-6 py-3 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-sm shadow-glow transition flex items-center gap-2"
                    >
                      <Camera className="w-5 h-5" />
                      <span>{t('scanner.takePhoto')}</span>
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-4 py-3 rounded-2xl bg-slate-900/80 hover:bg-slate-900 text-white font-medium text-xs backdrop-blur-sm transition"
                    >
                      {t('scanner.cancel')}
                    </button>
                  </div>
                </>
              ) : selectedImage ? (
                <div className="relative w-full h-full">
                  <img
                    src={selectedImage}
                    alt="Agricultural crop leaf selected for AI disease diagnosis"
                    className="w-full h-full object-cover"
                  />
                  {isScanning && (
                    <>
                      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]" />
                      <div className="absolute top-0 left-0 right-0 h-1.5 scanner-laser animate-scan" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                        <div className="w-16 h-16 rounded-2xl bg-agri-500/20 border border-agri-400 flex items-center justify-center mb-3 animate-pulse">
                          <ScanSearch className="w-8 h-8 text-agri-400" />
                        </div>
                        <h4 className="text-base font-bold font-display">{scanStage}</h4>
                        <div className="w-48 bg-slate-800 rounded-full h-2 mt-3 overflow-hidden border border-slate-700">
                          <div
                            className="bg-agri-500 h-full transition-all duration-300"
                            style={{ width: `${scanProgress}%` }}
                          />
                        </div>
                        <span className="text-xs text-agri-300 mt-1.5 font-mono font-bold">
                          {scanProgress}% {t('scanner.processed')}
                        </span>
                      </div>
                    </>
                  )}
                  {!isScanning && (
                    <button
                      onClick={resetScanner}
                      className="absolute top-3 right-3 p-2 rounded-xl bg-slate-900/80 text-white text-xs hover:bg-slate-900 transition flex items-center gap-1 backdrop-blur-sm shadow-sm"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t('scanner.changePhoto')}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                    <Leaf className="w-8 h-8 text-agri-500" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{t('scanner.noImageSelected')}</p>
                    <p className="text-xs text-slate-400 max-w-xs mt-1">
                      {t('scanner.noImageDesc')}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <canvas ref={canvasRef} className="hidden" />

            {/* Input Action Controls */}
            {!isCameraActive && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={startCamera}
                    className="flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl border-2 border-slate-200 hover:border-agri-500 hover:bg-agri-50/50 text-slate-800 font-bold text-sm transition"
                  >
                    <Camera className="w-5 h-5 text-agri-600" />
                    <span>{t('scanner.openCamera')}</span>
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl border-2 border-slate-200 hover:border-agri-500 hover:bg-agri-50/50 text-slate-800 font-bold text-sm transition"
                  >
                    <Upload className="w-5 h-5 text-agri-600" />
                    <span>{t('scanner.uploadPhoto')}</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {/* Agronomic Context Parameters Panel */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Sprout className="w-3.5 h-3.5 text-agri-600" />
                      <span>Field Context & Crop Parameters</span>
                    </span>
                    <span className="text-[10px] text-slate-400">Higher Precision</span>
                  </div>

                  {/* 1. Crop Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-600 block">
                      Crop Variety:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {CROP_OPTIONS.map((opt) => {
                        const isSelected = (cropHint === opt.value) || (!cropHint && opt.value === '');
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => setCropHint(opt.value)}
                            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                              isSelected
                                ? 'bg-agri-600 text-white shadow-xs'
                                : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Farm Location, Growth Stage & Soil Type Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {/* Location */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Location (District / State):
                      </label>
                      <input
                        type="text"
                        value={farmLocation}
                        onChange={(e) => setFarmLocation(e.target.value)}
                        placeholder="e.g. Kolar, Karnataka"
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none"
                      />
                    </div>

                    {/* Growth Stage */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Crop Growth Stage:
                      </label>
                      <select
                        value={growthStage}
                        onChange={(e) => setGrowthStage(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none font-semibold text-slate-700"
                      >
                        {GROWTH_STAGES.map(st => (
                          <option key={st.value} value={st.value}>{st.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Soil Type */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Field Soil Type:
                      </label>
                      <select
                        value={soilCondition}
                        onChange={(e) => setSoilCondition(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none font-semibold text-slate-700"
                      >
                        {SOIL_TYPES.map(s => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Error Banner */}
                {scanErrorState && (
                  <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-950 space-y-2.5 animate-fadeIn">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h4 className="text-xs sm:text-sm font-bold text-rose-900">
                          {scanErrorState.title}
                        </h4>
                        <p className="text-xs text-rose-800 leading-relaxed">
                          {scanErrorState.message}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={runDiagnosis}
                        disabled={isScanning || !selectedImage}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{t('scanner.tryAgain')}</span>
                      </button>
                      <button
                        onClick={resetScanner}
                        className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition"
                      >
                        {t('scanner.changePhoto')}
                      </button>
                    </div>
                  </div>
                )}

                {/* Main Submit Scan CTA */}
                <button
                  onClick={runDiagnosis}
                  disabled={!selectedImage || isScanning}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white font-black text-base shadow-glow transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <ScanSearch className="w-6 h-6" />
                  <span>{isScanning ? t('scanner.analyzing') : t('scanner.analyzeCta')}</span>
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Instant Sample Leaf Library */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">
                  {t('scanner.sampleLibrary')}
                </h3>
                <p className="text-xs text-slate-500">
                  {t('scanner.sampleDesc')}
                </p>
              </div>
              <span className="text-xs font-bold text-agri-700 bg-agri-50 px-2.5 py-0.5 rounded-full border border-agri-200">
                {sampleLeaves.length} {t('scanner.samplesCount')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 max-h-[480px] overflow-y-auto pr-1">
              {sampleLeaves.map((sample) => {
                const sampleLoc = getDiseaseInfo(sample.id);
                const sampleCrop = sampleLoc?.crop || sample.crop;
                const sampleName = sampleLoc?.diseaseName || sample.diseaseName;

                return (
                  <div
                    key={sample.id}
                    onClick={() => handleSelectSample(sample)}
                    className={`p-2.5 rounded-2xl border transition cursor-pointer group flex flex-col justify-between ${
                      selectedImage === sample.sampleImage
                        ? 'border-agri-500 bg-agri-50 ring-2 ring-agri-200'
                        : 'border-slate-200 hover:border-agri-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 mb-2">
                      <img
                        src={sample.sampleImage}
                        alt={`${sampleCrop} leaf showing ${sampleName} symptoms`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className={`absolute top-1.5 right-1.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                        sample.isHealthy ? 'bg-emerald-500 text-white' : 'bg-red-600 text-white'
                      }`}>
                        {sample.isHealthy ? t('scanner.healthy') : t('scanner.diseased')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-agri-700 uppercase block truncate">
                        {sampleCrop}
                      </span>
                      <h5 className="text-xs font-bold text-slate-950 line-clamp-1">
                        {sampleName}
                      </h5>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{t('scanner.tipsTitle')}</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                {t('scanner.tipsDesc')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. COMPREHENSIVE AI DIAGNOSIS & PRESCRIPTION VIEW */}
      {activeMainTab === 'scanner' && diagnosisResult && (
        <div className="space-y-6 animate-fadeIn">
          {/* Top Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <button
              onClick={resetScanner}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition shadow-2xs"
            >
              <RotateCcw className="w-4 h-4 text-agri-600" />
              <span>{t('scanner.scanAnother')}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveMainTab('history')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Scan History</span>
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-sm"
              >
                <Printer className="w-4 h-4 text-agri-400" />
                <span>{t('scanner.printReport')}</span>
              </button>
            </div>
          </div>

          {/* Caution Alert for Low Confidence */}
          {(diagnosisResult.status === 'POSSIBLE_MATCH' || lowConfidence) && (
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 flex items-start gap-3 shadow-sm animate-fadeIn">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-amber-900">
                  {t('scanner.possibleMatchBadge')} ({confidenceText} confidence)
                </h4>
                <p className="text-xs text-amber-800 leading-relaxed">
                  {diagnosisResult.cautionMessage || "Symptoms partially align. We recommend verifying symptoms with your local Krishi Vigyan Kendra (KVK) or Agronomy Officer before applying chemical treatments."}
                </p>
              </div>
            </div>
          )}

          {/* Diagnosis Header Hero Card */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-agri-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-3 aspect-square rounded-2xl overflow-hidden border-2 border-agri-500/50 shadow-glow max-w-[200px]">
                <img
                  src={selectedImage}
                  alt={`${displayCrop} leaf diagnosed with ${displayDiseaseName}`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="md:col-span-9 space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-agri-500/20 text-agri-300 border border-agri-500/30 uppercase tracking-wider">
                    {displayCrop} {diagnosisResult.cropScientific ? <em>• {diagnosisResult.cropScientific}</em> : null}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    highConfidence
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {highConfidence ? '🎯' : '⚠️'} {t('scanner.confidence')}: {confidenceText}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    diagnosisResult.isHealthy || diagnosisResult.healthStatus === 'Healthy' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}>
                    {t('scanner.severity')}: {displaySeverity}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-agri-400" />
                    <span>{farmLocation}</span>
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black font-display text-white leading-tight">
                  {displayDiseaseName}
                </h2>
                
                {diagnosisResult.pathogen && (
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <strong>Pathogen:</strong> {diagnosisResult.pathogen}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-agri-300/90 font-mono pt-1">
                  <span>ID: {diagnosisResult.diagnosisId || 'AUTO-SCAN'}</span>
                  <span>•</span>
                  <span>Stage: {growthStage}</span>
                  <span>•</span>
                  <span>Soil: {soilCondition}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Result View Tabs */}
          <div className="flex border-b border-slate-200 gap-2 bg-white p-1.5 rounded-2xl shadow-xs">
            <button
              onClick={() => setActiveResultTab('prescription')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition ${
                activeResultTab === 'prescription'
                  ? 'bg-agri-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <Sprout className="w-4 h-4" />
              <span>AI Treatment & Fertilizer Prescription</span>
              <span className="text-[10px] bg-amber-300 text-amber-950 px-1.5 py-0.2 rounded font-extrabold uppercase">
                Core
              </span>
            </button>

            <button
              onClick={() => setActiveResultTab('diagnosis')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition ${
                activeResultTab === 'diagnosis'
                  ? 'bg-agri-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Pathogen & Symptoms Analysis</span>
            </button>

            <button
              onClick={() => setActiveResultTab('products')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition ${
                activeResultTab === 'products'
                  ? 'bg-agri-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Inputs & Masterclasses</span>
            </button>
          </div>

          {/* TAB 1: CONCISE 5-PART DISEASE REPORT & ADVISORY */}
          {activeResultTab === 'diagnosis' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Caution Banner for Low Confidence / Uncertain Predictions */}
              {(lowConfidence || diagnosisResult.confidence === 'Low' || diagnosisResult.healthStatus === 'Unable to Determine') && (
                <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 flex items-start gap-3 shadow-sm animate-fadeIn">
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs sm:text-sm font-bold text-amber-900 font-display">
                      Agronomist Verification Advised (Low Diagnostic Confidence)
                    </h4>
                    <p className="text-xs text-amber-800 leading-relaxed">
                      Symptoms on this leaf cannot be confirmed with high diagnostic certainty from this photograph alone. We strongly advise taking 2-3 leaf samples to your nearest <strong>Krishi Vigyan Kendra (KVK)</strong> or local Agricultural Extension Officer before applying any chemical spray.
                    </p>
                  </div>
                </div>
              )}

              {/* SECTION E: Quick Shopping-Style Summary (Inspired by Amazon & Flipkart Product Cards) */}
              <div className="bg-gradient-to-br from-white via-slate-50 to-emerald-50/50 rounded-3xl p-6 sm:p-7 shadow-xl border-2 border-agri-300/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-agri-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      Section E • Quick Shopping Summary
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      Standard Agricultural Product Card
                    </span>
                  </div>
                  <span className="text-xs text-agri-700 font-mono font-semibold">
                    {displayCrop} • {displayDiseaseName}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-slate-950 font-display">
                      {structuredDesc.shoppingSummary.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {structuredDesc.shoppingSummary.oneLineSummary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Key Symptoms
                      </span>
                      <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                        {structuredDesc.shoppingSummary.keySymptoms}
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Main Impact
                      </span>
                      <p className="text-xs font-semibold text-amber-800 line-clamp-2">
                        {structuredDesc.shoppingSummary.mainImpact}
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Recommended Next Action
                      </span>
                      <p className="text-xs font-semibold text-emerald-800 line-clamp-2">
                        {structuredDesc.shoppingSummary.recommendedNextAction}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 text-xs">
                  <span className="text-slate-500">
                    Need tailored treatment dosages & fertilizer schedule?
                  </span>
                  <button
                    onClick={() => setActiveResultTab('prescription')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-bold transition shadow-xs"
                  >
                    <span>View CIBRC Prescriptions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Grid for A, B, C, D */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* SECTION A: Disease Overview (40-60 words) */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200 space-y-4">
                  <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
                    <BookOpen className="w-5 h-5 text-agri-600 shrink-0" />
                    <div>
                      <span className="text-[10px] font-extrabold text-agri-600 uppercase tracking-wider block">Section A</span>
                      <h3 className="font-bold text-base sm:text-lg font-display">
                        Disease Overview
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {structuredDesc.overview}
                  </p>
                  {diagnosisResult.pathogen && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                      <strong>Causal Organism / Pathogen:</strong> {diagnosisResult.pathogen}
                    </div>
                  )}
                </div>

                {/* SECTION B: Visible Symptoms (3-5 short bullets) */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200 space-y-4">
                  <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <span className="text-[10px] font-extrabold text-amber-600 uppercase tracking-wider block">Section B</span>
                      <h3 className="font-bold text-base sm:text-lg font-display">
                        Visible Symptoms
                      </h3>
                    </div>
                  </div>
                  <ul className="space-y-2.5">
                    {structuredDesc.symptoms.map((symptom, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <span className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* SECTION C: Crop Damage (20-35 words) */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200 space-y-4">
                  <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
                    <Activity className="w-5 h-5 text-red-500 shrink-0" />
                    <div>
                      <span className="text-[10px] font-extrabold text-red-600 uppercase tracking-wider block">Section C</span>
                      <h3 className="font-bold text-base sm:text-lg font-display">
                        Crop Damage & Yield Impact
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {structuredDesc.cropDamage}
                  </p>
                  <div className="p-3 rounded-xl bg-red-50/70 border border-red-200 text-xs text-red-900 flex items-center justify-between">
                    <span>Severity Assessment:</span>
                    <strong className="font-bold">{displaySeverity}</strong>
                  </div>
                </div>

                {/* SECTION D: Recommended Treatment & Safety Guidance */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200 space-y-4">
                  <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider block">Section D</span>
                      <h3 className="font-bold text-base sm:text-lg font-display">
                        Recommended Treatment & Safety Advice
                      </h3>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {structuredDesc.treatment.guidance}
                    </p>
                    <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 space-y-1">
                      <strong className="flex items-center gap-1.5 text-amber-900">
                        <Info className="w-3.5 h-3.5 text-amber-700" />
                        <span>Responsible Handling & Label Advice:</span>
                      </strong>
                      <p className="text-[11px] text-amber-900/90 leading-relaxed">
                        {structuredDesc.treatment.safetyPrecautions}
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Spread conditions & limitations */}
              {diagnosisResult.diagnosisLimitations?.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5 font-display">
                    <Info className="w-4 h-4 text-slate-500" />
                    <span>Scientific Diagnostic Boundaries & Limitations:</span>
                  </span>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-500 pl-1">
                    {diagnosisResult.diagnosisLimitations.map((lim, i) => (
                      <li key={i}>{lim}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: AI TREATMENT & FERTILIZER PRESCRIPTION (FLAGSHIP PRIORITY TWO) */}
          {activeResultTab === 'prescription' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* TWO SPECIFIC RECOMMENDATIONS (MODULE 2, 3, 4) */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agri-100 text-agri-800 text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-agri-700" />
                      <span>CIBRC & ICAR Certified Protocols</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-950 font-display tracking-tight">
                      Two Specific Curative & Management Recommendations
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Targeted to <strong>{displayCrop}</strong> for <strong>{displayDiseaseName}</strong>. Fertilizers are never prescribed as medicine for fungal or bacterial infections.
                    </p>
                  </div>

                  {/* Actions: Listen Aloud, Save, Ask Follow-up */}
                  <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                    <button
                      onClick={handleToggleSpeech}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                        isSpeaking
                          ? 'bg-amber-600 text-white animate-pulse'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Listen to recommendation aloud"
                    >
                      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-agri-600" />}
                      <span>{isSpeaking ? 'Stop Audio' : '🔊 Listen'}</span>
                    </button>

                    <button
                      onClick={handleSaveToFavorites}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                        isSaved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Save to offline records"
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4 text-emerald-600" /> : <Bookmark className="w-4 h-4 text-slate-500" />}
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      onClick={handleAskKrishiFollowUp}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-agri-600 hover:bg-agri-700 text-white text-xs font-bold transition shadow-xs"
                      title="Ask Krishi Assistant follow-up questions"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>Ask Krishi AI</span>
                    </button>
                  </div>
                </div>

                {/* Status Notice if uncertain or general notice */}
                {recsNotice && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
                    <Info className="w-4 h-4 text-agri-600 shrink-0" />
                    <span>{recsNotice}</span>
                  </div>
                )}

                {/* If unverified / uncertain diagnosis */}
                {(!rec1 || !rec2) ? (
                  <div className="p-6 rounded-3xl bg-amber-50/70 border-2 border-amber-300 text-amber-950 space-y-3">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                      <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
                      <span>Definitive Chemical Treatment Withheld (Safety First)</span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-amber-900">
                      {diagnosisResult.intelligentRecommendations?.notice || "Pathogen identity cannot be confirmed with high diagnostic confidence from this photograph. Applying unverified chemical pesticides can cause foliar phytotoxicity, destroy beneficial soil microbes, and waste money."}
                    </p>
                    {actionAdvice.length > 0 && (
                      <ul className="list-disc list-inside space-y-1 text-xs text-amber-800 font-medium pl-1">
                        {actionAdvice.map((adv, idx) => (
                          <li key={idx}>{adv}</li>
                        ))}
                      </ul>
                    )}
                    <div className="pt-2 text-xs font-bold text-amber-950 flex flex-wrap items-center gap-2">
                      <span>Kisan Call Centre Toll-Free Helpline:</span>
                      <a href="tel:18001801551" className="underline text-amber-900 font-bold">1800-180-1551</a>
                      <span>(Available daily in Kannada, Hindi & regional languages)</span>
                    </div>
                  </div>
                ) : (
                  /* Two Visually Distinct Cards */
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                    {/* RECOMMENDATION 1: DISEASE-SPECIFIC TREATMENT */}
                    <div className="p-6 rounded-3xl border-2 border-blue-200 bg-gradient-to-b from-blue-50/40 via-white to-blue-50/20 shadow-sm flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1 shadow-2xs">
                            <Pill className="w-3.5 h-3.5" />
                            <span>Recommendation 1: Disease-Specific Treatment</span>
                          </span>
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded-full">
                            {rec1.category}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-lg font-black text-slate-950 font-display">
                            {rec1.productName}
                          </h4>
                          <div className="mt-1 inline-block px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-900 text-xs font-mono font-bold">
                            Active: {rec1.activeIngredient}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-white border border-blue-100 space-y-1.5 shadow-2xs">
                          <strong className="text-xs text-blue-950 block font-bold">
                            🎯 Target Problem: <span className="font-normal text-slate-700">{rec1.targetProblem}</span>
                          </strong>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            <strong>Why Suitable:</strong> {rec1.suitableReason}
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            <strong>How It Works:</strong> {rec1.modeOfAction}
                          </p>
                        </div>

                        {/* Application Instructions */}
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-blue-600" />
                            <span>Authoritative Application Guidance</span>
                          </span>
                          <div className="space-y-1 text-xs text-slate-700">
                            <div><strong>Dosage:</strong> <span className="text-slate-900 font-semibold">{rec1.applicationInstructions?.dosage}</span></div>
                            <div><strong>Timing:</strong> <span>{rec1.applicationInstructions?.timing}</span></div>
                            <div><strong>Technique:</strong> <span>{rec1.applicationInstructions?.technique}</span></div>
                            <div><strong>Weather:</strong> <span>{rec1.applicationInstructions?.weatherRequirement}</span></div>
                          </div>
                        </div>

                        {/* Safety Precautions */}
                        <div className="p-3.5 rounded-2xl bg-red-50/70 border border-red-200/80 space-y-1.5">
                          <span className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-red-600" />
                            <span>Farmer Safety & Environmental Cautions</span>
                          </span>
                          <ul className="list-disc list-inside space-y-1 text-xs text-red-950 font-medium pl-1">
                            {rec1.safetyPrecautions?.map((safe, idx) => (
                              <li key={idx}>{safe}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Source & Verification Date */}
                      <div className="pt-3 border-t border-blue-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Source: <strong>{rec1.sourceReference?.authority}</strong></span>
                        <span className="text-blue-700 font-semibold">Verified: {rec1.sourceReference?.verificationDate}</span>
                      </div>
                    </div>

                    {/* RECOMMENDATION 2: COMPLEMENTARY MANAGEMENT / BIO-AGENT / RESISTANCE */}
                    <div className="p-6 rounded-3xl border-2 border-emerald-200 bg-gradient-to-b from-emerald-50/40 via-white to-emerald-50/20 shadow-sm flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1 shadow-2xs">
                            <Leaf className="w-3.5 h-3.5" />
                            <span>Recommendation 2: Complementary Disease Management</span>
                          </span>
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                            {rec2.category}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-lg font-black text-slate-950 font-display">
                            {rec2.productName}
                          </h4>
                          <div className="mt-1 inline-block px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-xs font-mono font-bold">
                            Active: {rec2.activeIngredient}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-white border border-emerald-100 space-y-1.5 shadow-2xs">
                          <strong className="text-xs text-emerald-950 block font-bold">
                            🎯 Target Problem: <span className="font-normal text-slate-700">{rec2.targetProblem}</span>
                          </strong>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            <strong>Why Suitable:</strong> {rec2.suitableReason}
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            <strong>How It Works:</strong> {rec2.modeOfAction}
                          </p>
                        </div>

                        {/* Application Instructions */}
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Authoritative Application Guidance</span>
                          </span>
                          <div className="space-y-1 text-xs text-slate-700">
                            <div><strong>Dosage:</strong> <span className="text-slate-900 font-semibold">{rec2.applicationInstructions?.dosage}</span></div>
                            <div><strong>Timing:</strong> <span>{rec2.applicationInstructions?.timing}</span></div>
                            <div><strong>Technique:</strong> <span>{rec2.applicationInstructions?.technique}</span></div>
                            <div><strong>Weather:</strong> <span>{rec2.applicationInstructions?.weatherRequirement}</span></div>
                          </div>
                        </div>

                        {/* Safety Precautions */}
                        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5">
                          <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Safety & Bio-Preservation Guidance</span>
                          </span>
                          <ul className="list-disc list-inside space-y-1 text-xs text-emerald-950 font-medium pl-1">
                            {rec2.safetyPrecautions?.map((safe, idx) => (
                              <li key={idx}>{safe}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Source & Verification Date */}
                      <div className="pt-3 border-t border-emerald-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Source: <strong>{rec2.sourceReference?.authority}</strong></span>
                        <span className="text-emerald-700 font-semibold">Verified: {rec2.sourceReference?.verificationDate}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Biological Disease Explanation Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <BookOpen className="w-5 h-5 text-agri-600" />
                  <h3 className="text-lg sm:text-xl font-bold text-slate-950 font-display">
                    Pathology Overview & Agronomic Explanation
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {prescription?.diseaseExplanation || `Symptoms on this ${displayCrop} crop correspond to ${displayDiseaseName} with ${displaySeverity} severity. Prompt sanitation and targeted biological balancing are advised to prevent yield attrition.`}
                </p>
              </div>

              {/* Dynamic Tailoring Controls for Kisan */}
              <div className="bg-gradient-to-r from-agri-50 to-emerald-50 rounded-3xl p-5 border border-agri-200/80 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-agri-800 uppercase tracking-wider">
                    Tailor Prescription on the Fly
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    Adjust Stage & Soil to Refresh Nutrient Recommendations:
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <select
                    value={growthStage}
                    onChange={(e) => setGrowthStage(e.target.value)}
                    className="text-xs font-bold py-2 px-3 rounded-xl border border-agri-300 bg-white text-agri-950 shadow-2xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  >
                    {GROWTH_STAGES.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>

                  <select
                    value={soilCondition}
                    onChange={(e) => setSoilCondition(e.target.value)}
                    className="text-xs font-bold py-2 px-3 rounded-xl border border-agri-300 bg-white text-agri-950 shadow-2xs focus:ring-2 focus:ring-agri-500 focus:outline-none"
                  >
                    {SOIL_TYPES.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 1. Nutrient & Fertilizer Management Section */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Droplets className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-950 font-display">
                      Fertilizer & Nutrient Prescription ({growthStage} Stage • {soilCondition})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Scientifically calculated nutrient adjustments to suppress pathogen vigor and reinforce plant immunity.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(prescription?.fertilizerManagement?.nutrientAdjustments || [
                    {
                      action: 'HALT SYNTHETIC UREA TOP-DRESSING',
                      reason: 'Excess free nitrogen increases leaf tissue softness, accelerating disease spread.',
                      dosage: 'Pause urea until active lesions dry.'
                    },
                    {
                      action: 'APPLY POTASH (SOP / MOP) FOR EPIDERMAL THICKENING',
                      reason: 'Potassium hardens cell wall silica layers against hyphal penetration.',
                      dosage: 'Foliar spray Sulphate of Potash (0-0-50) @ 5g/litre water.'
                    }
                  ]).map((item, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="text-xs font-black text-amber-950 tracking-tight font-display">
                          {item.action}
                        </h4>
                      </div>
                      <p className="text-xs text-amber-900 leading-relaxed">
                        <strong>Reason:</strong> {item.reason}
                      </p>
                      <div className="pt-1 text-[11px] font-bold text-amber-800 bg-white/70 p-2 rounded-lg border border-amber-200/60">
                        📋 Recommended Protocol: {item.dosage}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Micronutrients Strip */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-agri-600" />
                    <span>Targeted Micronutrient Boosters</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(prescription?.fertilizerManagement?.micronutrientBoosters || [
                      { nutrient: 'Chelated Zinc (Zn-EDTA 12%)', role: 'Restores leaf auxins', application: '1.0 g / litre water' },
                      { nutrient: 'Soluble Boron (20%)', role: 'Vascular sugar translocation', application: '1.0 g / litre water' },
                      { nutrient: 'Magnesium Sulphate (MgSO4)', role: 'Photosynthesis restoration', application: '4.0 g / litre water' }
                    ]).map((micro, i) => (
                      <div key={i} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <strong className="text-xs text-slate-900 font-bold block">{micro.nutrient}</strong>
                        <p className="text-[11px] text-slate-500">{micro.role}</p>
                        <span className="text-[10px] font-bold text-agri-700 bg-agri-50 px-2 py-0.5 rounded inline-block">
                          {micro.application}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. Treatment Options (Organic vs Chemical Toggle) */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-950 font-display">
                      Curative Protocols & Application Guidelines
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Biological and certified agricultural protocols supported by ICAR and State Agricultural Universities.
                    </p>
                  </div>

                  <div className="flex items-center p-1 bg-slate-100 rounded-2xl w-fit shrink-0">
                    <button
                      onClick={() => setActiveTreatmentTab('organic')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        activeTreatmentTab === 'organic'
                          ? 'bg-white text-emerald-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      🌱 Organic & Biological
                    </button>
                    <button
                      onClick={() => setActiveTreatmentTab('chemical')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        activeTreatmentTab === 'chemical'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      🛡️ Verified Chemical
                    </button>
                  </div>
                </div>

                {activeTreatmentTab === 'organic' ? (
                  <div className="space-y-3">
                    {(prescription?.treatmentProtocols?.organicAlternatives || displayOrganic).map((step, idx) => {
                      const title = step.name || `Step ${idx + 1}`;
                      const prep = step.preparation || (typeof step === 'string' ? step : '');
                      const freq = step.frequency || 'Apply every 7-10 days';

                      return (
                        <div key={idx} className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3.5">
                          <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs">
                            {idx + 1}
                          </span>
                          <div className="space-y-1">
                            <h5 className="text-xs sm:text-sm font-bold text-emerald-950 font-display">
                              {title}
                            </h5>
                            <p className="text-xs text-emerald-900 leading-relaxed font-medium">
                              {prep}
                            </p>
                            {freq && (
                              <span className="inline-block text-[10px] text-emerald-700 bg-white/80 px-2 py-0.5 rounded border border-emerald-200 font-bold">
                                ⏱️ {freq}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(prescription?.treatmentProtocols?.chemicalInterventions?.length > 0
                      ? prescription.treatmentProtocols.chemicalInterventions
                      : displayChemical.map((c, i) => ({ activeIngredient: `Standard ICAR Protocol ${i + 1}`, dosage: c, target: 'Pathogen Suppression' }))
                    ).map((chem, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 flex items-start gap-3.5">
                        <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs">
                          {idx + 1}
                        </span>
                        <div className="space-y-1 flex-1">
                          <h5 className="text-xs sm:text-sm font-bold text-blue-950 font-display">
                            {chem.activeIngredient}
                          </h5>
                          <p className="text-xs text-blue-900 font-semibold">
                            <strong>Dosage:</strong> {chem.dosage}
                          </p>
                          {chem.applicationMethod && (
                            <p className="text-[11px] text-blue-800">
                              <strong>Application:</strong> {chem.applicationMethod}
                            </p>
                          )}
                          {chem.waitingPeriod && (
                            <span className="inline-block text-[10px] text-blue-800 bg-white/80 px-2 py-0.5 rounded border border-blue-200 font-bold">
                              ⏳ Pre-Harvest Interval (PHI): {chem.waitingPeriod}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Application Instructions, Safety & Consultation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Application Instructions */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200 space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <Compass className="w-4 h-4 text-agri-600" />
                    <span>Spraying Windows & Application Instructions</span>
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                    {(prescription?.applicationInstructions || [
                      'Spray early morning (6:30 AM - 9:00 AM) or late afternoon after 4:30 PM.',
                      'Calibrate sprayer for 200 litres water per acre with flat fan nozzles.',
                      'Do not spray if rainfall is forecasted within 4 hours.'
                    ]).map((inst, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-agri-600 shrink-0 mt-0.5" />
                        <span>{inst}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Safety & PPE Precautions */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200 space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <ShieldCheck className="w-4 h-4 text-red-600" />
                    <span>Farmer Safety & Environmental Precautions</span>
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                    {(prescription?.safetyPrecautions || [
                      'Wear protective face mask, rubber gloves, and eye goggles during spraying.',
                      'Keep livestock away from treated plots for 14 days.',
                      'Triple-rinse and safely bury empty pesticide containers away from water bodies.'
                    ]).map((safe, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        <span>{safe}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Expert Consultation Card & Follow-Up Questions */}
              <div className="bg-gradient-to-r from-slate-900 to-agri-950 text-white rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-agri-500/20 text-agri-400 flex items-center justify-center shrink-0 border border-agri-500/30">
                      <HelpCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-base sm:text-lg font-bold font-display">
                        Need On-Field Agronomist Verification?
                      </h4>
                      <p className="text-xs text-slate-300">
                        {prescription?.expertConsultationGuidance?.helpline || 'Kisan Call Centre Toll-Free: 1800-180-1551 (6 AM - 10 PM daily in 22 Indian languages).'}
                      </p>
                    </div>
                  </div>
                  <a
                    href="tel:18001801551"
                    className="px-5 py-3 rounded-2xl bg-agri-500 hover:bg-agri-400 text-slate-950 font-bold text-xs sm:text-sm transition shadow-glow shrink-0 text-center"
                  >
                    Call Kisan Helpline Now
                  </a>
                </div>

                {/* Follow up diagnostic questions */}
                {prescription?.followUpQuestions?.length > 0 && (
                  <div className="space-y-2 pt-1 text-xs">
                    <span className="text-agri-300 font-bold uppercase tracking-wider block">
                      To Refine This Prescription Further, Verify:
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {prescription.followUpQuestions.map((q, i) => (
                        <li key={i} className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300">
                          {q}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: INPUTS & VIDEO MASTERCLASSES */}
          {activeResultTab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
              {/* Products Column */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-agri-600" />
                    <h3 className="font-bold text-base sm:text-lg text-slate-900 font-display">
                      {t('scanner.productsTitle')}
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveTab('products')}
                    className="text-xs font-bold text-agri-700 hover:text-agri-800"
                  >
                    {t('scanner.viewStore')} →
                  </button>
                </div>

                <div className="space-y-3">
                  {(diagnosisResult.recommendedProducts || []).map((prod) => (
                    <div
                      key={prod.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4 hover:border-agri-300 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={prod.image}
                          alt={`${prod.name} certified ${prod.category} product`}
                          className="w-14 h-14 rounded-xl object-contain bg-white border border-slate-200 shrink-0 p-1"
                        />
                        <div className="min-w-0">
                          <h5 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {prod.name}
                          </h5>
                          <p className="text-[11px] text-slate-500 truncate">
                            {prod.activeIngredient}
                          </p>
                          <span className="text-xs sm:text-sm font-bold text-agri-700 mt-0.5 block">
                            ₹{prod.price} <span className="text-[10px] text-slate-400 line-through">₹{prod.originalPrice}</span>
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => addToCart(prod)}
                        className="px-3.5 py-2 rounded-xl bg-agri-600 hover:bg-agri-700 text-white text-xs font-bold transition shrink-0 shadow-sm"
                      >
                        {t('scanner.addToCart')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Video Tutorials Column */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Video className="w-5 h-5 text-rose-600" />
                  <h3 className="font-bold text-base sm:text-lg text-slate-900 font-display">
                    {t('scanner.videosTitle')}
                  </h3>
                </div>

                <div className="space-y-3">
                  {(diagnosisResult.relevantVideos || diagnosisResult.relatedVideos || []).map((vid) => (
                    <div
                      key={vid.id}
                      onClick={() => setActiveVideo(vid)}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-agri-300 transition cursor-pointer group space-y-2"
                    >
                      <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950">
                        <img
                          src={vid.thumbnail || `https://img.youtube.com/vi/${vid.videoId}/hqdefault.jpg`}
                          alt={`${vid.title} - agricultural video masterclass`}
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80";
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300 opacity-80"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-agri-500 text-slate-950 flex items-center justify-center shadow-glow">
                            <Video className="w-5 h-5" />
                          </div>
                        </div>
                        <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                          {vid.duration}
                        </span>
                      </div>

                      <div>
                        <h5 className="text-xs font-bold text-slate-900 group-hover:text-agri-700 transition line-clamp-1">
                          {vid.title}
                        </h5>
                        <p className="text-[11px] text-slate-500 line-clamp-1">
                          {vid.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI Safety & Disclaimer Banner */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-100 border border-slate-300 text-slate-700 text-xs sm:text-sm flex items-start gap-3 leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-agri-700 shrink-0 mt-0.5" />
            <p>
              <strong>{t('scanner.disclaimerTitle')}:</strong> {t('scanner.disclaimerText')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
