import express from 'express';
import multer from 'multer';
import { diagnoseCropDisease } from '../services/aiService.js';
import { cropDiseases } from '../database/data.js';

const router = express.Router();

// Memory storage for multer
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Get Sample Leaves for instant testing
router.get('/samples', (req, res) => {
  try {
    const samples = cropDiseases.map(d => ({
      id: d.id,
      crop: d.crop,
      diseaseName: d.diseaseName,
      sampleImage: d.sampleImage,
      severity: d.severity,
      isHealthy: d.id === 'healthy-crop-leaf'
    }));
    res.json({ success: true, count: samples.length, samples });
  } catch (error) {
    console.error('Error fetching samples:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve sample leaf data.' });
  }
});

// Run AI Disease Diagnosis on Image Upload, Base64, or Sample
router.post('/diagnose', upload.single('image'), async (req, res) => {
  try {
    const file = req.file;
    const { base64Data, sampleId, cropHint, filename } = req.body || {};

    if (!file && !base64Data && !sampleId) {
      return res.status(400).json({
        success: false,
        status: 'NO_IMAGE_PROVIDED',
        message: 'No leaf image provided. Please upload an image, capture via camera, or pick a sample leaf.'
      });
    }

    const diagnosisResult = await diagnoseCropDisease({
      imageBuffer: file ? file.buffer : null,
      base64Data,
      filename: file ? file.originalname : filename,
      sampleId,
      cropHint
    });

    if (!diagnosisResult.success) {
      return res.json({
        success: false,
        status: diagnosisResult.status || 'ERROR',
        errorType: diagnosisResult.errorType || 'ERROR',
        message: diagnosisResult.message || 'AI diagnosis could not be completed for this image.',
        scanId: diagnosisResult.scanId
      });
    }

    res.json({
      success: true,
      status: diagnosisResult.status || 'CONFIDENT',
      message: 'AI Disease Analysis Complete',
      diagnosis: diagnosisResult
    });
  } catch (error) {
    console.error('Diagnosis route error:', error);
    res.status(500).json({
      success: false,
      status: 'AI_UNAVAILABLE',
      message: 'AI analysis is currently unavailable. Please try again.'
    });
  }
});

export default router;
