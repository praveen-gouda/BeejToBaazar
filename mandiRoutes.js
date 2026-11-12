import express from 'express';
import { mandiPrices } from '../database/data.js';

const router = express.Router();

let priceAlerts = [];

// Get all Mandi Prices with search & filters
router.get('/', (req, res) => {
  try {
    const { search, commodity, state, district } = req.query;
    let filtered = [...mandiPrices];

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(m => 
        m.commodity.toLowerCase().includes(q) ||
        m.market.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.state.toLowerCase().includes(q) ||
        m.variety.toLowerCase().includes(q)
      );
    }

    if (commodity && commodity !== 'All') {
      filtered = filtered.filter(m => m.commodity.toLowerCase().includes(commodity.toLowerCase()));
    }

    if (state && state !== 'All') {
      filtered = filtered.filter(m => m.state.toLowerCase() === state.toLowerCase());
    }

    if (district && district !== 'All') {
      filtered = filtered.filter(m => m.district.toLowerCase() === district.toLowerCase());
    }

    res.json({
      success: true,
      count: filtered.length,
      mandis: filtered,
      states: Array.from(new Set(mandiPrices.map(m => m.state))),
      commodities: Array.from(new Set(mandiPrices.map(m => m.commodity.split(' (')[0])))
    });
  } catch (error) {
    console.error('Mandi fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch Mandi price intelligence.' });
  }
});

// Get single Mandi Price detail & 30-day trend chart data
router.get('/:id', (req, res) => {
  const mandi = mandiPrices.find(m => m.id === req.params.id);
  if (!mandi) {
    return res.status(404).json({ success: false, message: 'Mandi record not found.' });
  }
  res.json({ success: true, mandi });
});

// Set Mandi Price Alert
router.post('/alerts', (req, res) => {
  try {
    const { farmerMobile, commodity, targetPrice, condition } = req.body;

    if (!farmerMobile || !commodity || !targetPrice) {
      return res.status(400).json({ success: false, message: 'Mobile Number, Commodity, and Target Price are required.' });
    }

    const alert = {
      id: `alert-${Date.now()}`,
      farmerMobile,
      commodity,
      targetPrice: Number(targetPrice),
      condition: condition || 'above', // 'above' or 'below'
      status: 'Active',
      createdAt: new Date().toISOString()
    };

    priceAlerts.push(alert);

    res.status(201).json({
      success: true,
      message: `Price alert activated! You will receive WhatsApp & SMS notification when ${commodity} touches ₹${targetPrice}/Qtl.`,
      alert
    });
  } catch (error) {
    console.error('Alert error:', error);
    res.status(500).json({ success: false, message: 'Failed to create price alert.' });
  }
});

export default router;
