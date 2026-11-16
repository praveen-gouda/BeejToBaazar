import express from 'express';
import { 
  KARNATAKA_DISTRICTS, 
  findKarnatakaDistrict, 
  fetchDistrictWeather 
} from '../services/weatherService.js';

const router = express.Router();

// GET /api/weather/districts
// Returns list of all 31 Karnataka districts
router.get('/districts', (req, res) => {
  res.json({
    success: true,
    count: KARNATAKA_DISTRICTS.length,
    state: 'Karnataka',
    districts: KARNATAKA_DISTRICTS
  });
});

// GET /api/weather
// Query params: district (e.g. 'bagalkote', 'belagavi', 'mysuru')
router.get('/', async (req, res) => {
  try {
    const { district: districtQuery } = req.query;
    const targetDistrict = findKarnatakaDistrict(districtQuery);
    const result = await fetchDistrictWeather(targetDistrict);

    res.json({
      success: true,
      district: result.district,
      weather: result.weather,
      isCached: result.isCached,
      lastUpdated: result.lastUpdated,
      source: result.weather.source
    });
  } catch (error) {
    console.error('Weather route error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch Karnataka agro-meteorological weather data.',
      error: error.message
    });
  }
});

export default router;
