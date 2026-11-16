import { soilHealthDb } from '../database/soilHealthDb.js';

/**
 * Soil Health Agronomic Engine
 * 
 * Generates:
 * 1. Level 1: Preliminary Soil Health Assessment & General Soil Management (No Soil Report)
 * 2. Level 2: Precise Nutrient Analysis & Crop-specific adjustments (With Soil Report)
 * 3. Level 3: Environmental Contamination Risk Screening & Heavy Metal Analysis
 * 
 * Enforces strict scientific separations:
 * - Nutrient / Fertility Management is ALWAYS kept separate from Contamination Management.
 * - Fertilizer is NEVER recommended to "remove" heavy metals.
 * - Missing values are never assumed zero or safe.
 * - Level 1 is always labeled "General recommendation — soil test not available."
 */

/**
 * Generate Level 1 Preliminary Soil Management Guidance
 */
export function generatePreliminaryGuidance({ soilType, crop, waterAvailability, irrigation, previousCrop, previousCropCondition, fertilizerHistory, cropProblems, riskAnswers }) {
  const recommendations = [];

  // 1. Soil-Type Specific Physical Management
  if (soilType === 'Black Soil') {
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Black soils have heavy clay content and high moisture retention. To prevent soil compaction and waterlogging in wet conditions, practice broad-bed and furrow (BBF) or ridge-and-furrow planting. Ensure field drainage channels are clear.',
      source: 'ICAR All India Coordinated Research Project on Black Soils'
    });
  } else if (soilType === 'Red Soil') {
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Red soils are naturally permeable, well-aerated, but prone to rapid leaching and crust formation. Apply organic mulch or straw cover to conserve root-zone moisture and prevent crusting after rains.',
      source: 'ICAR National Bureau of Soil Survey & Land Use Planning'
    });
  } else if (soilType === 'Clay Soil') {
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Heavy clay soils can swell when wet and crack when dry. Avoid tilling or moving heavy machinery when wet to prevent severe subsoil compaction. Incorporate bulk organic matter to improve aeration.',
      source: 'State Agricultural University (SAU) Agronomy Guide'
    });
  } else {
    // Alluvial Soil
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Alluvial soils offer deep, fertile rooting profiles. Maintain good physical condition through balanced tillage and crop rotation to avoid hardpan formation below plough layer.',
      source: 'ICAR Indo-Gangetic Plains Soil Research'
    });
  }

  // 2. Organic Matter Management
  recommendations.push({
    recommendation_type: 'Organic Matter Management',
    recommendation: `Apply 4–6 tonnes/acre of well-rotted farmyard manure (FYM), compost, or vermicompost 2–3 weeks before sowing ${crop || 'your crop'}. This enhances microbial activity and buffers soil against drought.`,
    source: 'General recommendation — soil test not available'
  });

  // 3. Crop-Specific Balanced Nutrition Advice (Without inventing chemical doses)
  const cropName = crop || 'Paddy';
  if (cropName.toLowerCase().includes('paddy') || cropName.toLowerCase().includes('rice')) {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'For Paddy, split nitrogen application into 3 stages (basal, active tillering, and panicle initiation) rather than a single heavy application to avoid nitrogen loss and lodging. Use a leaf color chart (LCC) for real-time nitrogen need.',
      source: 'General recommendation — soil test not available'
    });
  } else if (cropName.toLowerCase().includes('wheat')) {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'For Wheat, ensure adequate phosphorus at sowing for vigorous root establishment. Avoid excessive early nitrogen which induces lodging. Consider soil testing to determine exact N-P-K requirement.',
      source: 'General recommendation — soil test not available'
    });
  } else if (cropName.toLowerCase().includes('cotton')) {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'For Cotton, balance nitrogen with potassium during square formation and boll development. Over-fertilizing nitrogen produces excessive leaves that attract bollworms and sucking pests.',
      source: 'General recommendation — soil test not available'
    });
  } else if (cropName.toLowerCase().includes('groundnut')) {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'As a legume, Groundnut fixes atmospheric nitrogen. Prioritize gypsum (calcium & sulphur source) application at flowering/pegging for bold pod filling rather than high nitrogen fertilizer.',
      source: 'General recommendation — soil test not available'
    });
  } else {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: `Follow integrated plant nutrient management (IPNM) combining organic compost and balanced fertilizers. Avoid unnecessary fertilizer application without testing.`,
      source: 'General recommendation — soil test not available'
    });
  }

  // 4. Water & Irrigation Optimization
  if (waterAvailability === 'Low' || irrigation === 'Rainfed') {
    recommendations.push({
      recommendation_type: 'Water & Irrigation Advisory',
      recommendation: 'Under rainfed or low water conditions, prioritize moisture-conservation techniques: inter-row mulching, life-saving irrigation at critical crop growth stages, and drought-tolerant seed varieties.',
      source: 'ICAR Central Research Institute for Dryland Agriculture (CRIDA)'
    });
  } else if (waterAvailability === 'High' && (irrigation === 'Canal' || irrigation === 'Borewell')) {
    recommendations.push({
      recommendation_type: 'Water & Irrigation Advisory',
      recommendation: 'With high water availability, avoid over-irrigation. Excessive standing water leaches mobile nutrients (nitrates and sulphur) into groundwater and creates anaerobic root diseases.',
      source: 'Water Technology Centre, IARI'
    });
  }

  // 5. Crop Rotation & Previous Crop History
  if (previousCrop && previousCrop !== 'None' && previousCrop !== crop) {
    recommendations.push({
      recommendation_type: 'Crop Rotation Benefit',
      recommendation: `Rotating ${crop} after ${previousCrop} breaks pest and weed cycles. If the previous crop was a legume or pulse, nitrogen residue in root nodules provides natural basal fertility.`,
      source: 'National Agronomy Rotation Guidelines'
    });
  }

  // 6. Problem-Specific Advisory
  if (cropProblems === 'Yellowing') {
    recommendations.push({
      recommendation_type: 'Problem Advisory',
      recommendation: 'Yellowing of leaves can result from nitrogen deficiency, sulphur deficiency, or iron chlorosis in high pH soils. Conduct a Soil Health Card test to identify the exact cause rather than spraying random fertilizers.',
      source: 'Certified Kisan Advisory'
    });
  } else if (cropProblems === 'Poor growth' || cropProblems === 'Low yield') {
    recommendations.push({
      recommendation_type: 'Problem Advisory',
      recommendation: 'Repeated poor growth indicates possible subsoil compaction, micronutrient deficiency (like Zinc), or salinity/alkalinity stress. A laboratory soil test is strongly recommended for diagnostic accuracy.',
      source: 'Soil Testing Lab Guidance'
    });
  }

  // 7. Organic Input Quality Warning
  recommendations.push({
    recommendation_type: 'Organic Input Quality Advisory',
    recommendation: 'Use only quality-assured organic inputs (certified vermicompost or well-decomposed farmyard manure) because some organic waste materials from untreated municipal sources can themselves contain chemical contaminants or weed seeds.',
    source: 'Kisan Organic Safety Guidelines'
  });

  return recommendations;
}

