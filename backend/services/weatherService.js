// Karnataka 31 Districts Real-Time Agricultural Weather Service
// Powered by Open-Meteo High-Resolution Meteorological & Soil APIs

export const KARNATAKA_DISTRICTS = [
  { id: 'bagalkote', name: 'Bagalkote', lat: 16.1817, lon: 75.6958, zone: 'Northern Dry Zone' },
  { id: 'ballari', name: 'Ballari', lat: 15.1394, lon: 76.9214, zone: 'Eastern Dry Zone' },
  { id: 'belagavi', name: 'Belagavi', lat: 15.8497, lon: 74.4977, zone: 'Northern Transition Zone' },
  { id: 'bengaluru_rural', name: 'Bengaluru Rural', lat: 13.2257, lon: 77.5750, zone: 'Eastern Dry Zone' },
  { id: 'bengaluru_urban', name: 'Bengaluru Urban', lat: 12.9716, lon: 77.5946, zone: 'Southern Dry Zone' },
  { id: 'bidar', name: 'Bidar', lat: 17.9104, lon: 77.5199, zone: 'Northern Dry Zone' },
  { id: 'chamarajanagar', name: 'Chamarajanagar', lat: 11.9261, lon: 76.9437, zone: 'Southern Dry Zone' },
  { id: 'chikkaballapur', name: 'Chikkaballapur', lat: 13.4325, lon: 77.7275, zone: 'Eastern Dry Zone' },
  { id: 'chikkamagaluru', name: 'Chikkamagaluru', lat: 13.3161, lon: 75.7720, zone: 'Hill Zone / Malnad' },
  { id: 'chitradurga', name: 'Chitradurga', lat: 14.2251, lon: 76.3980, zone: 'Central Dry Zone' },
  { id: 'dakshina_kannada', name: 'Dakshina Kannada', lat: 12.8703, lon: 74.8806, zone: 'Coastal Zone' },
  { id: 'davanagere', name: 'Davanagere', lat: 14.4644, lon: 75.9218, zone: 'Central Dry Zone' },
  { id: 'dharwad', name: 'Dharwad', lat: 15.4589, lon: 75.0078, zone: 'Northern Transition Zone' },
  { id: 'gadag', name: 'Gadag', lat: 15.4167, lon: 75.6333, zone: 'Northern Dry Zone' },
  { id: 'hassan', name: 'Hassan', lat: 13.0033, lon: 76.1004, zone: 'Southern Transition Zone' },
  { id: 'haveri', name: 'Haveri', lat: 14.7954, lon: 75.3991, zone: 'Northern Transition Zone' },
  { id: 'kalaburagi', name: 'Kalaburagi', lat: 17.3297, lon: 76.8343, zone: 'North Eastern Dry Zone' },
  { id: 'kodagu', name: 'Kodagu', lat: 12.4244, lon: 75.7382, zone: 'Hill Zone / Malnad' },
  { id: 'kolar', name: 'Kolar', lat: 13.1367, lon: 78.1347, zone: 'Eastern Dry Zone' },
  { id: 'koppal', name: 'Koppal', lat: 15.3467, lon: 76.1554, zone: 'Northern Dry Zone' },
  { id: 'mandya', name: 'Mandya', lat: 12.5218, lon: 76.8951, zone: 'Southern Dry Zone' },
  { id: 'mysuru', name: 'Mysuru', lat: 12.2958, lon: 76.6394, zone: 'Southern Dry Zone' },
  { id: 'raichur', name: 'Raichur', lat: 16.2076, lon: 77.3463, zone: 'North Eastern Dry Zone' },
  { id: 'ramanagara', name: 'Ramanagara', lat: 12.7150, lon: 77.2810, zone: 'Southern Dry Zone' },
  { id: 'shivamogga', name: 'Shivamogga', lat: 13.9299, lon: 75.5681, zone: 'Southern Transition Zone' },
  { id: 'tumakuru', name: 'Tumakuru', lat: 13.3409, lon: 77.1010, zone: 'Central Dry Zone' },
  { id: 'udupi', name: 'Udupi', lat: 13.3409, lon: 74.7421, zone: 'Coastal Zone' },
  { id: 'uttara_kannada', name: 'Uttara Kannada', lat: 14.8185, lon: 74.1350, zone: 'Coastal & Hill Zone' },
  { id: 'vijayapura', name: 'Vijayapura', lat: 16.8302, lon: 75.7100, zone: 'Northern Dry Zone' },
  { id: 'vijayanagara', name: 'Vijayanagara', lat: 15.2689, lon: 76.3909, zone: 'Central Dry Zone' },
  { id: 'yadgir', name: 'Yadgir', lat: 16.7644, lon: 77.1378, zone: 'North Eastern Dry Zone' }
];

