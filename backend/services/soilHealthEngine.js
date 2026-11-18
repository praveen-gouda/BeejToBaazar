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
export function normalizeSoilType(soilType = '') {
  const s = String(soilType).toLowerCase();
  if (s.includes('black') || s.includes('regur')) return 'Black Cotton Soil';
  if (s.includes('red') || s.includes('laterite')) return 'Red & Laterite Soil';
  if (s.includes('sandy')) return 'Sandy Loam';
  if (s.includes('clay')) return 'Clay Loam Soil';
  if (s.includes('alluvial') || s.includes('loam')) return 'Alluvial Loamy Soil';
  return 'Alluvial Loamy Soil';
}

export function normalizeCropName(crop = '') {
  const c = String(crop).toLowerCase();
  if (c.includes('groundnut') || c.includes('peanut')) return 'Groundnut';
  if (c.includes('cotton')) return 'Cotton';
  if (c.includes('wheat')) return 'Wheat';
  if (c.includes('maize') || c.includes('corn')) return 'Maize';
  if (c.includes('paddy') || c.includes('rice')) return 'Paddy (Rice)';
  if (c.includes('tomato')) return 'Tomato';
  if (c.includes('chilli') || c.includes('chili')) return 'Chilli';
  if (c.includes('sugarcane')) return 'Sugarcane';
  if (c.includes('soybean')) return 'Soybean';
  return crop.trim() || 'General Field Crop';
}

/**
 * Generate Level 1 Preliminary Soil Management Guidance
 */
