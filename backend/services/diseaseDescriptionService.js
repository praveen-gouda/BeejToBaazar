/**
 * Disease Description Service for BeejToBaazar AI Crop Disease Scanner
 * Produces concise, farmer-friendly, highly structured 5-part disease descriptions:
 * 
 * A. Disease Overview (~40-60 words)
 * B. Visible Symptoms (3-5 short bullet points)
 * C. Crop Damage (~20-35 words)
 * D. Recommended Treatment (Practical guidance, reliable active ingredients, safety/label precautions)
 * E. Quick Shopping-Style Summary (Amazon/Flipkart inspired product/advisory card)
 * 
 * Supports both curated agronomic profiles and dynamic synthesis for ANY crop/disease
 * returned by Gemini Vision AI.
 */

// Curated profiles for common Indian agricultural diseases
const CURATED_DISEASE_PROFILES = {
  'tomato-early-blight': {
    overview: 'Early blight is a prevalent fungal disease caused by Alternaria solani. It primarily attacks tomatoes, potatoes, and eggplants during warm, humid conditions. Spores survive in crop debris and soil, spreading to lower leaves via rain splash or sprinkler irrigation, gradually defoliating the plant if unchecked.',
    symptoms: [
      'Dark brown to black circular spots with concentric target-like rings',
      'Yellow chlorotic halos surrounding the dark lesions on older lower leaves',
      'Sunken, leathery dark patches on stems and near the fruit stem-end',
      'Premature leaf yellowing, browning, and progressive leaf drop'
    ],
    cropDamage: 'Severe leaf drop exposes green tomatoes to direct sunscald, impairs sugar synthesis, and reduces marketable fruit yield by 20% to 50% under persistent damp weather.',
    treatment: {
      guidance: 'Prune and safely destroy lower infected foliage. Avoid overhead irrigation and apply plastic or straw mulch to halt soil-splash. If chemical control is warranted by heavy pressure, apply Mancozeb 75% WP @ 2.5g/L or Azoxystrobin 23% SC @ 1ml/L.',
      safetyPrecautions: 'Wear protective mask and gloves while spraying. Observe a mandatory 7-day pre-harvest interval (PHI) and strictly follow CIBRC container label dosages.'
    },
    shoppingSummary: {
      title: 'Tomato Early Blight Protection & Cure Advisory',
      oneLineSummary: 'Targeted fungal intervention to halt Alternaria concentric spots and protect tomato foliage.',
      keySymptoms: 'Concentric target rings with yellow halo on lower leaves',
      mainImpact: 'Defoliation, sunscald on fruit, up to 40% yield drop',
      recommendedNextAction: 'Remove lower infected leaves, apply mulch, and spray Mancozeb or Neem oil.'
    }
  },
  'tomato-late-blight': {
    overview: 'Late blight is a destructive water-mold disease caused by Phytophthora infestans. It rapidly infects tomatoes and potatoes during cool, cloudy, high-humidity weather (15°C–22°C). Windblown spores can travel miles, destroying entire canopies and rotting fruits within days if immediate management is not initiated.',
    symptoms: [
      'Large, irregular water-soaked dark greenish-brown lesions on leaves',
      'White downy fungal growth visible on leaf undersides in morning dew',
      'Rapid wilting, browning, and sudden collapse of leaves and stems',
      'Firm, greasy brown decayed patches on green and ripening tomato fruits'
    ],
    cropDamage: 'Infection causes complete foliage collapse within 4 to 7 days, frequently resulting in total crop loss (80%–100%) if not arrested during early onset.',
    treatment: {
      guidance: 'Uproot and destroy heavily blighted plants away from the field. Apply preventive sprays of Copper Oxychloride 50% WP @ 3g/L or systemic Cymoxanil 8% + Mancozeb 64% WP @ 2g/L at earliest sign of lesions.',
      safetyPrecautions: 'Do not spray during high winds. Store fungicides away from farm animals and wash spray equipment away from open water sources.'
    },
    shoppingSummary: {
      title: 'Late Blight Rapid Defense & Containment Guide',
      oneLineSummary: 'Urgent containment protocol against fast-moving Phytophthora fungal downy rot.',
      keySymptoms: 'Water-soaked oily lesions with white downy growth underneath',
      mainImpact: 'Total canopy collapse and fruit rot within one week',
      recommendedNextAction: 'Spray Cymoxanil+Mancozeb immediately and eliminate standing water.'
    }
  },
  'tomato-yellow-leaf-curl': {
    overview: 'Tomato Yellow Leaf Curl Virus (TYLCV) is a destructive plant virus transmitted by the silverleaf whitefly (Bemisia tabaci). It affects tomatoes and peppers across semi-arid regions. The virus disrupts plant hormones, causing extreme stunting and complete blossom drop when plants are infected before flowering.',
    symptoms: [
      'Severe upward curling and cupping of young tomato leaves',
      'Marked yellowing (chlorosis) along leaf margins and between veins',
      'Dwarf, bushy appearance with severely shortened stem internodes',
      'Extensive flower drop resulting in few or no marketable fruits'
    ],
    cropDamage: 'Early vegetative infection halts vegetative expansion and fruit set, leading to complete commercial harvest loss of 70% to 100% across vulnerable plots.',
    treatment: {
      guidance: 'Chemicals cannot cure viral infection. Focus entirely on controlling the whitefly vector: install yellow sticky traps (15/acre), apply cold-pressed Neem Oil (10,000 ppm @ 3ml/L), and use silver reflective mulches. Rogue out infected seedlings immediately.',
      safetyPrecautions: 'Use organic vector controls early to preserve natural ladybird beetle predators and avoid chemical resistance in whitefly populations.'
    },
    shoppingSummary: {
      title: 'Tomato Yellow Leaf Curl (TYLCV) Vector Management',
      oneLineSummary: 'Preventive whitefly control plan to stop the spread of hormonal leaf curl virus.',
      keySymptoms: 'Upward curled leaves, margin yellowing, bushy dwarf plant',
      mainImpact: 'Complete blossom drop and vegetative stunting',
      recommendedNextAction: 'Install yellow sticky traps, rogue diseased plants, spray Neem oil.'
    }
  },
  'potato-early-blight': {
    overview: 'Potato early blight is an airborne fungal disease caused by Alternaria solani. It targets potato foliage and tubers across major potato belts during warm, alternating wet-and-dry periods. Stressed plants with low nitrogen or heavy tuber loads are particularly susceptible.',
    symptoms: [
      'Small, scattered dark brown spots developing concentric ring patterns',
      'Yellow chlorosis encircling mature leaf lesions',
      'Lower leaves turn brown, wither, and cling dry to the stems',
      'Sunken brown, dry, corky lesions on harvested potato tubers'
    ],
    cropDamage: 'Defoliation reduces photosynthetic capacity during bulking stage, shrinking potato tuber size, decreasing dry matter, and lowering harvest weight by 15% to 35%.',
    treatment: {
      guidance: 'Maintain balanced crop nutrition with potassium to build epidermal cell strength. Spray Mancozeb 75% WP @ 2.5g/L or Difenoconazole 25% EC @ 0.5ml/L at canopy closure before spore proliferation.',
      safetyPrecautions: 'Wear protective goggles and respirator. Follow label recommendations on mixing ratios and never exceed approved dosage rates.'
    },
    shoppingSummary: {
      title: 'Potato Early Blight Protection & Tuber Vigor Guide',
      oneLineSummary: 'Protect potato foliage and prevent tuber dry rot caused by Alternaria fungus.',
      keySymptoms: 'Concentric rings on lower leaves, premature foliage drying',
      mainImpact: 'Smaller tuber bulking size and reduced market grade',
      recommendedNextAction: 'Apply foliar Mancozeb spray and ensure balanced potassium fertilization.'
    }
  },
  'potato-late-blight': {
    overview: 'Potato late blight, caused by Phytophthora infestans, is historically the most dangerous potato disease worldwide. It thrives in cool temperatures (12°C–20°C) with prolonged relative humidity exceeding 90%. It sweeps rapidly across whole fields, turning healthy vines into blackened waste.',
    symptoms: [
      'Irregular, dark water-soaked spots on leaves that expand very quickly',
      'Delicate white fungal mildew on leaf undersides in damp mornings',
      'Stems turn brown to purplish-black and easily snap in the wind',
      'Tubers develop rusty-brown dry granular rot beneath the skin'
    ],
    cropDamage: 'Destroys foliage within days and causes devastating tuber breakdown both in field soil and cold storage, often causing 50% to 100% loss.',
    treatment: {
      guidance: 'Earthing up soil protects tubers from rain-washed spores. Spray prophylactic Mancozeb 75% WP @ 2.5g/L before rains; switch to Dimethomorph 50% WP @ 1g/L or Metalaxyl-M + Mancozeb @ 2.5g/L on confirmed appearance.',
      safetyPrecautions: 'Never use leftover spray mixture next day. Comply strictly with 14-day pre-harvest intervals to ensure safe tuber consumption.'
    },
    shoppingSummary: {
      title: 'Potato Late Blight Emergency Field Treatment',
      oneLineSummary: 'Fast-action systemic fungicide plan to halt black vine collapse and tuber rot.',
      keySymptoms: 'Expanding black water-soaked lesions with white mold underneath',
      mainImpact: 'Catastrophic vine death and rotten tubers in field/storage',
      recommendedNextAction: 'Apply Metalaxyl-M fungicide, earth up ridges, and stop irrigation.'
    }
  },
  'rice-leaf-blast': {
    overview: 'Rice blast is a serious fungal disease caused by Magnaporthe oryzae (Pyricularia oryzae). It damages paddy leaves, collars, and neck nodes across irrigated and rainfed ecologies. Heavy nitrogen application, overcast skies, and high nighttime humidity strongly favor blast epidemics.',
    symptoms: [
      'Spindle or diamond-shaped lesions with gray-whitish centers and dark margins',
      'Lesions enlarge, coalesce, and cause entire leaf blades to scorch and dry',
      'Blackish-brown discoloration at leaf collar junction causing leaf drop',
      'Rotten neck node where panicle turns black and snaps before grain fill'
    ],
    cropDamage: 'Can cause severe blast burnout and neck blast, resulting in chaffy, empty grains and yield reductions ranging from 30% to 70% in susceptible varieties.',
    treatment: {
      guidance: 'Split nitrogen applications instead of heavy single doses. Maintain balanced potassium levels. At first leaf symptoms, spray Tricyclazole 75% WP @ 0.6g/L or Isoprothiolane 40% EC @ 1.5ml/L of water.',
      safetyPrecautions: 'Apply during calm morning hours with adequate water volume (200L/acre). Use protective footwear and rinse skin thoroughly after spraying.'
    },
    shoppingSummary: {
      title: 'Paddy Rice Blast Curative & Collar Protection Plan',
      oneLineSummary: 'Diamond-spot targeted fungicide treatment to save rice panicles and grain fill.',
      keySymptoms: 'Spindle-shaped spots with gray centers, brown burnt leaves',
      mainImpact: 'Chaffy empty grains, neck break, heavy harvest loss',
      recommendedNextAction: 'Spray Tricyclazole 75% WP, reduce urea top-dressing, drain stagnant water.'
    }
  },
  'cotton-bacterial-blight': {
    overview: 'Bacterial blight of cotton (angular leaf spot) is caused by Xanthomonas citri pv. malvacearum. It attacks cotton foliage, blackarms (stems), and bolls across rainfed and irrigated cotton belts. Warm rains and wind-driven storms accelerate bacterial ooze penetration through stomatal openings.',
    symptoms: [
      'Angular, water-soaked leaf spots bounded tightly by leaf veinlets',
      'Lesions turn dark brown to black and dry out on upper leaf surface',
      'Elongated black lesions girdling branches and main stems (blackarm)',
      'Water-soaked circular dark spots on developing cotton bolls'
    ],
    cropDamage: 'Causes early defoliation, branch breakage, and boll rot, staining lint fibers and decreasing raw cotton seed-cotton yields by 20% to 40%.',
    treatment: {
      guidance: 'Treat seeds with hot water or certified seed protectants before sowing. Spray Copper Oxychloride 50% WP @ 2.5g/L combined with Streptocycline @ 1g per 10 litres of water during early vegetative development.',
      safetyPrecautions: 'Do not spray when foliage is soaking wet. Store bactericides away from direct heat and wear rubber gloves during tank mixing.'
    },
    shoppingSummary: {
      title: 'Cotton Angular Leaf Spot & Blackarm Management',
      oneLineSummary: 'Combined copper bactericide protocol to protect cotton bolls and fiber quality.',
      keySymptoms: 'Vein-bounded angular leaf spots, black stem cankers',
      mainImpact: 'Branch snapping, premature boll drop, lint staining',
      recommendedNextAction: 'Spray Copper Oxychloride + Streptocycline and remove infected branches.'
    }
  },
  'healthy-crop-leaf': {
    overview: 'The examined plant foliage shows normal cellular pigmentation, intact cuticle, and healthy venation. No visible signs of pathogenic fungal spots, bacterial lesions, viral mosaics, or chewing insect pest infestation were detected on the submitted crop specimen.',
    symptoms: [
      'Uniform vibrant green leaf color with no necrotic or yellow spots',
      'Normal leaf expansion and natural margin contours',
      'Clean epidermal surface free of fungal mold, rust pustules, or webbings',
      'Vigorous stem and leaf petiole attachment'
    ],
    cropDamage: 'No active damage detected. The plant maintains complete photosynthetic capability and normal transpiration, supporting healthy flowering and optimum harvest potential.',
    treatment: {
      guidance: 'Maintain balanced nutrient application based on soil test advisories. Apply regular organic soil amendments (FYM with Trichoderma) and preventative neem oil sprays to sustain natural plant immunity.',
      safetyPrecautions: 'Do not apply unnecessary synthetic fungicides or pesticides. Overuse of agrochemicals on healthy crops wastes money and disrupts beneficial soil microbes.'
    },
    shoppingSummary: {
      title: 'Healthy Crop Vigor & Maintenance Advisory',
      oneLineSummary: 'Crop foliage is clean and thriving — maintain balanced organic care.',
      keySymptoms: 'Clean green leaves, no spots, strong leaf structure',
      mainImpact: 'Optimal photosynthesis and strong yield growth potential',
      recommendedNextAction: 'Continue scheduled irrigation, balanced N-P-K, and preventive neem care.'
    }
  }
};