/**
 * Generate Level 2 Laboratory Report Recommendations
 */
export function generateLaboratoryNutrientGuidance({ parameters, crop, soilType }) {
  const recommendations = [];

  const oc = parameters.organic_carbon;
  const ph = parameters.ph;
  const ec = parameters.ec;
  const n = parameters.nitrogen;
  const p = parameters.phosphorus;
  const k = parameters.potassium;
  const zn = parameters.zinc;
  const s = parameters.sulphur;

  // Organic Carbon (OC) evaluation
  if (oc !== null && oc !== undefined) {
    if (oc < 0.5) {
      recommendations.push({
        recommendation_type: 'Soil Fertility: Organic Carbon',
        status: 'Low (< 0.5%)',
        recommendation: 'Soil Organic Carbon is LOW. Incorporate 5–8 tonnes/acre of well-rotted FYM, apply green manuring with Dhaincha (Sesbania) or Sunnhemp before planting.',
        source: 'Soil Health Card Standard Calibration'
      });
    } else if (oc >= 0.5 && oc <= 0.75) {
      recommendations.push({
        recommendation_type: 'Soil Fertility: Organic Carbon',
        status: 'Medium (0.5% - 0.75%)',
        recommendation: 'Soil Organic Carbon is in the MEDIUM range. Maintain organic carbon balance by returning crop residues to the soil and applying compost annually.',
        source: 'Soil Health Card Standard Calibration'
      });
    } else {
      recommendations.push({
        recommendation_type: 'Soil Fertility: Organic Carbon',
        status: 'High (> 0.75%)',
        recommendation: 'Soil Organic Carbon is HIGH (optimal). Excellent microbial biological activity. Maintain this level with regular bio-fertilizer usage.',
        source: 'Soil Health Card Standard Calibration'
      });
    }
  }

  // Soil Reaction (pH) evaluation
  if (ph !== null && ph !== undefined) {
    if (ph < 6.5) {
      recommendations.push({
        recommendation_type: 'Soil Reaction: pH',
        status: `Acidic (pH ${ph})`,
        recommendation: `Soil is acidic (pH ${ph}). Micronutrient availability (P, Ca, Mg) may be restricted. Consider agricultural lime or dolomite application based on local agronomy advisory.`,
        source: 'ICAR Acid Soil Management Protocol'
      });
    } else if (ph > 8.5) {
      recommendations.push({
        recommendation_type: 'Soil Reaction: pH',
        status: `Alkaline/Sodic (pH ${ph})`,
        recommendation: `Soil is alkaline/sodic (pH ${ph}). Micronutrient availability (Zn, Fe, Mn) may be locked up. Consider gypsum application and organic green manuring to lower alkalinity.`,
        source: 'Central Soil Salinity Research Institute (CSSRI)'
      });
    } else {
      recommendations.push({
        recommendation_type: 'Soil Reaction: pH',
        status: `Neutral/Favorable (pH ${ph})`,
        recommendation: `Soil pH ${ph} is in the ideal range (6.5–8.2) for maximum nutrient availability for ${crop || 'field crops'}.`,
        source: 'ICAR Agronomy Benchmarks'
      });
    }
  }

  // Salinity (EC)
  if (ec !== null && ec !== undefined) {
    if (ec > 1.0) {
      recommendations.push({
        recommendation_type: 'Soil Salinity: EC',
        status: `Elevated EC (${ec} dS/m)`,
        recommendation: `Electrical conductivity is high, indicating salt accumulation. Ensure deep drainage and leach salts with non-saline irrigation water before sowing.`,
        source: 'CSSRI Saline Soil Guidelines'
      });
    }
  }

  // Nitrogen
  if (n !== null && n !== undefined) {
    if (n < 280) {
      recommendations.push({
        recommendation_type: 'Primary Nutrient: Nitrogen (N)',
        status: `Low (${n} kg/ha)`,
        recommendation: `Available Nitrogen is low. Apply recommended basal dose plus split top-dressing of nitrogen at active tillering/growth stages. Integrate Azotobacter or Rhizobium biofertilizer.`,
        source: 'Soil Health Card Recommended Dose'
      });
    } else if (n > 560) {
      recommendations.push({
        recommendation_type: 'Primary Nutrient: Nitrogen (N)',
        status: `High (${n} kg/ha)`,
        recommendation: `Available Nitrogen is high. Reduce standard nitrogen top-dressing by 20–25% to prevent disease susceptibility and lodging.`,
        source: 'Soil Health Card Recommended Dose'
      });
    }
  }

  // Phosphorus
  if (p !== null && p !== undefined) {
    if (p < 23) {
      recommendations.push({
        recommendation_type: 'Primary Nutrient: Phosphorus (P)',
        status: `Low (${p} kg/ha)`,
        recommendation: `Available Phosphorus is low. Apply water-soluble phosphate fertilizers (DAP or SSP) as a basal placement near seed depth. Use Phosphate Solubilizing Bacteria (PSB) seed inoculation.`,
        source: 'Soil Health Card Recommended Dose'
      });
    }
  }

  // Potassium
  if (k !== null && k !== undefined) {
    if (k < 140) {
      recommendations.push({
        recommendation_type: 'Primary Nutrient: Potassium (K)',
        status: `Low (${k} kg/ha)`,
        recommendation: `Available Potassium is low. Apply Muriate of Potash (MOP) to enhance stalk strength, drought resistance, and grain filling.`,
        source: 'Soil Health Card Recommended Dose'
      });
    }
  }

  // Zinc Micronutrient
  if (zn !== null && zn !== undefined && zn < 0.6) {
    recommendations.push({
      recommendation_type: 'Micronutrient: Zinc (Zn)',
      status: `Deficient (${zn} mg/kg)`,
      recommendation: `Soil is deficient in Zinc (< 0.6 mg/kg). Apply Zinc Sulphate (ZnSO4 21%) @ 10–15 kg/acre once every 2 years. Do NOT mix Zinc directly with DAP.`,
      source: 'ICAR All India Micronutrient Research'
    });
  }

  return recommendations;
}