const WEATHER_CACHE_TTL_MS = Number(process.env.WEATHER_CACHE_TTL_MS) || 10 * 60 * 1000; // 10 minutes
const weatherCache = new Map();

// Helper: Convert degrees to compass direction
export function degToCompass(num) {
  if (num === null || num === undefined || isNaN(num)) return 'Variable';
  const val = Math.floor((num / 22.5) + 0.5);
  const arr = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return arr[val % 16];
}

// Helper: WMO weather condition mapping
export function parseWmoCode(code) {
  const c = Number(code);
  switch (c) {
    case 0:
      return { condition: 'Clear Sky', icon: 'Sun' };
    case 1:
      return { condition: 'Mainly Clear', icon: 'Sun' };
    case 2:
      return { condition: 'Partly Cloudy', icon: 'CloudSun' };
    case 3:
      return { condition: 'Overcast', icon: 'Cloud' };
    case 45:
    case 48:
      return { condition: 'Fog & Mist', icon: 'CloudFog' };
    case 51:
      return { condition: 'Light Drizzle', icon: 'CloudDrizzle' };
    case 53:
      return { condition: 'Moderate Drizzle', icon: 'CloudDrizzle' };
    case 55:
      return { condition: 'Dense Drizzle', icon: 'CloudDrizzle' };
    case 56:
    case 57:
      return { condition: 'Freezing Drizzle', icon: 'CloudDrizzle' };
    case 61:
      return { condition: 'Slight Rain', icon: 'CloudRain' };
    case 63:
      return { condition: 'Moderate Rain', icon: 'CloudRain' };
    case 65:
      return { condition: 'Heavy Rain Showers', icon: 'CloudRain' };
    case 66:
    case 67:
      return { condition: 'Freezing Rain', icon: 'CloudRain' };
    case 71:
    case 73:
    case 75:
      return { condition: 'Snowfall', icon: 'CloudSnow' };
    case 80:
      return { condition: 'Scattered Showers', icon: 'CloudRain' };
    case 81:
      return { condition: 'Moderate Showers', icon: 'CloudRain' };
    case 82:
      return { condition: 'Violent Showers', icon: 'CloudRain' };
    case 95:
      return { condition: 'Thunderstorm', icon: 'AlertTriangle' };
    case 96:
    case 99:
      return { condition: 'Severe Thunderstorm with Hail', icon: 'AlertTriangle' };
    default:
      return { condition: 'Partly Cloudy', icon: 'CloudSun' };
  }
}

