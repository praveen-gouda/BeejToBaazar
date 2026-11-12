import express from 'express';
import { weatherData } from '../database/data.js';

const router = express.Router();

// Regional weather variations
const cityWeatherMap = {
  'nashik': { location: 'Nashik, Maharashtra', temp: 28, humidity: 65, cond: 'Partly Cloudy', rain: 20 },
  'punjab': { location: 'Ludhiana, Punjab', temp: 31, humidity: 55, cond: 'Clear Sky', rain: 10 },
  'amritsar': { location: 'Amritsar, Punjab', temp: 30, humidity: 58, cond: 'Clear Sky', rain: 15 },
  'sehore': { location: 'Sehore, Madhya Pradesh', temp: 29, humidity: 60, cond: 'Scattered Sun', rain: 25 },
  'kolar': { location: 'Kolar, Karnataka', temp: 27, humidity: 70, cond: 'Light Breeze', rain: 35 },
  'agra': { location: 'Agra, Uttar Pradesh', temp: 32, humidity: 50, cond: 'Sunny', rain: 5 },
  'rajkot': { location: 'Rajkot, Gujarat', temp: 33, humidity: 62, cond: 'Sunny & Humid', rain: 10 },
  'nizamabad': { location: 'Nizamabad, Telangana', temp: 30, humidity: 68, cond: 'Partly Cloudy', rain: 30 }
};

// Get current weather & agro-climatic advisories
router.get('/', (req, res) => {
  try {
    const { district, state } = req.query;
    let baseData = JSON.parse(JSON.stringify(weatherData));

    if (district || state) {
      const key = (district || state).toLowerCase().trim();
      const matchKey = Object.keys(cityWeatherMap).find(k => key.includes(k));
      if (matchKey) {
        const custom = cityWeatherMap[matchKey];
        baseData.current.location = custom.location;
        baseData.current.temperature = custom.temp;
        baseData.current.humidity = custom.humidity;
        baseData.current.condition = custom.cond;
        baseData.current.precipitationChance = custom.rain;
      }
    }

    res.json({ success: true, weather: baseData });
  } catch (error) {
    console.error('Weather error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch agro-weather advisories.' });
  }
});

export default router;
