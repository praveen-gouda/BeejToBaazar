import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'soilHealthStore.json');

// Verified reference benchmarks (ICAR, WHO, FAO agronomic standards)
const DEFAULT_THRESHOLDS = [
  {
    id: 'thresh-pb-1',
    parameter: 'lead',
    symbol: 'Pb',
    name: 'Lead',
    unit: 'mg/kg (ppm)',
    soil_type: 'All soils',
    crop: 'General agricultural crops',
    threshold: 100.0,
    reference: 'Safe Limit ≤ 100 mg/kg in agricultural soils',
    source: 'ICAR / Central Pollution Control Board (CPCB) & WHO Guidelines',
    last_updated: '2025-01-15'
  },
  {
    id: 'thresh-cd-1',
    parameter: 'cadmium',
    symbol: 'Cd',
    name: 'Cadmium',
    unit: 'mg/kg (ppm)',
    soil_type: 'All soils',
    crop: 'General agricultural crops (esp. leafy vegetables & rice)',
    threshold: 3.0,
    reference: 'Safe Limit ≤ 3.0 mg/kg (Critical phytotoxicity risk > 3 mg/kg)',
    source: 'ICAR / Indian Council of Agricultural Research & FAO',
    last_updated: '2025-01-15'
  },
  {
    id: 'thresh-hg-1',
    parameter: 'mercury',
    symbol: 'Hg',
    name: 'Mercury',
    unit: 'mg/kg (ppm)',
    soil_type: 'All soils',
    crop: 'General agricultural crops',
    threshold: 2.0,
    reference: 'Safe Limit ≤ 2.0 mg/kg in cultivable soil',
    source: 'WHO / European Environmental Agency Guidelines',
    last_updated: '2025-01-15'
  },
  {
    id: 'thresh-cr-1',
    parameter: 'chromium',
    symbol: 'Cr',
    name: 'Chromium',
    unit: 'mg/kg (ppm)',
    soil_type: 'All soils',
    crop: 'General agricultural crops',
    threshold: 100.0,
    reference: 'Safe Limit ≤ 100 mg/kg (Hexavalent Cr(VI) toxicity threshold ≤ 5 mg/kg)',
    source: 'CPCB Industrial Soil Standards & ICAR Agronomy Soil Safety',
    last_updated: '2025-01-15'
  }
];