// Generate conservative agricultural advisories based strictly on observed meteorological variables
export function generateFarmingAdvisories({
  temperature,
  feelsLike,
  humidity,
  windSpeed,
  rainChance,
  precipitation,
  soilMoisture0_1,
  soilTemp0cm
}) {
  const advisories = [];

  // 1. Rainfall Expectation & Immediate Farm Impact
  if (precipitation > 2.0 || rainChance >= 60) {
    advisories.push({
      category: 'Precipitation Alert',
      title: 'Rainfall Expected in District',
      status: 'Rain Event',
      type: 'warning',
      recommendation: `High precipitation probability (${rainChance}% with ${precipitation} mm rainfall). Field operations may be disrupted. Secure harvested grain and clear drainage channels to prevent water stagnation.`
    });
  } else if (rainChance >= 30) {
    advisories.push({
      category: 'Precipitation Alert',
      title: 'Scattered Showers Possible',
      status: 'Moderate Chance',
      type: 'info',
      recommendation: `Precipitation chance is ${rainChance}%. Keep harvested produce under cover and monitor local cloud movements before scheduling open-air drying.`
    });
  } else {
    advisories.push({
      category: 'Precipitation Alert',
      title: 'Dry Weather Prevailing',
      status: 'Low Rain Risk',
      type: 'success',
      recommendation: `Rain probability is low (${rainChance}%). Favorable for outdoor harvesting, thrashing, and crop transport.`
    });
  }

  // 2. Spraying Suitability Window
  if (windSpeed <= 15 && rainChance <= 20) {
    advisories.push({
      category: 'Spraying Window',
      title: 'Favorable Spraying Conditions',
      status: 'Optimal Window',
      type: 'success',
      recommendation: `Wind speed is safe at ${windSpeed} km/h (below 15 km/h threshold) with low rain risk (${rainChance}%). Suitable window for foliar nutrient sprays, bio-pesticides, and crop protection treatments.`
    });
  } else if (windSpeed > 15) {
    advisories.push({
      category: 'Spraying Window',
      title: 'High Wind Spray Drift Warning',
      status: 'Postpone Spraying',
      type: 'warning',
      recommendation: `Wind speed is elevated at ${windSpeed} km/h. Avoid foliar chemical sprays due to high drift risk and off-target pesticide loss.`
    });
  } else {
    advisories.push({
      category: 'Spraying Window',
      title: 'Rain Wash-off Caution',
      status: 'Wait for Dry Spells',
      type: 'warning',
      recommendation: `Rain probability of ${rainChance}% creates high risk of pesticide wash-off. Postpone applications until leaves can stay dry for at least 4-6 hours.`
    });
  }

  // 3. Irrigation Schedule & Soil Moisture
  if (rainChance >= 50 || precipitation > 1.0) {
    advisories.push({
      category: 'Irrigation Guidance',
      title: 'Postpone Scheduled Irrigation',
      status: 'Rain Adequate',
      type: 'info',
      recommendation: 'Upcoming rainfall is expected to meet immediate crop water requirements. Pause tube-well and drip irrigation cycles to save electricity and prevent root waterlogging.'
    });
  } else if (typeof soilMoisture0_1 === 'number' && soilMoisture0_1 < 0.15) {
    advisories.push({
      category: 'Irrigation Guidance',
      title: 'Low Soil Moisture - Irrigation Recommended',
      status: 'Moisture Deficit',
      type: 'warning',
      recommendation: `Topsoil moisture is low (${(soilMoisture0_1 * 100).toFixed(1)}%). Apply light drip or furrow irrigation, preferably in the late afternoon to minimize evaporation losses.`
    });
  } else if (temperature >= 33) {
    advisories.push({
      category: 'Irrigation Guidance',
      title: 'High Evapotranspiration Rate',
      status: 'Irrigate Evening',
      type: 'info',
      recommendation: `High ambient temperature (${temperature}°C). Schedule drip irrigation during cool morning or evening hours to maintain root zone turgidity.`
    });
  } else {
    advisories.push({
      category: 'Irrigation Guidance',
      title: 'Normal Soil Moisture Balance',
      status: 'Maintain Routine',
      type: 'success',
      recommendation: 'Soil moisture and atmospheric demand are currently balanced. Maintain standard irrigation intervals suited to your crop growth stage.'
    });
  }

  // 4. Crop Thermal Stress Warning
  if (temperature >= 35) {
    advisories.push({
      category: 'Thermal Stress',
      title: 'High Temperature Stress Alert',
      status: 'Heat Caution',
      type: 'danger',
      recommendation: `Current temperature reached ${temperature}°C. Sensitive crops like tomato, chilli, and vegetables may experience flower drop. Consider protective shading or micro-sprinkler misting if available.`
    });
  }

  // 5. Heavy Wind or Storm Impact
  if (windSpeed >= 25) {
    advisories.push({
      category: 'Severe Weather',
      title: 'Gusty Winds / Lodging Risk',
      status: 'Structural Alert',
      type: 'danger',
      recommendation: `Wind speed is high at ${windSpeed} km/h. Inspect banana, sugarcane, and tall standing crops for lodging risk. Ensure polyhouses and nursery nets are firmly anchored.`
    });
  }

  return advisories;
}