/**
 * Normalizes text to key for matching
 */
function normalizeKey(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Synthesizes a structured 5-part description dynamically for ANY crop and disease
 */
function synthesizeDynamicDescription({
  cropName = 'Crop',
  diseaseName = 'Plant Condition',
  healthStatus = 'Diseased',
  confidence = 'Moderate',
  severity = 'Moderate',
  symptoms = [],
  causes = [],
  pathogen = ''
}) {
  const isHealthy = healthStatus === 'Healthy' || diseaseName.toLowerCase().includes('healthy');
  const isUncertain = confidence === 'Low' || confidence === 'Unable to Assess' || healthStatus === 'Unable to Determine';

  if (isHealthy) {
    return {
      overview: `The ${cropName} specimen shows healthy leaf tissue with uniform chlorophyll pigmentation and no active pathogen damage. The vascular network is intact, indicating proper moisture uptake and balanced physiological function across the plant canopy.`,
      symptoms: [
        'Even leaf coloration with no chlorotic halos or brown necrotic spots',
        'Normal leaf turgor and healthy epidermal cell structure',
        'Clean leaf surface with no fungal spores, powdery mold, or webbing',
        'Intact leaf margins and vigorous petiole attachment'
      ],
      cropDamage: 'No disease damage observed. The crop maintains full photosynthetic efficiency, supporting regular vegetative growth, blossom retention, and optimal seasonal harvest yields.',
      treatment: {
        guidance: `Continue balanced fertilization matching the ${cropName} growth stage. Avoid excess urea which causes succulent foliage. Apply preventive cold-pressed Neem Oil (3ml/L) every 15 days to protect against sucking pests.`,
        safetyPrecautions: 'Do not apply chemical fungicides to healthy crops. Practice crop rotation and maintain clean field borders.'
      },
      shoppingSummary: {
        title: `${cropName} Health & Vigor Maintenance Guide`,
        oneLineSummary: `Your ${cropName} leaves are healthy and free from visible fungal or bacterial infection.`,
        keySymptoms: 'Clean foliage, vigorous green color, no spots',
        mainImpact: 'Full photosynthetic capability and high yield potential',
        recommendedNextAction: 'Maintain balanced irrigation and preventive organic neem protection.'
      }
    };
  }

  // Uncertain / Low confidence diagnosis
  if (isUncertain) {
    return {
      overview: `The uploaded ${cropName} leaf displays visual irregularities resembling ${diseaseName}, but diagnostic confidence is low. Leaf discoloration can result from nutritional deficiencies, moisture stress, or early fungal pathogens. Further verification is essential before initiating chemical treatments.`,
      symptoms: symptoms.length >= 3 ? symptoms.slice(0, 4) : [
        `Visible discoloration or spot formation on ${cropName} foliage`,
        'Irregular leaf texture or marginal drying symptoms',
        'Partial yellowing that could indicate stress or early fungal onset'
      ],
      cropDamage: 'Potential localized leaf stress that may slow vegetative development if conditions worsen, but applying unverified chemical sprays can harm delicate foliage and soil health.',
      treatment: {
        guidance: `Safety First: Do not spray chemical fungicides without expert confirmation. Collect 2–3 affected leaf samples and consult your local Krishi Vigyan Kendra (KVK) or Block Agronomy Officer for microscopic verification.`,
        safetyPrecautions: 'Avoid chemical spraying based on uncertain photographic results. Always confirm pathogen identity with an agricultural scientist.'
      },
      shoppingSummary: {
        title: `${cropName} Diagnostic Advisory — Expert Verification Advised`,
        oneLineSummary: `Low-confidence match for ${diseaseName} on ${cropName}. Consult local KVK before chemical spraying.`,
        keySymptoms: symptoms[0] || 'Unconfirmed discoloration on leaf surface',
        mainImpact: 'Foliar stress requiring physical diagnosis confirmation',
        recommendedNextAction: 'Take leaf sample to local Krishi Vigyan Kendra (KVK) for physical verification.'
      }
    };
  }

  // High / Moderate confidence dynamic disease description
  const cleanSymptoms = symptoms.length >= 3 
    ? symptoms.slice(0, 4) 
    : [
        `Visible localized lesions and discoloration on ${cropName} foliage`,
        `Yellow chlorotic margins surrounding affected leaf tissues`,
        `Premature browning and drying of infected leaf segments`,
        `Reduced leaf canopy density due to progressive lesion spread`
      ];

  const pathogenText = pathogen ? ` (${pathogen})` : '';

  return {
    overview: `${diseaseName}${pathogenText} is a plant pathology condition affecting ${cropName} crops. It typically proliferates under favorable humidity, poor air circulation, or rain splash. Pathogen structures invade leaf pores or microscopic wounds, impairing chlorophyll production and leading to localized necrotic spotting.`,
    symptoms: cleanSymptoms,
    cropDamage: `Infection reduces photosynthetic leaf surface, leading to early leaf drop, stunted vegetative vigor, and potential harvest yield reduction of 15% to 40% if left unmanaged.`,
    treatment: {
      guidance: `Prune and safely destroy heavily infected leaves to reduce spore reservoir. Improve field airflow through proper spacing. Where warranted by severity, apply recommended bio-fungicides like Trichoderma viride or approved CIBRC certified protective fungicides.`,
      safetyPrecautions: `Always wear personal protective gear (mask and gloves) when handling plant protection inputs. Follow package label instructions, dilution ratios, and pre-harvest intervals.`
    },
    shoppingSummary: {
      title: `${cropName} ${diseaseName} Treatment & Protection Advisory`,
      oneLineSummary: `Actionable agronomic guidance to control ${diseaseName} and safeguard ${cropName} harvest.`,
      keySymptoms: cleanSymptoms[0] || 'Characteristic foliar lesions',
      mainImpact: 'Reduced photosynthetic canopy and potential yield decrease',
      recommendedNextAction: 'Remove severely infected leaves and apply approved targeted crop protection.'
    }
  };
}

/**
 * Main export: Retrieves or generates the standard 5-part disease description
 */
export function getStructuredDiseaseDescription({
  cropName = 'Crop',
  diseaseName = 'Plant Condition',
  healthStatus = 'Diseased',
  confidence = 'Moderate',
  severity = 'Moderate',
  symptoms = [],
  causes = [],
  pathogen = ''
}) {
  const normCrop = normalizeKey(cropName);
  const normDisease = normalizeKey(diseaseName);

  // Check direct combination or single match
  const candidateKeys = [
    `${normCrop}-${normDisease}`,
    normDisease,
    normCrop
  ];

  for (const key of candidateKeys) {
    if (CURATED_DISEASE_PROFILES[key]) {
      return CURATED_DISEASE_PROFILES[key];
    }
  }

  // Check partial key matches in curated store
  for (const [key, profile] of Object.entries(CURATED_DISEASE_PROFILES)) {
    if ((normCrop && key.includes(normCrop)) && (normDisease && key.includes(normDisease))) {
      return profile;
    }
  }

  // Synthesize dynamically for any crop or disease
  return synthesizeDynamicDescription({
    cropName,
    diseaseName,
    healthStatus,
    confidence,
    severity,
    symptoms,
    causes,
    pathogen
  });
}

export default {
  getStructuredDiseaseDescription
};
