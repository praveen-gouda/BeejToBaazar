import express from 'express';
import { 
  getLiveMandiPrices, 
  compareCommodityAcrossMarkets,
  registerPriceAlert
} from '../services/mandiService.js';

const router = express.Router();

// GET /api/mandi
// Get all Mandi Prices with real-time filters and official Karnataka AGMARKNET data
router.get('/', async (req, res) => {
  try {
    const { search, commodity, district, market } = req.query;
    const result = await getLiveMandiPrices({ search, commodity, district, market });

    res.json(result);
  } catch (error) {
    console.error('Mandi fetch error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch Karnataka Mandi market price data.',
      error: error.message 
    });
  }
});

// GET /api/mandi/compare
// Compare commodity modal prices across available Karnataka APMC markets
router.get('/compare', async (req, res) => {
  try {
    const { commodity } = req.query;
    if (!commodity) {
      return res.status(400).json({ success: false, message: 'Please specify a commodity to compare.' });
    }
    const comparison = await compareCommodityAcrossMarkets(commodity);
    res.json({ success: true, comparison });
  } catch (error) {
    console.error('Mandi comparison error:', error);
    res.status(500).json({ success: false, message: 'Failed to compare market prices.' });
  }
});

// POST /api/mandi/alerts
// Set Mandi Price Alert for farmers
router.post('/alerts', (req, res) => {
  try {
    const { farmerMobile, commodity, targetPrice, condition } = req.body;

    if (!farmerMobile || !commodity || !targetPrice) {
      return res.status(400).json({ 
        success: false, 
        message: 'Mobile Number, Commodity, and Target Price are required.' 
      });
    }

    const alert = registerPriceAlert({
      farmerMobile,
      commodity,
      targetPrice,
      condition
    });

    res.status(201).json({
      success: true,
      message: `Price alert activated for ${commodity} at ₹${targetPrice}/Qtl.`,
      alert
    });
  } catch (error) {
    console.error('Alert error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to create price alert.' });
  }
});

export default router;