// Helper: Day label
function getDayLabel(dateStr, index) {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const d = new Date(dateStr);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[d.getDay()] || `Day ${index + 1}`;
}

// Find district by identifier or name
export function findKarnatakaDistrict(districtQuery) {
  if (!districtQuery) return KARNATAKA_DISTRICTS[4]; // Default to Bengaluru Urban
  const clean = districtQuery.toLowerCase().replace(/[^a-z0-9]/g, '');

  const matched = KARNATAKA_DISTRICTS.find(d => {
    const dClean = d.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const idClean = d.id.toLowerCase().replace(/[^a-z0-9]/g, '');
    return dClean === clean || idClean === clean || dClean.includes(clean) || clean.includes(dClean);
  });

  return matched || KARNATAKA_DISTRICTS[4];
}

// Fetch live weather data from Open-Meteo for a specific district
export async function fetchDistrictWeather(districtObj) {
  const district = districtObj || KARNATAKA_DISTRICTS[4];
  const cacheKey = district.id;
  const now = Date.now();

  const cached = weatherCache.get(cacheKey);
  if (cached && (now - cached.timestamp < WEATHER_CACHE_TTL_MS)) {
    return {
      district,
      weather: cached.data,
      isCached: true,
      lastUpdated: cached.lastUpdated
    };
  }

  const endpoint = new URL('https://api.open-meteo.com/v1/forecast');
  endpoint.searchParams.set('latitude', String(district.lat));
  endpoint.searchParams.set('longitude', String(district.lon));
  
  // Current variables
  endpoint.searchParams.set('current', [
    'temperature_2m',
    'apparent_temperature',
    'precipitation',
    'rain',
    'snowfall',
    'weather_code',
    'wind_speed_10m',
    'wind_direction_10m',
    'relative_humidity_2m',
    'cloud_cover'
  ].join(','));

  // Hourly variables (Next 24 hours)
  endpoint.searchParams.set('hourly', [
    'temperature_2m',
    'apparent_temperature',
    'precipitation_probability',
    'precipitation',
    'rain',
    'snowfall',
    'weather_code',
    'wind_speed_10m',
    'wind_direction_10m',
    'cloud_cover',
    'relative_humidity_2m',
    'evapotranspiration',
    'visibility',
    'soil_temperature_0cm',
    'soil_temperature_6cm',
    'soil_temperature_18cm',
    'soil_temperature_54cm',
    'soil_moisture_0_to_1cm',
    'soil_moisture_1_to_3cm',
    'soil_moisture_3_to_9cm',
    'soil_moisture_9_to_27cm',
    'soil_moisture_27_to_81cm'
  ].join(','));

  // Daily variables (7 days)
  endpoint.searchParams.set('daily', [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'apparent_temperature_max',
    'apparent_temperature_min',
    'precipitation_sum',
    'rain_sum',
    'precipitation_probability_max',
    'wind_speed_10m_max'
  ].join(','));

  endpoint.searchParams.set('timezone', 'Asia/Kolkata');
  endpoint.searchParams.set('forecast_days', '7');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  let data;
  try {
    const res = await fetch(endpoint.toString(), { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Open-Meteo returned status ${res.status}`);
    }
    data = await res.json();
  } finally {
    clearTimeout(timeout);
  }

  const cur = data.current || {};
  const hourly = data.hourly || {};
  const daily = data.daily || {};

  const currentWmo = parseWmoCode(cur.weather_code);
  const temp = Math.round(cur.temperature_2m ?? 0);
  const feelsLike = Math.round(cur.apparent_temperature ?? temp);
  const humidity = Math.round(cur.relative_humidity_2m ?? 0);
  const windSpeed = Math.round(cur.wind_speed_10m ?? 0);
  const windDir = degToCompass(cur.wind_direction_10m);
  const cloudCover = Math.round(cur.cloud_cover ?? 0);
  const precipitation = cur.precipitation ?? 0;
  const rain = cur.rain ?? 0;

  // Extract next 24 hours forecast
  const nowIso = cur.time ? new Date(cur.time).getTime() : Date.now();
  const hourlyList = [];
  const times = hourly.time || [];
  
  for (let i = 0; i < times.length && hourlyList.length < 24; i++) {
    const itemTime = new Date(times[i]).getTime();
    if (itemTime >= nowIso - 3600000) { // from current hour onwards
      const hDate = new Date(times[i]);
      const hourLabel = hDate.toLocaleTimeString('en-IN', { hour: 'numeric', hour12: true, timeZone: 'Asia/Kolkata' });
      const wmo = parseWmoCode(hourly.weather_code?.[i]);

      hourlyList.push({
        time: times[i],
        hourLabel,
        temperature: Math.round(hourly.temperature_2m?.[i] ?? 0),
        feelsLike: Math.round(hourly.apparent_temperature?.[i] ?? 0),
        rainChance: Math.round(hourly.precipitation_probability?.[i] ?? 0),
        precipitation: hourly.precipitation?.[i] ?? 0,
        condition: wmo.condition,
        icon: wmo.icon,
        windSpeed: Math.round(hourly.wind_speed_10m?.[i] ?? 0),
        humidity: Math.round(hourly.relative_humidity_2m?.[i] ?? 0),
        cloudCover: Math.round(hourly.cloud_cover?.[i] ?? 0),
        soilTemp0cm: hourly.soil_temperature_0cm?.[i] !== undefined ? Number(hourly.soil_temperature_0cm[i].toFixed(1)) : null,
        soilMoisture0_1: hourly.soil_moisture_0_to_1cm?.[i] !== undefined ? Number(hourly.soil_moisture_0_to_1cm[i].toFixed(3)) : null
      });
    }
  }

  // Extract 7-day daily forecast
  const dailyList = (daily.time || []).map((dateStr, idx) => {
    const code = daily.weather_code?.[idx] ?? 0;
    const parsed = parseWmoCode(code);
    const rainChance = Math.round(daily.precipitation_probability_max?.[idx] ?? 0);
    const tempMax = Math.round(daily.temperature_2m_max?.[idx] ?? temp);
    const tempMin = Math.round(daily.temperature_2m_min?.[idx] ?? (temp - 5));

    const advisory = rainChance > 50
      ? 'Postpone pesticide spraying; check field drains'
      : rainChance > 30
      ? 'Foliar nutrient spray recommended; light shower risk'
      : tempMax > 34
      ? 'Apply organic mulch to reduce soil moisture evaporation'
      : 'Ideal conditions for field plowing, spraying and harvesting';

    return {
      date: dateStr,
      day: getDayLabel(dateStr, idx),
      tempMax,
      tempMin,
      condition: parsed.condition,
      icon: parsed.icon,
      rainChance,
      advisory,
      precipitationSum: daily.precipitation_sum?.[idx] ?? 0,
      windSpeedMax: Math.round(daily.wind_speed_10m_max?.[idx] ?? windSpeed)
    };
  });

  // Current Soil Profile
  const currentSoilTemp0 = hourly.soil_temperature_0cm?.[0] !== undefined ? Number(hourly.soil_temperature_0cm[0].toFixed(1)) : null;
  const currentSoilTemp6 = hourly.soil_temperature_6cm?.[0] !== undefined ? Number(hourly.soil_temperature_6cm[0].toFixed(1)) : null;
  const currentSoilTemp18 = hourly.soil_temperature_18cm?.[0] !== undefined ? Number(hourly.soil_temperature_18cm[0].toFixed(1)) : null;
  const currentSoilTemp54 = hourly.soil_temperature_54cm?.[0] !== undefined ? Number(hourly.soil_temperature_54cm[0].toFixed(1)) : null;

  const currentSoilMoisture0_1 = hourly.soil_moisture_0_to_1cm?.[0] !== undefined ? Number(hourly.soil_moisture_0_to_1cm[0].toFixed(3)) : null;
  const currentSoilMoisture1_3 = hourly.soil_moisture_1_to_3cm?.[0] !== undefined ? Number(hourly.soil_moisture_1_to_3cm[0].toFixed(3)) : null;
  const currentSoilMoisture3_9 = hourly.soil_moisture_3_to_9cm?.[0] !== undefined ? Number(hourly.soil_moisture_3_to_9cm[0].toFixed(3)) : null;
  const currentSoilMoisture9_27 = hourly.soil_moisture_9_to_27cm?.[0] !== undefined ? Number(hourly.soil_moisture_9_to_27cm[0].toFixed(3)) : null;
  const currentSoilMoisture27_81 = hourly.soil_moisture_27_to_81cm?.[0] !== undefined ? Number(hourly.soil_moisture_27_to_81cm[0].toFixed(3)) : null;

  const soilProfile = {
    temperature: {
      depth0cm: currentSoilTemp0,
      depth6cm: currentSoilTemp6,
      depth18cm: currentSoilTemp18,
      depth54cm: currentSoilTemp54,
      unit: '°C'
    },
    moisture: {
      depth0_1cm: currentSoilMoisture0_1,
      depth1_3cm: currentSoilMoisture1_3,
      depth3_9cm: currentSoilMoisture3_9,
      depth9_27cm: currentSoilMoisture9_27,
      depth27_81cm: currentSoilMoisture27_81,
      unit: 'm³/m³ (Volumetric Water Content)',
      status: currentSoilMoisture0_1 === null ? 'Sensor pending' : (
        currentSoilMoisture0_1 < 0.15 ? 'Dry Topsoil (Irrigation Needed)' :
        currentSoilMoisture0_1 > 0.35 ? 'Moist / Wet Topsoil (Adequate Water)' :
        'Optimal Root-Zone Moisture'
      )
    }
  };

  const rainChanceCurrent = dailyList[0]?.rainChance ?? (precipitation > 0 ? 80 : 10);

  // Farming Advisories
  const rawAdvisories = generateFarmingAdvisories({
    temperature: temp,
    feelsLike,
    humidity,
    windSpeed,
    rainChance: rainChanceCurrent,
    precipitation,
    soilMoisture0_1: currentSoilMoisture0_1,
    soilTemp0cm: currentSoilTemp0
  });

  const farmingAdvisories = rawAdvisories.map(a => ({
    ...a,
    description: a.description || a.recommendation,
    recommendation: a.recommendation || a.description
  }));

  const nowFormatted = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata'
  });

  const weatherResult = {
    district: {
      id: district.id,
      name: district.name,
      state: 'Karnataka',
      coordinates: { lat: district.lat, lon: district.lon },
      zone: district.zone
    },
    current: {
      location: `${district.name}, Karnataka`,
      temperature: temp,
      feelsLike,
      condition: currentWmo.condition,
      icon: currentWmo.icon,
      weatherCode: cur.weather_code,
      humidity,
      windSpeed,
      windDirection: windDir,
      cloudCover,
      precipitation,
      rain,
      rainChance: rainChanceCurrent,
      precipitationChance: rainChanceCurrent,
      uvIndex: '6 (Moderate)',
      soilMoisture: soilProfile.moisture.status,
      dewPoint: `${Math.round(temp - ((100 - humidity) / 5))}°C`,
      lastUpdated: nowFormatted,
      lastUpdatedTime: nowFormatted,
      timezone: 'Asia/Kolkata'
    },
    soilProfile,
    hourlyForecast: hourlyList,
    dailyForecast: dailyList,
    forecast7Days: dailyList,
    farmingAdvisories,
    farmingAdvisory: farmingAdvisories,
    source: 'Open-Meteo High-Resolution Agricultural Weather (Live)',
    dataSource: 'https://api.open-meteo.com/v1/forecast',
    isLive: true
  };

  weatherCache.set(cacheKey, {
    timestamp: now,
    data: weatherResult,
    lastUpdated: nowFormatted
  });

  return {
    district,
    weather: weatherResult,
    isCached: false,
    lastUpdated: nowFormatted
  };
}
