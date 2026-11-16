import express from 'express';
import multer from 'multer';
import { soilHealthDb } from '../database/soilHealthDb.js';
import { analyzeSoilImage } from '../services/soilModelService.js';
import { parseSoilReportDocument } from '../services/soilReportParserService.js';
import {
  generatePreliminaryGuidance,
  generateLaboratoryNutrientGuidance,
  screenSoilContaminationRisk,
  evaluateHeavyMetals
} from '../services/soilHealthEngine.js';

const router = express.Router();

// Multer storage for image & report uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB limit
});

/**
 * 1. AI Soil Classification via MobileNetV2 Architecture
 * POST /api/soil-health/analyze-image
 */
router.post('/analyze-image', upload.single('image'), async (req, res) => {
  try {
    const file = req.file;
    const { base64Data, filename } = req.body || {};

    if (!file && !base64Data) {
      return res.status(400).json({
        success: false,
        message: 'No soil image provided. Please capture or upload a clear photo of the soil.'
      });
    }

    const result = await analyzeSoilImage({
      imageBuffer: file ? file.buffer : null,
      base64Data,
      filename: file ? file.originalname : filename
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Required exact output schema format
    return res.json({
      success: true,
      soilType: result.soilType,
      confidence: result.confidence,
      modelType: result.modelType || 'MobileNetV2',
      isLaboratoryTest: false,
      scientificLimitation: result.scientificLimitation,
      description: result.description,
      typicalRegions: result.typicalRegions,
      suitableCrops: result.suitableCrops,
      isMock: result.isMock
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error analyzing image:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze soil image. Please try again.'
    });
  }
});

/**
 * 2. Create Farmer Preliminary Assessment (Level 1)
 * POST /api/soil-health/assessments
 */
router.post('/assessments', (req, res) => {
  try {
    const {
      soil_image,
      soil_type,
      confidence,
      crop,
      previous_crop,
      water_availability,
      irrigation,
      previous_crop_condition,
      fertilizer_history,
      crop_problems,
      risk_answers,
      user_id
    } = req.body;

    if (!soil_type || !crop) {
      return res.status(400).json({
        success: false,
        message: 'Soil type and intended crop are required.'
      });
    }

    // Generate Level 1 Soil Management Guidance
    const recommendations = generatePreliminaryGuidance({
      soilType: soil_type,
      crop,
      waterAvailability: water_availability,
      irrigation,
      previousCrop: previous_crop,
      previousCropCondition: previous_crop_condition,
      fertilizerHistory: fertilizer_history,
      cropProblems: crop_problems,
      riskAnswers: risk_answers
    });

    const savedAssessment = soilHealthDb.createAssessment(
      {
        soil_image,
        soil_type,
        confidence: confidence || 0.87,
        crop,
        previous_crop,
        water_availability,
        irrigation,
        previous_crop_condition,
        fertilizer_history,
        crop_problems,
        risk_answers,
        user_id: user_id || req.headers.authorization?.replace('Bearer ', '')?.split('-')[2] || 'farmer-101',
        assessment_type: 'AI preliminary assessment'
      },
      recommendations
    );

    return res.status(201).json({
      success: true,
      message: 'Soil Health Assessment completed successfully.',
      assessment: savedAssessment
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error creating assessment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error saving soil assessment.'
    });
  }
});

/**
 * 3. Get Assessment Details by ID
 * GET /api/soil-health/assessments/:id
 */
router.get('/assessments/:id', (req, res) => {
  try {
    const assessment = soilHealthDb.getAssessmentById(req.params.id);
    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: 'Soil assessment not found.'
      });
    }
    return res.json({
      success: true,
      assessment
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error fetching assessment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error retrieving soil assessment.'
    });
  }
});

/**
 * 4. Update Assessment by ID
 * PUT /api/soil-health/assessments/:id
 */
