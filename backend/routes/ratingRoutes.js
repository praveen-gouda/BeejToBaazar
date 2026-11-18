import express from 'express';
import { getRatingSummary, submitRating } from '../services/ratingService.js';

const router = express.Router();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || '127.0.0.1';
}

// GET /api/ratings — Retrieve real rating summary & distribution
router.get('/', async (req, res) => {
  try {
    const data = await getRatingSummary();
    res.json({
      success: true,
      summary: data.summary,
      recentFeedback: data.recentFeedback,
      configured: data.configured
    });
  } catch (error) {
    console.error('[RatingRoute] Error fetching rating summary:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve website ratings.',
      error: error.message
    });
  }
});

// POST /api/ratings — Submit a new rating
router.post('/', async (req, res) => {
  try {
    const { stars, feedback } = req.body || {};
    const clientIp = getClientIp(req);
    const userAgent = req.headers['user-agent'] || '';

    const result = await submitRating({
      stars,
      feedback,
      clientIp,
      userAgent
    });

    res.status(201).json(result);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    if (statusCode >= 500) {
      console.error('[RatingRoute] Error submitting rating:', error);
    }
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to submit rating.'
    });
  }
});

export default router;