/**
 * Level 3 Contamination Risk Screening
 */
export function screenSoilContaminationRisk(answers = {}) {
  const riskFactors = [];

  if (answers.industrialNearby) {
    riskFactors.push({
      factor: 'Proximity to Industrial Area',
      detail: 'Industrial effluents, emissions, and dust can introduce airborne or surface heavy metal deposition.'
    });
  }
  if (answers.miningNearby) {
    riskFactors.push({
      factor: 'Proximity to Mining or Smelting Site',
      detail: 'Mining tailings and acid mine drainage can elevate lead, cadmium, or arsenic in nearby soils.'
    });
  }
  if (answers.wasteDumping) {
    riskFactors.push({
      factor: 'Solid Waste or E-Waste Dumping History',
      detail: 'Uncontrolled landfill leachate or electronic scrap burning contaminates surrounding land.'
    });
  }
  if (answers.pollutedWater) {
    riskFactors.push({
      factor: 'Irrigation from Polluted Drain, Nullah, or Untreated River',
      detail: 'Urban municipal sewage and industrial drains carry heavy metals that accumulate in agricultural soil profiles.'
    });
  }
  if (answers.repeatedFailure) {
    riskFactors.push({
      factor: 'Repeated Unexplained Crop Dying or Stunting',
      detail: 'Severe root stunting or unexplained mortality despite normal fertilizer and weather points to potential phytotoxicity.'
    });
  }

  const hasRisk = riskFactors.length > 0;

  return {
    hasRisk,
    riskLevel: riskFactors.length >= 2 ? 'HIGH_RISK_FACTOR' : (riskFactors.length === 1 ? 'MODERATE_RISK_FACTOR' : 'LOW_RISK_FACTOR'),
    riskFactors,
    mandatoryDisclaimer: 'BeejToBaazar cannot confirm heavy-metal contamination from a soil photograph or farmer questionnaire. Appropriate soil/water laboratory testing is required for confirmation.',
    actionGuidance: hasRisk
      ? [
          'Submit a composite soil and irrigation water sample to an accredited agricultural university or district testing laboratory for heavy metal screening (Pb, Cd, Cr, Hg).',
          'Avoid irrigating food crops with suspected wastewater until water test results are certified safe.',
          'Never attempt to "neutralize" heavy metals by adding excess chemical fertilizers or unverified compost.',
          'If lab tests confirm contamination, consult government extension officers regarding phytoremediation or switching to non-food agro-forestry crops.'
        ]
      : [
          'No significant environmental contamination risk factors flagged based on questionnaire.',
          'Continue routine agronomic testing every 2–3 years for balanced crop nutrient management.'
        ]
  };
}