router.put('/assessments/:id', (req, res) => {
  try {
    const existing = soilHealthDb.getAssessmentById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Soil assessment not found.'
      });
    }

    const updated = soilHealthDb.updateAssessment(req.params.id, req.body);
    return res.json({
      success: true,
      message: 'Soil assessment updated successfully.',
      assessment: updated
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error updating assessment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating assessment.'
    });
  }
});

/**
 * 5. Delete Assessment by ID
 * DELETE /api/soil-health/assessments/:id
 */
router.delete('/assessments/:id', (req, res) => {
  try {
    const deleted = soilHealthDb.deleteAssessment(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Soil assessment not found.'
      });
    }
    return res.json({
      success: true,
      message: 'Soil assessment deleted successfully.'
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error deleting assessment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting assessment.'
    });
  }
});

/**
 * 6. Upload Soil Report Document (PDF, JPG, PNG) & Extract Parameters
 * POST /api/soil-health/upload-report
 */
router.post('/upload-report', upload.single('reportFile'), (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a Soil Report document (PDF, JPG, JPEG, or PNG).'
      });
    }

    const parseResult = parseSoilReportDocument({
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype
    });

    return res.json(parseResult);
  } catch (error) {
    console.error('[SoilHealthRoutes] Error parsing soil report:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to parse soil report file.'
    });
  }
});

/**
 * 7. Save Verified Soil Report with Parameters & Heavy Metals (Level 2)
 * POST /api/soil-health/reports
 */
router.post('/reports', (req, res) => {
  try {
    const {
      file_url,
      report_type,
      parameters,
      heavy_metals,
      crop,
      soil_type,
      user_id
    } = req.body;

    if (!parameters) {
      return res.status(400).json({
        success: false,
        message: 'Soil report parameters are required.'
      });
    }

    const savedReport = soilHealthDb.createSoilReport({
      user_id: user_id || 'farmer-101',
      file_url,
      report_type,
      parameters,
      heavy_metals_data: heavy_metals || {}
    });

    // Generate precision nutrient guidance
    const nutrientGuidance = generateLaboratoryNutrientGuidance({
      parameters: savedReport.parameters,
      crop: crop || 'General Crop',
      soilType: soil_type || 'Alluvial Soil'
    });

    // Evaluate optional heavy metals against ICAR/WHO thresholds
    const heavyMetalEvaluation = evaluateHeavyMetals(savedReport.heavy_metals);

    return res.status(201).json({
      success: true,
      message: 'Soil Report saved and evaluated successfully.',
      report: savedReport,
      nutrientGuidance,
      heavyMetalEvaluation
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error saving soil report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error saving soil report.'
    });
  }
});

/**
 * 8. Contamination Risk Screening (Level 3)
 * POST /api/soil-health/risk-screen
 */
router.post('/risk-screen', (req, res) => {
  try {
    const { answers } = req.body || {};
    const screening = screenSoilContaminationRisk(answers || {});
    return res.json({
      success: true,
      screening
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error screening contamination risk:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during contamination screening.'
    });
  }
});

/**
 * 9. Get Configurable Verified Contamination Thresholds
 * GET /api/soil-health/thresholds
 */
router.get('/thresholds', (req, res) => {
  try {
    const thresholds = soilHealthDb.getThresholds();
    return res.json({
      success: true,
      count: thresholds.length,
      thresholds
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error fetching thresholds:', error);
    res.status(500).json({
      success: false,
      message: 'Server error retrieving contamination thresholds.'
    });
  }
});

/**
 * 10. Get Soil Health History for Farmer
 * GET /api/soil-health/history
 */
router.get('/history', (req, res) => {
  try {
    const userId = req.query.userId || req.headers.authorization?.replace('Bearer ', '')?.split('-')[2] || 'farmer-101';
    const assessments = soilHealthDb.listAssessmentsByUser(userId);
    const reports = soilHealthDb.listSoilReportsByUser(userId);

    return res.json({
      success: true,
      count: assessments.length,
      assessments,
      reports
    });
  } catch (error) {
    console.error('[SoilHealthRoutes] Error fetching history:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching soil health history.'
    });
  }
});

export default router;