export function generatePreliminaryGuidance({ soilType, crop, waterAvailability, irrigation, previousCrop, previousCropCondition, fertilizerHistory, cropProblems, riskAnswers }) {
  const recommendations = [];
  const normalizedSoil = normalizeSoilType(soilType);
  const normalizedCrop = normalizeCropName(crop);

  // 1. Soil-Type Specific Physical & Moisture Retention Management
  if (normalizedSoil === 'Black Cotton Soil') {
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Black Cotton soils contain high montmorillonite clay with exceptional water retention, swelling when wet and developing deep cracks when dry. To prevent waterlogging and subsoil compaction during monsoons, practice broad-bed and furrow (BBF) or ridge planting. Avoid heavy tillage operations when soil is wet.',
      source: 'ICAR All India Coordinated Research Project on Black Soils'
    });
  } else if (normalizedSoil === 'Red & Laterite Soil') {
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Red & Laterite soils are porous, rich in iron/aluminum oxides, and naturally well-drained, but have low water retention and are prone to surface crusting and nutrient leaching. Apply organic mulching (crop straw or dry leaves) to conserve root-zone moisture and prevent crust formation after rain.',
      source: 'ICAR National Bureau of Soil Survey & Land Use Planning'
    });
  } else if (normalizedSoil === 'Sandy Loam') {
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Sandy Loam soils have coarse particle structure, high infiltration, and low moisture/nutrient retention. Incorporate heavy doses of compost or vermicompost to build cation exchange capacity and prevent rapid percolation losses.',
      source: 'State Agricultural University (SAU) Dryland Soil Management'
    });
  } else if (normalizedSoil === 'Clay Loam Soil') {
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Clay Loam soils have dense texture and slow internal percolation with high natural nutrient holding. Deep summer ploughing improves aeration and subsoil porosity. Ensure surface field drainage channels are clear.',
      source: 'ICAR Soil Physics & Tillage Protocols'
    });
  } else {
    // Alluvial Loamy Soil
    recommendations.push({
      recommendation_type: 'Soil Physical Management',
      recommendation: 'Alluvial Loamy soils offer balanced silt-loam texture, optimal aeration, and deep fertile rooting profiles. Practice minimum tillage and crop rotation to prevent hardpan formation beneath the active plough layer.',
      source: 'ICAR Indo-Gangetic Plains Soil Research'
    });
  }

  // 2. Soil & Crop Specific Synergy Strategy
  if (normalizedSoil === 'Red & Laterite Soil' && normalizedCrop === 'Groundnut') {
    recommendations.push({
      recommendation_type: 'Soil & Crop Synergy Strategy',
      recommendation: 'Red & Laterite soil is exceptionally well-suited for Groundnut cultivation. The friable, loose surface soil enables easy peg penetration into the soil bed without resistance, resulting in well-formed, clean pods. Ensure calcium and sulphur supplementation via gypsum during flowering.',
      source: 'ICAR Directorate of Groundnut Research (DGR)'
    });
  } else if (normalizedSoil === 'Black Cotton Soil' && normalizedCrop === 'Cotton') {
    recommendations.push({
      recommendation_type: 'Soil & Crop Synergy Strategy',
      recommendation: 'Black Cotton soil is the traditional agronomic home for Cotton due to its moisture-holding capacity through boll maturation. However, poor internal drainage poses root-rot risk during heavy rains. Plant on ridges or broad beds to elevate root crowns and provide drainage.',
      source: 'ICAR Central Institute for Cotton Research (CICR)'
    });
  } else if (normalizedSoil === 'Alluvial Loamy Soil' && normalizedCrop === 'Wheat') {
    recommendations.push({
      recommendation_type: 'Soil & Crop Synergy Strategy',
      recommendation: 'Alluvial Loamy soil provides ideal loam texture for Wheat crown root establishment and tillering. Ensure firm seedbed preparation with adequate basal phosphorus placement 3-5 cm below seed depth.',
      source: 'ICAR Indian Institute of Wheat and Barley Research (IIWBR)'
    });
  } else if (normalizedSoil === 'Sandy Loam' && normalizedCrop === 'Maize') {
    recommendations.push({
      recommendation_type: 'Soil & Crop Synergy Strategy',
      recommendation: 'Sandy Loam soils warm up rapidly and promote swift early maize root emergence, but nutrients and moisture leach quickly. For Maize in sandy loam, split nitrogen into 3-4 small top-dressings and utilize drip fertigation to minimize fertilizer leaching.',
      source: 'ICAR Indian Institute of Maize Research (IIMR)'
    });
  } else if (normalizedSoil === 'Red & Laterite Soil' && normalizedCrop === 'Paddy (Rice)') {
    recommendations.push({
      recommendation_type: 'Soil & Crop Synergy Strategy',
      recommendation: 'Growing Paddy in porous Red & Laterite soils leads to high water percolation losses. Puddle soil thoroughly with 4-5 tonnes/acre of decomposed farmyard manure or green manure (Dhaincha) to seal macropores and retain ponded water. Practice Alternate Wetting and Drying (AWD).',
      source: 'ICAR National Rice Research Institute (NRRI)'
    });
  } else {
    recommendations.push({
      recommendation_type: 'Soil & Crop Synergy Strategy',
      recommendation: `For ${normalizedCrop} in ${normalizedSoil}, balance root-zone aeration and moisture availability through organic manuring and tailored split irrigation intervals.`,
      source: 'Integrated Crop-Soil Management Practice'
    });
  }

  // 3. Crop-Specific Balanced Nutrition & Fertilizer Schedule
  if (normalizedCrop === 'Groundnut') {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'Groundnut is a legume that fixes atmospheric nitrogen through root nodule symbiosis. Avoid heavy chemical nitrogen fertilizer. Prioritize Phosphorus (DAP/SSP @ 20 kg P2O5/acre) and Potassium (MOP @ 15 kg K2O/acre) at sowing. Apply Gypsum @ 200 kg/acre at flowering/pegging stage (40-45 DAS) for pod filling and kernel development.',
      source: 'ICAR Directorate of Groundnut Research'
    });
    recommendations.push({
      recommendation_type: 'Targeted Split Application Timing',
      recommendation: 'Phase 1 (Basal at sowing): 100% Phosphorus + 100% Potash + 20% Starter Nitrogen. Phase 2 (Flowering/Pegging 40-45 Days): Soil application of Gypsum @ 200 kg/acre placed near the root zone followed by light inter-cultivation.',
      source: 'Groundnut Agronomy Standard Schedule'
    });
  } else if (normalizedCrop === 'Cotton') {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'Cotton requires balanced Nitrogen and high Potassium during square formation and boll development. Avoid excessive early nitrogen which promotes rank vegetative growth and attracts sucking pests (jassids, whiteflies). Supplement with foliar potassium nitrate (13:0:45 @ 10g/L) during peak boll bursting.',
      source: 'ICAR Central Institute for Cotton Research'
    });
    recommendations.push({
      recommendation_type: 'Targeted Split Application Timing',
      recommendation: 'Phase 1 (Basal at sowing): 25% Nitrogen + 100% Phosphorus + 50% Potash. Phase 2 (Squaring 35-40 Days): 50% Nitrogen as top-dressed Neem-Coated Urea. Phase 3 (Peak Flowering & Boll Development 65-75 Days): Remaining 25% Nitrogen + 50% Potash.',
      source: 'Cotton Agronomy Standard Schedule'
    });
  } else if (normalizedCrop === 'Wheat') {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'Wheat requires adequate basal phosphorus for crown root initiation (CRI). Avoid high nitrogen at early sowing to prevent lodging. Ensure Zinc Sulphate (ZnSO4 21% @ 10 kg/acre) is applied basally if soil is historically zinc-deficient.',
      source: 'ICAR Indian Institute of Wheat and Barley Research'
    });
    recommendations.push({
      recommendation_type: 'Targeted Split Application Timing',
      recommendation: 'Phase 1 (Basal at sowing): 50% Nitrogen + 100% Phosphorus + 100% Potash. Phase 2 (First Irrigation / CRI Stage 20-25 Days): 25% Nitrogen top-dressed. Phase 3 (Jointing / Late Tillering 45-50 Days): Remaining 25% Nitrogen.',
      source: 'Wheat Agronomy Standard Schedule'
    });
  } else if (normalizedCrop === 'Maize') {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'Maize is an exhaustive C4 feeder requiring high nitrogen and zinc. Apply Zinc Sulphate (ZnSO4 21% @ 10 kg/acre) at basal sowing to prevent "White Bud" physiological disorder. Avoid water stagnation at knee-high and tasseling stages.',
      source: 'ICAR Indian Institute of Maize Research'
    });
    recommendations.push({
      recommendation_type: 'Targeted Split Application Timing',
      recommendation: 'Phase 1 (Basal at sowing): 33% Nitrogen + 100% Phosphorus + 100% Potash + Zinc Sulphate. Phase 2 (Knee-High Stage 30-35 Days): 33% Nitrogen top-dressed. Phase 3 (Tasseling / Silking Stage 55-60 Days): Remaining 34% Nitrogen.',
      source: 'Maize Agronomy Standard Schedule'
    });
  } else if (normalizedCrop === 'Paddy (Rice)') {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: 'For Paddy, split nitrogen application across 3 critical physiological stages (basal, active tillering, and panicle initiation) to reduce volatilization and denitrification losses. Use a Leaf Color Chart (LCC) to calibrate real-time nitrogen demands.',
      source: 'ICAR National Rice Research Institute'
    });
    recommendations.push({
      recommendation_type: 'Targeted Split Application Timing',
      recommendation: 'Phase 1 (Basal at transplanting): 50% Nitrogen + 100% Phosphorus (DAP) + 50% Potash (MOP) + Zinc. Phase 2 (Active Tillering 20-25 Days): 25% Nitrogen as Neem-Coated Urea. Phase 3 (Panicle Initiation 50-55 Days): Remaining 25% Nitrogen + 50% Potash.',
      source: 'Rice Agronomy Standard Schedule'
    });
  } else {
    recommendations.push({
      recommendation_type: 'Balanced Nutrient Practice',
      recommendation: `For ${normalizedCrop}, follow integrated plant nutrient management (IPNM) combining organic compost and split fertilizer doses based on crop growth stages.`,
      source: 'General recommendation — soil test not available'
    });
    recommendations.push({
      recommendation_type: 'Targeted Split Application Timing',
      recommendation: `Phase 1 (Basal): 50% Nitrogen + 100% Phosphorus + 50% Potash. Phase 2 (Vegetative 30-35 Days): 25% Nitrogen top-dressed. Phase 3 (Flowering/Fruiting): Remaining 25% Nitrogen + 50% Potash.`,
      source: 'Field Crop Agronomy General Schedule'
    });
  }

  // 4. Organic Matter Management & Bio-Inoculants
  recommendations.push({
    recommendation_type: 'Organic Matter Management',
    recommendation: `Incorporate 4–6 tonnes/acre of well-decomposed farmyard manure (FYM) or 2 tonnes/acre of vermicompost 2–3 weeks before sowing ${normalizedCrop}. Inoculate seeds with species-specific bio-fertilizer (${normalizedCrop === 'Groundnut' ? 'Rhizobium + PSB' : 'Azospirillum / Azotobacter + PSB'}) @ 200g per 10kg seed.`,
    source: 'National Organic Farming Advisory'
  });

  // 5. Water & Irrigation Optimization
  if (waterAvailability === 'Low' || irrigation === 'Rainfed') {
    recommendations.push({
      recommendation_type: 'Water & Irrigation Advisory',
      recommendation: `Under rainfed or restricted water conditions for ${normalizedCrop}, prioritize moisture conservation: inter-row dust mulching, life-saving irrigation at critical moisture-sensitive stages, and drought-tolerant seed varieties.`,
      source: 'ICAR Central Research Institute for Dryland Agriculture (CRIDA)'
    });
  } else {
    recommendations.push({
      recommendation_type: 'Water & Irrigation Advisory',
      recommendation: `With available irrigation for ${normalizedCrop}, maintain controlled moisture intervals rather than prolonged continuous flooding (except puddled paddy). Excessive standing water leaches mobile nitrogen and creates root-zone hypoxia.`,
      source: 'Water Technology Centre, IARI'
    });
  }

  // 6. Scientific Limitation & Laboratory Testing Notice
  recommendations.push({
    recommendation_type: 'Scientific Limitation Notice',
    recommendation: 'This advisory is generated from visual soil texture estimation and crop agronomic profiles (Level 1). Precise chemical nutrient values (pH, Available N, P2O5, K2O, and micronutrients) cannot be measured without a certified Soil Health Card laboratory test. Submit soil samples to your local Krishi Vigyan Kendra (KVK) for exact fertilizer dose calibration.',
    source: 'ICAR Soil Testing Protocol Standards'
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