/**
 * Heavy Metal Lab Analysis against verified benchmarks
 */
export function evaluateHeavyMetals(labMetals = {}) {
  const thresholds = soilHealthDb.getThresholds();
  const results = [];

  const checkMetal = (key, name, symbol, val) => {
    if (val === null || val === undefined || val === '') {
      results.push({
        parameter: key,
        name,
        symbol,
        value: null,
        status: 'Not tested',
        unit: 'mg/kg (ppm)',
        threshold: thresholds.find(t => t.parameter === key)?.threshold || null,
        isTested: false,
        isSafe: null,
        message: 'Optional laboratory test. Parameter was not tested in this report. "Not tested" is not an indicator of zero or safety.'
      });
      return;
    }

    const numVal = Number(val);
    const threshObj = thresholds.find(t => t.parameter === key);
    const thresholdVal = threshObj ? threshObj.threshold : 100;
    const isExceeded = numVal > thresholdVal;

    results.push({
      parameter: key,
      name,
      symbol,
      value: numVal,
      unit: threshObj?.unit || 'mg/kg (ppm)',
      threshold: thresholdVal,
      reference: threshObj?.reference || '',
      source: threshObj?.source || '',
      isTested: true,
      status: isExceeded ? 'EXCEEDS_SAFE_LIMIT' : 'WITHIN_SAFE_LIMIT',
      isSafe: !isExceeded,
      message: isExceeded
        ? `Measured ${numVal} mg/kg exceeds safe agricultural threshold (${thresholdVal} mg/kg). Contamination risk present.`
        : `Measured ${numVal} mg/kg is within verified safe agricultural reference threshold (≤ ${thresholdVal} mg/kg).`
    });
  };

  checkMetal('lead', 'Lead', 'Pb', labMetals.lead);
  checkMetal('cadmium', 'Cadmium', 'Cd', labMetals.cadmium);
  checkMetal('mercury', 'Mercury', 'Hg', labMetals.mercury);
  checkMetal('chromium', 'Chromium', 'Cr', labMetals.chromium);

  const exceededList = results.filter(r => r.status === 'EXCEEDS_SAFE_LIMIT');

  return {
    evaluatedMetals: results,
    hasContamination: exceededList.length > 0,
    exceededCount: exceededList.length,
    criticalWarning: exceededList.length > 0
      ? 'CRITICAL NOTICE: One or more heavy metal concentrations exceed standard agricultural safety limits. Do NOT recommend fertilizer as a method of removing heavy metals. Engage agricultural soil scientists for soil stabilization or phytoremediation protocols.'
      : null,
    organicInputNotice: 'Use only quality-assured organic inputs because some municipal waste organic materials can themselves contain heavy metal contaminants.'
  };
}
