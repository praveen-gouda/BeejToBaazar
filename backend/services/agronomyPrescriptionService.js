// Comprehensive Agronomic Treatment & Fertilizer Prescription Engine
// Aligned with ICAR (Indian Council of Agricultural Research) and State Agricultural Universities

export function generateAgronomicPrescription({
  plantName = 'Crop',
  diseaseName = 'Plant Disease',
  severity = 'Moderate',
  healthStatus = 'Diseased',
  cropType = '',
  location = 'India',
  growthStage = 'Vegetative',
  soilCondition = 'Alluvial Loamy Soil'
}) {
  const isHealthy = healthStatus === 'Healthy' || diseaseName.toLowerCase().includes('healthy');
  const crop = cropType || plantName || 'Crop';
  const stage = growthStage || 'Vegetative';
  const soil = soilCondition || 'Alluvial Loamy Soil';

  if (isHealthy) {
    return {
      status: 'HEALTHY_CROP',
      crop,
      growthStage: stage,
      soilType: soil,
      location,
      healthOverview: `The ${crop} foliage displays healthy cellular structure with no active fungal, bacterial, or viral lesioning visible.`,
      nutrientManagement: {
        primaryNutrients: [
          `Maintain balanced basal N-P-K according to ${crop} vegetative targets (typically 120:60:60 kg/ha for cereals; 100:50:50 for vegetables).`,
          `Avoid excessive urea application which induces succulence and attracts sucking pests (aphids, thrips).`
        ],
        micronutrientFoliarSpray: [
          `Foliar application of Chelated Zinc (EDTA Zn 12% @ 1g/litre) and Boron (20% @ 1g/litre) during early vegetative to budding stage to enhance bloom vigor.`
        ],
        bioFertilizers: [
          `Soil application of Azospirillum / Azotobacter @ 2.5 kg/acre mixed with 200 kg well-decomposed Farm Yard Manure (FYM).`,
          `Phosphate Solubilizing Bacteria (PSB) @ 2 kg/acre to unlock fixed phosphorus in root zone.`
        ]
      },
      preventiveProtocols: [
        `Install yellow sticky traps (10-12 traps/acre) to monitor whiteflies and thrips.`,
        `Preventative foliar spray of cold-pressed Neem Oil (10,000 ppm @ 2-3 ml/litre water) every 14 days.`,
        `Maintain optimal plant spacing to allow adequate sunlight penetration and airflow.`
      ],
      safetyAndAdvisory: {
        expertConsultation: 'Soil testing recommended every 2 years through your local Krishi Vigyan Kendra (KVK).',
        kisanHelpline: 'Kisan Call Centre Toll-Free: 1800-180-1551 (6 AM - 10 PM daily).'
      }
    };
  }

  // Disease prescription
  const dLower = (diseaseName || '').toLowerCase();
  const isFungal = dLower.includes('blight') || dLower.includes('spot') || dLower.includes('mildew') || dLower.includes('rust') || dLower.includes('rot') || dLower.includes('blast');
  const isBacterial = dLower.includes('bacterial') || dLower.includes('canker') || dLower.includes('wilt');
  const isViral = dLower.includes('mosaic') || dLower.includes('curl') || dLower.includes('virus');
  const isPest = dLower.includes('pest') || dLower.includes('mite') || dLower.includes('borer') || dLower.includes('caterpillar') || dLower.includes('feeding');

  // Fertilizer recommendations tailored to disease and soil
  const fertilizerPlan = [];
  const micronutrients = [];
  const organicAlternatives = [];
  const chemicalGuidance = [];

  // FERTILIZER ADJUSTMENT RULES
  if (isFungal || isBacterial) {
    fertilizerPlan.push({
      action: 'TEMPORARILY SUSPEND TOP-DRESSING NITROGEN (UREA)',
      reason: 'High vegetative nitrogen creates soft, succulent leaf tissues that accelerate fungal spore germination and bacterial ooze spread.',
      dosage: 'Halt synthetic urea top-dressing until disease spread is contained.'
    });
    fertilizerPlan.push({
      action: 'APPLY POTASH (MOP / SOP) FOR CELL WALL THICKENING',
      reason: 'Potassium strengthens epidermal cell walls, producing mechanical resistance against fungal haustorial penetration.',
      dosage: 'Sulphate of Potash (0-0-50) foliar spray @ 5g/litre water or MOP @ 15-20 kg/acre soil application.'
    });
  } else if (isViral) {
    fertilizerPlan.push({
      action: 'STIMULATE ROOT IMMUNITY WITH PHOSPHORUS & ZINC',
      reason: 'Viral recovery relies on vigorous systemic root development to bypass vascular clogging.',
      dosage: 'Apply 19-19-19 water-soluble grade @ 4g/litre along with Zinc Chelate @ 1g/litre.'
    });
  } else {
    fertilizerPlan.push({
      action: 'BALANCED N-P-K NUTRIENT SUPPLY',
      reason: 'Supports rapid foliage regeneration after pest defoliation.',
      dosage: 'Apply balanced 19-19-19 foliar spray @ 5g/litre after initial pest suppression.'
    });
  }

  // SOIL SPECIFIC AMENDMENTS
  if (soil.toLowerCase().includes('black')) {
    fertilizerPlan.push({
      action: 'SOIL DRAINAGE & AERATION AMENDMENT (BLACK SOIL)',
      reason: 'Black cotton soil has high clay content and retains excess water, creating humid microclimates favorable to root rot and fungal blights.',
      dosage: 'Incorporate well-rotted FYM mixed with Trichoderma viride @ 2.5 kg/acre; create shallow surface drainage furrows between beds.'
    });
  } else if (soil.toLowerCase().includes('red') || soil.toLowerCase().includes('laterite')) {
    fertilizerPlan.push({
      action: 'PH CORRECTION & CALCIUM SUPPLEMENT (RED / LATERITE SOIL)',
      reason: 'Red laterite soils tend toward acidity (pH < 6.0) which restricts phosphorus uptake and predisposes crops to fungal wilt.',
      dosage: 'Apply agricultural lime / dolomite @ 150-200 kg/acre before planting; foliar Calcium Nitrate @ 3g/litre during vegetative stage.'
    });
  } else {
    fertilizerPlan.push({
      action: 'ORGANIC MATTER ENRICHMENT (ALLUVIAL / LOAM SOIL)',
      reason: 'Preserves balanced biological activity in the rhizosphere to naturally outcompete soil-borne pathogens.',
      dosage: 'Apply Vermicompost @ 1-2 tonnes/acre enriched with Pseudomonas fluorescens.'
    });
  }

  // MICRONUTRIENTS
  micronutrients.push({
    nutrient: 'Chelated Zinc (Zn-EDTA 12%)',
    role: 'Catalyzes auxin synthesis and hastens recovery of chlorotic leaf areas.',
    application: 'Foliar spray @ 1.0 - 1.5 g per litre water.'
  });
  micronutrients.push({
    nutrient: 'Soluble Boron (20%)',
    role: 'Essential for vascular sugar translocation and preventing blossom drop.',
    application: 'Foliar spray @ 1.0 g per litre water during pre-flowering stage.'
  });
  micronutrients.push({
    nutrient: 'Magnesium Sulphate (MgSO4)',
    role: 'Core atom of chlorophyll molecule to restore green photosynthesis capacity.',
    application: 'Foliar spray @ 4 - 5 g per litre water.'
  });

  // ORGANIC ALTERNATIVES
  if (isFungal) {
    organicAlternatives.push({
      name: 'Trichoderma viride / harzianum (Bio-Fungicide)',
      preparation: 'Mix 2.5 kg Trichoderma powder in 100 kg moist FYM or compost, shade-incubate for 7 days, and broadcast across root zone.',
      frequency: 'Single basal/drenching application or foliar spray @ 5g/litre water.'
    });
    organicAlternatives.push({
      name: 'Sour Buttermilk (Khatti Chhachh) & Copper Wire Spray',
      preparation: 'Store 5 litres of sour buttermilk in an earthen pot with a copper wire or strip for 7-10 days. Dilute in 100 litres of water.',
      frequency: 'Spray every 8-10 days as a natural bio-fungicidal wash.'
    });
    organicAlternatives.push({
      name: 'Neem Seed Kernel Extract (NSKE 5%)',
      preparation: 'Soak 5 kg crushed neem seeds in 100 litres of water overnight with 100g soap powder. Filter thoroughly.',
      frequency: 'Foliar spray every 10-12 days.'
    });
  } else if (isBacterial) {
    organicAlternatives.push({
      name: 'Pseudomonas fluorescens 1% WP (Bio-Bactericide)',
      preparation: 'Mix 5-10g per litre of clean water. Add 0.5ml sticker/spreader.',
      frequency: 'Spray at first sign of water-soaked lesions; repeat after 7 days.'
    });
    organicAlternatives.push({
      name: 'Fresh Cow Urine (Gomutra) & Asafoetida (Hing) Spray',
      preparation: 'Dilute 1 litre aged cow urine and 20g hing in 10 litres water as natural bacteriostatic agent.',
      frequency: 'Spray at 10-day intervals.'
    });
  } else if (isViral) {
    organicAlternatives.push({
      name: 'Vector Vector Suppression (Whitefly / Aphid Management)',
      preparation: 'Install 15 yellow and blue sticky traps per acre at crop canopy height.',
      frequency: 'Inspect weekly; spray cold-pressed Neem Oil 10,000 ppm @ 3ml/litre to block insect vector transmission.'
    });
    organicAlternatives.push({
      name: 'Rogueing (Physical Eradication of Infected Stems)',
      preparation: 'Uproot severely stunted or mosaic-mottled plants immediately, seal in gunny sacks, and burn outside farm borders.',
      frequency: 'Conduct early morning scouting daily.'
    });
  } else {
    organicAlternatives.push({
      name: 'Beauveria bassiana 1.15% WP (Entomopathogenic Fungus)',
      preparation: '5g per litre water mixed with 0.5g jaggery to activate spores.',
      frequency: 'Spray during high relative humidity evenings.'
    });
    organicAlternatives.push({
      name: 'Agniastra / Dashaparni Kashayam Botanical Extract',
      preparation: 'Decoction of neem, tobacco, chilli, garlic, and wild leaves in cow urine.',
      frequency: 'Spray at 3% concentration for chewing and sucking larvae.'
    });
  }

  // VERIFIED CHEMICAL GUIDANCE (Strict ICAR standards with safety warnings)
  if (isFungal) {
    chemicalGuidance.push({
      activeIngredient: 'Copper Oxychloride 50% WP (Contact Protectant)',
      target: 'Fungal leaf spots, early blights, and anthracnose',
      dosage: '2.5 - 3.0 g per litre of water (500g in 200L water per acre)',
      applicationMethod: 'Thorough foliar spray covering upper and lower leaf surfaces.',
      waitingPeriod: '7 days before harvest (Pre-Harvest Interval)'
    });
    chemicalGuidance.push({
      activeIngredient: 'Mancozeb 75% WP or Azoxystrobin + Difenoconazole',
      target: 'Systemic intervention for progressive downy/powdery mildew or late blight',
      dosage: 'Mancozeb @ 2.0g/L OR Azoxystrobin combo @ 1.0ml/L',
      applicationMethod: 'Use flat fan nozzle spray in early morning calm air.',
      waitingPeriod: '10-14 days before harvest'
    });
  } else if (isBacterial) {
    chemicalGuidance.push({
      activeIngredient: 'Copper Hydroxide 53.8% DF OR Streptocycline (Agri-grade)',
      target: 'Bacterial leaf blight, canker, and black rot',
      dosage: 'Copper Hydroxide @ 2g/L water; Streptocycline strictly @ 6g per 60 litres water',
      applicationMethod: 'Directed spray at leaf axils and stems on non-rainy days.',
      waitingPeriod: '14 days before harvest'
    });
  }

  return {
    status: 'DIAGNOSED_PRESCRIPTION',
    crop,
    diseaseName,
    severity,
    growthStage: stage,
    soilType: soil,
    location,
    diseaseExplanation: `Symptoms on this ${crop} sample correspond to ${diseaseName} (${severity} severity). The pathogen attacks vascular bundles and photosynthetic chloroplasts, causing targeted chlorosis, necrosis, and premature defoliation if left unmanaged during the ${stage} growth stage.`,
    fertilizerManagement: {
      nutrientAdjustments: fertilizerPlan,
      micronutrientBoosters: micronutrients,
      fymAndCompostGuidance: `Incorporate 4-5 tonnes well-rotted FYM/acre along with biological seed/root treatment to re-establish beneficial soil microflora.`
    },
    treatmentProtocols: {
      organicAlternatives,
      chemicalInterventions: chemicalGuidance
    },
    applicationInstructions: [
      'Spraying Window: Spray only during early morning (6:30 AM - 9:00 AM) or late afternoon (4:30 PM - 6:30 PM) when wind speed is under 10 km/h.',
      'Equipment: Use a clean knapsack or battery sprayer with a fine hollow cone or flat fan nozzle. Calibrate to ensure 200 litres water per acre.',
      'Weather Check: Do not spray if rainfall is anticipated within 4-6 hours to prevent chemical wash-off and environmental leaching.',
      'Water Quality: Use clean, neutral pH pond or borewell water (pH 6.5 - 7.5). Avoid muddy or alkaline hard water which deactivates active ingredients.'
    ],
    safetyPrecautions: [
      'Mandatory PPE: Always wear a protective cotton face mask, rubber gloves, and eye goggles during mixing and application.',
      'Wind Direction: Always walk and spray with the wind blowing away from your back; never spray into the wind.',
      'Livestock & Water Safety: Prevent cattle, goats, and poultry from grazing in sprayed plots for a minimum of 14 days.',
      'Container Disposal: Triple-rinse empty pesticide containers, puncture the bottom, and bury safely away from drinking water wells.'
    ],
    expertConsultationGuidance: {
      kvkAdvice: 'Consult the nearest Krishi Vigyan Kendra (KVK) Agronomist or State Agricultural Extension Officer (AO) for on-site verification before heavy chemical purchases.',
      helpline: 'Kisan Call Centre Toll-Free: 1800-180-1551 (Available 6:00 AM to 10:00 PM in 22 regional Indian languages).',
      portal: 'National Farmer Portal: farmer.gov.in / mkisan.gov.in'
    },
    followUpQuestions: [
      `What is the current irrigation method used in your ${crop} field (Drip, Furrow, or Flood)?`,
      `Have you observed any discoloration or blackening on the lower stem or roots?`,
      `What chemical or organic fertilizers were applied in the last 15 days?`
    ]
  };
}