// Seed assessments for demonstration & history
const SEED_ASSESSMENTS = [
  {
    id: 'soil-asm-101',
    user_id: 'farmer-101',
    soil_image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb228cc?auto=format&fit=crop&w=600&q=80',
    soil_type: 'Black Soil',
    confidence: 0.88,
    crop: 'Cotton',
    previous_crop: 'Soybean',
    water_availability: 'Medium',
    irrigation: 'Drip',
    previous_crop_condition: 'Good',
    fertilizer_history: 'DAP, Organic manure',
    crop_problems: 'No',
    risk_answers: {
      industrialNearby: false,
      miningNearby: false,
      wasteDumping: false,
      pollutedWater: false,
      repeatedFailure: false,
      knownContamination: false
    },
    assessment_type: 'AI preliminary assessment',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_RECOMMENDATIONS = [
  {
    id: 'rec-101-1',
    assessment_id: 'soil-asm-101',
    crop: 'Cotton',
    recommendation_type: 'General Soil Management',
    recommendation: 'Black soils have high moisture-retention and swelling clay minerals. Maintain soil organic matter by incorporating 4-5 tonnes/acre of well-rotted farmyard manure before sowing.',
    source: 'ICAR Cotton Research & Agronomy Best Practices',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'rec-101-2',
    assessment_id: 'soil-asm-101',
    crop: 'Cotton',
    recommendation_type: 'Nutrient Guidance',
    recommendation: 'Follow balanced nutrient management. Avoid excessive nitrogen which causes vegetative lushness and attracts sucking pests. Consider a laboratory soil test before applying high chemical doses.',
    source: 'General recommendation — soil test not available',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'rec-101-3',
    assessment_id: 'soil-asm-101',
    crop: 'Cotton',
    recommendation_type: 'Organic Input Safety',
    recommendation: 'Use only quality-assured organic compost or vermicompost because unverified municipal waste compost can introduce unwanted impurities.',
    source: 'Certified Kisan Advisory',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

class SoilHealthDatabase {
  constructor() {
    this.data = {
      soil_assessments: [],
      soil_reports: [],
      soil_parameters: [],
      heavy_metals: [],
      recommendations: [],
      soil_contamination_thresholds: DEFAULT_THRESHOLDS
    };
    this.init();
  }

  init() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = {
          soil_assessments: parsed.soil_assessments || SEED_ASSESSMENTS,
          soil_reports: parsed.soil_reports || [],
          soil_parameters: parsed.soil_parameters || [],
          heavy_metals: parsed.heavy_metals || [],
          recommendations: parsed.recommendations || SEED_RECOMMENDATIONS,
          soil_contamination_thresholds: parsed.soil_contamination_thresholds?.length
            ? parsed.soil_contamination_thresholds
            : DEFAULT_THRESHOLDS
        };
      } else {
        this.data.soil_assessments = [...SEED_ASSESSMENTS];
        this.data.recommendations = [...SEED_RECOMMENDATIONS];
        this.data.soil_contamination_thresholds = [...DEFAULT_THRESHOLDS];
        this.persist();
      }
    } catch (e) {
      console.error('[SoilHealthDB] Initialization error:', e.message);
      this.data.soil_assessments = [...SEED_ASSESSMENTS];
      this.data.recommendations = [...SEED_RECOMMENDATIONS];
      this.data.soil_contamination_thresholds = [...DEFAULT_THRESHOLDS];
    }
  }

  persist() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      try {
        const tmpFile = path.join(os.tmpdir(), 'soilHealthStore.json');
        fs.writeFileSync(tmpFile, JSON.stringify(this.data, null, 2), 'utf-8');
      } catch {
        // Safe in-memory retention
      }
      console.warn('[SoilHealthDB] Local file is read-only. Data persisted in memory/tmp:', e.message);
    }
  }

  // --- SOIL ASSESSMENTS ---
  createAssessment(assessmentData, recommendationsList = []) {
    const id = `soil-asm-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
    const newAssessment = {
      id,
      user_id: assessmentData.user_id || 'farmer-guest',
      soil_image: assessmentData.soil_image || null,
      soil_type: assessmentData.soil_type || 'Black Soil',
      confidence: assessmentData.confidence !== undefined ? Number(assessmentData.confidence) : 0.85,
      crop: assessmentData.crop || 'Paddy',
      previous_crop: assessmentData.previous_crop || 'None',
      water_availability: assessmentData.water_availability || 'Medium',
      irrigation: assessmentData.irrigation || 'Borewell',
      previous_crop_condition: assessmentData.previous_crop_condition || 'Average',
      fertilizer_history: assessmentData.fertilizer_history || "Don't know",
      crop_problems: assessmentData.crop_problems || 'No',
      risk_answers: assessmentData.risk_answers || {},
      assessment_type: assessmentData.assessment_type || 'AI preliminary assessment',
      created_at: new Date().toISOString()
    };

    this.data.soil_assessments.unshift(newAssessment);

    const savedRecs = [];
    if (Array.isArray(recommendationsList) && recommendationsList.length > 0) {
      recommendationsList.forEach((rec, idx) => {
        const recItem = {
          id: `rec-${Date.now()}-${idx}`,
          assessment_id: id,
          crop: newAssessment.crop,
          recommendation_type: rec.recommendation_type || 'General Soil Management',
          recommendation: rec.recommendation,
          source: rec.source || 'General recommendation — soil test not available',
          created_at: new Date().toISOString()
        };
        this.data.recommendations.unshift(recItem);
        savedRecs.push(recItem);
      });
    }

    this.persist();
    return { ...newAssessment, recommendations: savedRecs };
  }

  getAssessmentById(id) {
    const assessment = this.data.soil_assessments.find(a => a.id === id);
    if (!assessment) return null;
    const recs = this.data.recommendations.filter(r => r.assessment_id === id);
    return { ...assessment, recommendations: recs };
  }

  updateAssessment(id, updates) {
    const idx = this.data.soil_assessments.findIndex(a => a.id === id);
    if (idx === -1) return null;
    this.data.soil_assessments[idx] = {
      ...this.data.soil_assessments[idx],
      ...updates,
      id // preserve ID
    };
    this.persist();
    return this.getAssessmentById(id);
  }

  deleteAssessment(id) {
    const initialLen = this.data.soil_assessments.length;
    this.data.soil_assessments = this.data.soil_assessments.filter(a => a.id !== id);
    this.data.recommendations = this.data.recommendations.filter(r => r.assessment_id !== id);
    this.persist();
    return this.data.soil_assessments.length < initialLen;
  }

  listAssessmentsByUser(userId) {
    const list = this.data.soil_assessments
      .filter(a => !userId || a.user_id === userId || a.user_id === 'farmer-guest' || a.user_id === 'farmer-101')
      .map(a => {
        const recs = this.data.recommendations.filter(r => r.assessment_id === a.id);
        return { ...a, recommendations: recs };
      });
    return list;
  }

  // --- SOIL REPORTS & PARAMETERS ---
  createSoilReport({ user_id, file_url, report_type, parameters = {}, heavy_metals_data = {} }) {
    const reportId = `soil-rep-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
    const newReport = {
      id: reportId,
      user_id: user_id || 'farmer-guest',
      file_url: file_url || null,
      report_type: report_type || 'Laboratory Soil Health Card',
      created_at: new Date().toISOString()
    };
    this.data.soil_reports.unshift(newReport);

    // Soil parameters - preserve missing values as null (Never convert missing to zero)
    const newParams = {
      soil_report_id: reportId,
      organic_carbon: parameters.organic_carbon !== undefined && parameters.organic_carbon !== null && parameters.organic_carbon !== '' ? Number(parameters.organic_carbon) : null,
      ph: parameters.ph !== undefined && parameters.ph !== null && parameters.ph !== '' ? Number(parameters.ph) : null,
      ec: parameters.ec !== undefined && parameters.ec !== null && parameters.ec !== '' ? Number(parameters.ec) : null,
      nitrogen: parameters.nitrogen !== undefined && parameters.nitrogen !== null && parameters.nitrogen !== '' ? Number(parameters.nitrogen) : null,
      phosphorus: parameters.phosphorus !== undefined && parameters.phosphorus !== null && parameters.phosphorus !== '' ? Number(parameters.phosphorus) : null,
      potassium: parameters.potassium !== undefined && parameters.potassium !== null && parameters.potassium !== '' ? Number(parameters.potassium) : null,
      sulphur: parameters.sulphur !== undefined && parameters.sulphur !== null && parameters.sulphur !== '' ? Number(parameters.sulphur) : null,
      zinc: parameters.zinc !== undefined && parameters.zinc !== null && parameters.zinc !== '' ? Number(parameters.zinc) : null,
      iron: parameters.iron !== undefined && parameters.iron !== null && parameters.iron !== '' ? Number(parameters.iron) : null,
      manganese: parameters.manganese !== undefined && parameters.manganese !== null && parameters.manganese !== '' ? Number(parameters.manganese) : null,
      copper: parameters.copper !== undefined && parameters.copper !== null && parameters.copper !== '' ? Number(parameters.copper) : null,
      boron: parameters.boron !== undefined && parameters.boron !== null && parameters.boron !== '' ? Number(parameters.boron) : null
    };
    this.data.soil_parameters.unshift(newParams);

    // Heavy metals - optional laboratory test; preserve null / "not tested"
    const newMetals = {
      soil_report_id: reportId,
      lead: heavy_metals_data.lead !== undefined && heavy_metals_data.lead !== null && heavy_metals_data.lead !== '' ? Number(heavy_metals_data.lead) : null,
      cadmium: heavy_metals_data.cadmium !== undefined && heavy_metals_data.cadmium !== null && heavy_metals_data.cadmium !== '' ? Number(heavy_metals_data.cadmium) : null,
      mercury: heavy_metals_data.mercury !== undefined && heavy_metals_data.mercury !== null && heavy_metals_data.mercury !== '' ? Number(heavy_metals_data.mercury) : null,
      chromium: heavy_metals_data.chromium !== undefined && heavy_metals_data.chromium !== null && heavy_metals_data.chromium !== '' ? Number(heavy_metals_data.chromium) : null
    };
    this.data.heavy_metals.unshift(newMetals);

    this.persist();
    return {
      ...newReport,
      parameters: newParams,
      heavy_metals: newMetals
    };
  }

  getSoilReportById(id) {
    const report = this.data.soil_reports.find(r => r.id === id);
    if (!report) return null;
    const parameters = this.data.soil_parameters.find(p => p.soil_report_id === id) || null;
    const heavy_metals = this.data.heavy_metals.find(h => h.soil_report_id === id) || null;
    return { ...report, parameters, heavy_metals };
  }

  listSoilReportsByUser(userId) {
    return this.data.soil_reports
      .filter(r => !userId || r.user_id === userId || r.user_id === 'farmer-guest' || r.user_id === 'farmer-101')
      .map(r => {
        const parameters = this.data.soil_parameters.find(p => p.soil_report_id === r.id) || null;
        const heavy_metals = this.data.heavy_metals.find(h => h.soil_report_id === r.id) || null;
        return { ...r, parameters, heavy_metals };
      });
  }

  // --- THRESHOLDS ---
  getThresholds() {
    return this.data.soil_contamination_thresholds;
  }
}

export const soilHealthDb = new SoilHealthDatabase();
