// English (en) - Master Translation & Agricultural Knowledge Dictionary
export const en = {
  appName: "BeejToBaazar",
  tagline: "From Seed to Market",
  heroTitle: "Smart Farming Platform for India's Kisans",
  heroSubtitle: "Empowering farmers with AI crop disease diagnosis, real-time APMC Mandi prices, direct crop sales with 0% middleman fees, and certified agri-inputs.",
  scanCropCta: "Scan Crop Disease (AI)",
  mandiRatesCta: "Check Mandi Rates",
  sellCropCta: "Sell Your Harvest",
  navHome: "Home",
  navScanner: "AI Disease Scanner",
  navLandSoil: "Land & Soil",
  navLandSoilFull: "Land & Soil Intelligence",
  navSoil: "Soil Health",
  navDrainage: "Smart Drainage",
  navMandi: "Mandi Prices",
  navSell: "Marketplace",
  navWeather: "Weather Advisory",
  navKnowledge: "Crop Knowledge",
  navVideos: "Agri Videos",
  navProducts: "Agri Store",
  navMore: "More",
  navProfile: "My Profile",
  navLogin: "Login / Sign Up",
  logout: "Logout",
  farmingGuides: "Farming Guides",
  watchOnYoutube: "Watch on YouTube",
  weatherTitle: "Local Weather Advisory",
  mandiTickerTitle: "Live APMC Mandi Rates",
  howItWorks: "How BeejToBaazar Works",
  step1Title: "Plan Your Farming",
  step1Desc: "Explore crop information, seeds, agricultural inputs and cultivation guidance.",
  step2Title: "Detect Crop Diseases",
  step2Desc: "Upload crop images and use Gemini Vision AI to identify possible diseases and symptoms.",
  step3Title: "Get Smart Farming Guidance",
  step3Desc: "Receive disease-specific treatment information, nutrient guidance, weather updates and agricultural recommendations.",
  step4Title: "Connect to Markets",
  step4Desc: "Explore mandi prices, list crops and connect with potential buyers.",
  capability1Title: "AI-Powered Crop Intelligence",
  capability1Desc: "Gemini-powered crop image analysis and agricultural assistance.",
  capability2Title: "Multilingual Farmer Support",
  capability2Desc: "Agricultural information in supported Indian languages.",
  capability3Title: "Smart Farming Insights",
  capability3Desc: "Weather information, crop guidance and mandi intelligence.",
  capability4Title: "Farm-to-Market Ecosystem",
  capability4Desc: "Agricultural input discovery, crop listings and buyer connections.",
  footerHelpline: "Kisan Call Centre Toll Free:",
  emergencyHelp: "1800-180-1551 (6 AM - 10 PM)",

  // Scanner & AI Diagnosis Strings
  scanner: {
    title: "AI Crop Disease Diagnostic Engine",
    subtitle: "Snap a photo of your damaged crop leaf to identify fungal, bacterial, or viral diseases and receive actionable organic & chemical treatment protocols.",
    openCamera: "Open Live Camera",
    takePhoto: "Take Photo",
    cancel: "Cancel",
    uploadPhoto: "Upload Leaf Photo",
    changePhoto: "Change Photo",
    noImageSelected: "No Leaf Image Selected",
    noImageDesc: "Take a clear photo with your camera, upload a photo, or choose from our sample leaf library.",
    alignFrame: "Align infected leaf inside frame",
    cropHintLabel: "Crop Type (Optional for higher precision)",
    cropHintPlaceholder: "Select or search crop (e.g. Tomato, Potato, Rice, Corn, Wheat...)",
    autoDetectCrop: "🔍 Auto-Detect Crop (Default)",
    analyzeCta: "Analyze Leaf with AI Doctor",
    analyzing: "Diagnosing Pathogen...",
    processed: "Processed",
    sampleLibrary: "Sample Leaf Library",
    sampleDesc: "Click any sample leaf below to test the AI engine instantly:",
    samplesCount: "Samples",
    tipsTitle: "Tips for Best Accuracy",
    tipsDesc: "Take photos in good daylight. Keep the camera focused on the leaf lesions and avoid harsh flash shadows.",
    healthy: "Healthy",
    diseased: "Diseased",
    scanAnother: "Scan Another Crop",
    printReport: "Print / Save PDF Report",
    confidence: "Confidence",
    severity: "Severity",
    pathogen: "Pathogen",
    diagnosisId: "Diagnosis ID",
    possibleMatchBadge: "⚠️ Possible Match (Caution)",
    confidentBadge: "✅ High Confidence Diagnosis",
    invalidImageTitle: "No Supported Crop/Leaf Detected",
    invalidImageDesc: "The uploaded photo does not appear to contain an agricultural crop leaf. Please upload a clear photo of your plant foliage.",
    lowConfidenceTitle: "Unable to Identify Crop Confidently",
    lowConfidenceDesc: "We could not identify the crop species from this image with high confidence. Please select your crop manually or upload a clearer photo in natural daylight.",
    uncertainTitle: "Uncertain Disease Diagnosis",
    uncertainDesc: "The AI system could not identify a specific pathogen confidently (<60% confidence). To avoid misdiagnosis, please upload a sharper, well-lit photo of the affected leaf.",
    aiUnavailableTitle: "AI Analysis Service Unavailable",
    aiUnavailableDesc: "AI analysis is currently unavailable. Please try again.",
    tryAgain: "Try Again",
    symptomsTitle: "Identified Leaf Symptoms",
    causesTitle: "Pathogen Causes & Environmental Triggers",
    treatmentTitle: "Recommended Treatment & Spraying Schedule",
    treatmentSubtitle: "Follow dosage instructions strictly to avoid leaf burn or chemical resistance.",
    organicTab: "🌿 Organic & Bio Remedies",
    chemicalTab: "🧪 Chemical Fungicide Schedule",
    preventionTitle: "Long-Term Agronomic Prevention Practices",
    productsTitle: "Recommended Medicines & Bio-Fungicides",
    viewStore: "View Store",
    addToCart: "+ Add to Cart",
    videosTitle: "Educational Video Masterclass",
    disclaimerTitle: "Agricultural Advisory Disclaimer",
    disclaimerText: "AI prediction is for decision-support and informational purposes. For severe multi-acre pest outbreaks, please consult your district Krishi Vigyan Kendra (KVK) or Block Agriculture Officer."
  },

  // Disease Specific Localizations
  diseases: {
    "tomato-early-blight": {
      crop: "Tomato",
      diseaseName: "Early Blight",
      pathogenType: "Fungal",
      severityText: "Moderate to High",
      symptoms: [
        "Dark brown to black concentric target-like rings on older lower leaves",
        "Yellow halo (chlorosis) surrounding the dark necrotic lesions",
        "Premature leaf drop leading to sunscald on ripening tomato fruit",
        "Sunken, leathery dark spots on stems and fruit near the stem attachment"
      ],
      causes: [
        "Alternaria solani fungal spores surviving in infected soil or plant debris",
        "Warm temperatures (24°C - 30°C) coupled with high humidity or frequent dew",
        "Overhead irrigation splashing soil-borne spores onto lower foliage",
        "Dense canopy with poor air circulation"
      ],
      organicTreatment: [
        "Spray Neem Oil extract (5ml/L water) or Bio-Fungicide (Trichoderma viride @ 5g/L) every 7-10 days",
        "Apply copper hydroxide or Bordeaux mixture (1%) as a protective organic spray",
        "Prune and safely burn/bury all lower infected leaves (do not compost)"
      ],
      chemicalTreatment: [
        "Spray Mancozeb 75% WP @ 2.5g/L or Chlorothalonil 75% WP @ 2g/L at first sign of spots",
        "For severe infections: Azoxystrobin 23% SC @ 1ml/L or Difenoconazole 25% EC @ 0.5ml/L",
        "Ensure thorough coverage under the leaves; rotate chemical groups to prevent resistance"
      ],
      prevention: [
        "Practice 3-year crop rotation avoiding Solanaceae family (Potato, Brinjal, Chilli)",
        "Use drip irrigation instead of overhead sprinklers to keep foliage dry",
        "Mulch soil around plants with straw or plastic to prevent soil splash",
        "Space plants at least 45-60cm apart for optimal airflow and sunlight"
      ]
    },
    "tomato-late-blight": {
      crop: "Tomato",
      diseaseName: "Late Blight",
      pathogenType: "Oomycete / Water Mold",
      severityText: "Severe (High Risk)",
      symptoms: [
        "Large, water-soaked irregular greenish-black lesions that spread rapidly",
        "White fungal downy mold appearing on undersides of leaves during high humidity",
        "Rapid wilting, browning, and collapse of entire foliage within 4-7 days",
        "Firm, rough, greasy brown patches on green and ripe tomato fruits"
      ],
      causes: [
        "Phytophthora infestans active during cool, wet, humid weather (15°C - 22°C)",
        "Wind-blown spores traveling miles from nearby infected fields or cull piles",
        "Prolonged leaf wetness for more than 8-10 hours"
      ],
      organicTreatment: [
        "Immediate preventive spray of Copper Oxychloride 50% WP @ 3g/L",
        "Apply Bacillus subtilis bio-fungicide @ 10ml/L on unaffected surrounding crops",
        "Uproot severely destroyed plants and deep bury away from the farm"
      ],
      chemicalTreatment: [
        "Cymoxanil 8% + Mancozeb 64% WP (Curzate) @ 2.5g/L immediately",
        "Metalaxyl-M 4% + Mancozeb 64% WP (Ridomil Gold) @ 2.5g/L water",
        "Dimethomorph 50% WP @ 1g/L alternating with Fenamidone 10% + Mancozeb 50% WG"
      ],
      prevention: [
        "Plant certified resistant varieties (e.g., Arka Rakshak, Kashi Vishesh)",
        "Avoid planting tomatoes near late-season potato crops",
        "Ensure rapid field drainage during monsoon seasons"
      ]
    },
    "tomato-yellow-leaf-curl": {
      crop: "Tomato",
      diseaseName: "Yellow Leaf Curl Virus (TYLCV)",
      pathogenType: "Viral (Whitefly Vector)",
      severityText: "High",
      symptoms: [
        "Upward cupping, curling, and crinkling of leaf margins",
        "Pronounced yellowing (chlorosis) between veins on young terminal shoots",
        "Severe stunting and bushy dwarfed appearance of infected plants",
        "Drastic flower drop and complete failure of fruit setting if infected early"
      ],
      causes: [
        "Transmitted exclusively by the Silverleaf Whitefly (Bemisia tabaci)",
        "Continuous cropping allowing whitefly populations to build up year-round",
        "Hot and dry weather promoting rapid whitefly breeding"
      ],
      organicTreatment: [
        "Install yellow sticky traps (15-20 traps/acre) at canopy height to capture whiteflies",
        "Spray 1% Neem Seed Kernel Extract (NSKE 5%) or 10,000 PPM Azadirachtin @ 2ml/L",
        "Spray Verticillium lecanii entomopathogenic fungi @ 5g/L during morning hours"
      ],
      chemicalTreatment: [
        "Spray Imidacloprid 17.8% SL @ 0.5ml/L or Acetamiprid 20% SP @ 0.4g/L for vector control",
        "Diafenthiuron 50% WP @ 1.2g/L or Spiromesifen 22.9% SC @ 1ml/L for nymph stages",
        "Thiamethoxam 25% WG @ 0.3g/L as systemic protection"
      ],
      prevention: [
        "Use 40-mesh insect-proof nylon netting in nurseries",
        "Erect border crops (2 rows of Maize or Sorghum) around tomato fields as whitefly barrier",
        "Rogue out and destroy infected viral plants immediately"
      ]
    },
    "potato-late-blight": {
      crop: "Potato",
      diseaseName: "Late Blight",
      pathogenType: "Oomycete Fungus",
      severityText: "Severe",
      symptoms: [
        "Water-soaked dark lesions on leaf tips and margins with translucent edges",
        "White fungal mildew underneath leaves during high morning humidity",
        "Stems turning black and collapsing, causing foul-smelling rot",
        "Tuber skin showing brown-purple discoloration with dry granular rot underneath"
      ],
      causes: [
        "Infected seed tubers carrying latent fungal mycelium",
        "Relative humidity > 90% and temperatures between 10°C - 20°C for 2+ consecutive days",
        "Wind and rain splash dispersal across adjacent fields"
      ],
      organicTreatment: [
        "Spray Bordeaux mixture 1% or Copper Oxychloride 50% WP @ 2.5g/L preventively",
        "Bio-spray with Trichoderma harzianum @ 5g/L enriched in vermicompost"
      ],
      chemicalTreatment: [
        "Dimethomorph 50% WP @ 1g/L + Mancozeb @ 2g/L tank mix",
        "Mandipropamid 23.4% SC @ 0.8ml/L (Revus) during active disease spread",
        "Cymoxanil 8% + Mancozeb 64% WP @ 2.5g/L at early infection"
      ],
      prevention: [
        "Use certified disease-free seed tubers from trusted agricultural universities",
        "Earthing up properly to protect underground tubers from spore runoff",
        "De-haulm (cut and remove top foliage) 10-12 days before harvest"
      ]
    },
    "rice-leaf-blast": {
      crop: "Rice / Paddy",
      diseaseName: "Rice Blast",
      pathogenType: "Fungal",
      severityText: "High",
      symptoms: [
        "Spindle-shaped or diamond-shaped lesions with greyish-white center and brown-red margin",
        "Lesions enlarge and coalesce, destroying whole leaf blade ('leaf blast')",
        "Blackening of neck nodes causing panicle breakage and empty grains ('neck blast')",
        "Severe lodging and total grain yield loss in untreated fields"
      ],
      causes: [
        "Excessive nitrogenous fertilizer (Urea) application making leaves succulent",
        "High relative humidity (> 93%) and prolonged dew periods with temps 20°C - 26°C",
        "Cloudy skies, light drizzle, and dense seedling spacing"
      ],
      organicTreatment: [
        "Seed treatment with Pseudomonas fluorescens @ 10g/kg seed before nursery sowing",
        "Foliar spray of Panchagavya (3%) or fermented butter-milk (5%) every 10 days"
      ],
      chemicalTreatment: [
        "Tricyclazole 75% WP (Beam) @ 0.6g/L or 120g/acre (Gold standard for blast)",
        "Isoprothiolane 40% EC @ 1.5ml/L or Kasugamycin 3% SL @ 2ml/L",
        "Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L"
      ],
      prevention: [
        "Split nitrogen fertilizer into 3-4 doses; avoid heavy single urea dosage",
        "Ensure proper plant spacing (20cm x 15cm) and drainage in nursery",
        "Treat seeds with Carbendazim 50% WP @ 2g/kg seed before sowing"
      ]
    },
    "wheat-yellow-rust": {
      crop: "Wheat",
      diseaseName: "Yellow / Stripe Rust",
      pathogenType: "Fungal",
      severityText: "High",
      symptoms: [
        "Bright yellow powdery pustules (uredinia) arranged in narrow linear stripes along leaf veins",
        "Yellow dust easily rubbing off on fingers or clothes when walking through field",
        "Premature chlorosis and desiccation of flag leaves, directly reducing grain weight",
        "Severely shrivelled grains and reduced flour milling quality"
      ],
      causes: [
        "Cool and humid conditions (10°C - 15°C) prevalent in Northern plains during Jan-Feb",
        "Airborne fungal spores traveling down from Himalayan foothills",
        "Susceptible older wheat cultivars"
      ],
      organicTreatment: [
        "Foliar spray with Trichoderma viride @ 5g/L with cow urine solution (5%)",
        "Early morning spray with sulfur-based organic formulation"
      ],
      chemicalTreatment: [
        "Propiconazole 25% EC (Tilt) @ 1ml/L (200ml in 200L water per acre) immediately upon sighting",
        "Tebuconazole 25.9% EC @ 1ml/L or Picoxystrobin + Cyproconazole SC @ 1ml/L"
      ],
      prevention: [
        "Sow certified rust-resistant wheat varieties (e.g., HD-2967, HD-3086, DBW-187, DBW-222)",
        "Timely sowing in November; avoid late sowing beyond December 10",
        "Monitor field borders and foothill winds routinely"
      ]
    },
    "cotton-bacterial-blight": {
      crop: "Cotton",
      diseaseName: "Bacterial Blight / Angular Leaf Spot",
      pathogenType: "Bacterial",
      severityText: "Moderate to High",
      symptoms: [
        "Small, dark green water-soaked spots bounded by leaf veinlets (angular spots)",
        "Spots turn reddish-brown to black, producing 'Blackarm' lesions on stems and branches",
        "Water-soaked oily spots on developing cotton bolls leading to boll rot and fiber staining",
        "Premature defoliation and shed of flower squares"
      ],
      causes: [
        "Bacterial pathogen carried on fuzzy seeds or infected crop residues",
        "Warm, wet weather (28°C - 34°C) with gusty rainstorms",
        "Overhead water splash spreading bacteria through stomatal openings"
      ],
      organicTreatment: [
        "Seed delinting with concentrated sulfuric acid followed by bio-agent dressing",
        "Foliar spray of Copper Oxychloride 50% WP @ 2.5g/L combined with fresh Cow Dung extract (2%)"
      ],
      chemicalTreatment: [
        "Streptocycline (Streptomycin sulphate + Tetracycline) @ 0.1g/L (6-8g per 60L water) + Copper Oxychloride @ 2.5g/L",
        "Copper Hydroxide 53.8% WG @ 2g/L"
      ],
      prevention: [
        "Use acid-delinted and certified disease-free BT Cotton hybrid seeds",
        "Destroy and burn cotton stalks after final picking; avoid ratoon cropping",
        "Ensure wide spacing (90cm x 60cm) to allow breeze penetration"
      ]
    },
    "corn-common-rust": {
      crop: "Corn / Maize",
      diseaseName: "Common Rust",
      pathogenType: "Fungal",
      severityText: "Moderate",
      symptoms: [
        "Oval to elongate cinnamon-brown powdery pustules on both upper and lower leaf surfaces",
        "Pustules rupture the leaf epidermis, turning brownish-black later in the season",
        "Extensive leaf chlorosis and premature leaf death if infection begins before silking",
        "Reduced ear fill and smaller kernel sizes"
      ],
      causes: [
        "Fungal spores transported on storm winds from warmer southern regions",
        "Cool to moderate temperatures (16°C - 24°C) with high relative humidity (>95%)",
        "Continuous maize cultivation in nearby blocks"
      ],
      organicTreatment: [
        "Bio-spray with Ampelomyces quisqualis or Trichoderma @ 5g/L",
        "Foliar application of liquid seaweed fertilizer to strengthen natural plant immunity"
      ],
      chemicalTreatment: [
        "Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L",
        "Pyraclostrobin 20% WG @ 1g/L or Mancozeb 75% WP @ 2.5g/L"
      ],
      prevention: [
        "Plant rust-resistant hybrid maize varieties",
        "Early planting to avoid peak spore migration windows",
        "Maintain balanced NPK ratio (do not over-apply pure nitrogen)"
      ]
    },
    "apple-scab": {
      crop: "Apple",
      diseaseName: "Apple Scab",
      pathogenType: "Fungal",
      severityText: "High",
      symptoms: [
        "Olive-green to dull black velvety spots on leaves with feathered margins",
        "Distorted, blistered leaves turning yellow and dropping prematurely",
        "Dark, corky, scabby cracks on apple skin making fruit unmarketable",
        "Fruit deformities and fungal cracking allowing secondary rots"
      ],
      causes: [
        "Fungus overwintering in dead fallen apple leaves on orchard floor",
        "Spring rains discharging ascospores into the canopy during green tip to petal fall",
        "Temperatures between 12°C - 22°C with wet leaf conditions for >9 hours"
      ],
      organicTreatment: [
        "Lime sulfur spray (2-3%) during dormant bud stage",
        "Spray Potassium bicarbonate (3g/L) as a gentle contact organic cure",
        "Clear, shred or compost all fallen orchard leaves with 5% urea spray in autumn"
      ],
      chemicalTreatment: [
        "Captan 50% WP @ 2.5g/L or Mancozeb 75% WP @ 2.5g/L at pink bud stage",
        "Difenoconazole 25% EC @ 0.3ml/L or Myclobutanil 10% WP @ 0.5g/L during post-infection",
        "Kresoxim-methyl 44.3% SC @ 0.5ml/L at petal fall"
      ],
      prevention: [
        "Prune apple canopy annually for maximum sunlight penetration and rapid drying",
        "Select scab-resistant cultivars (e.g., Prima, Priscilla, Liberty)",
        "Orchard sanitation and ground sanitation before bud break"
      ]
    },
    "healthy-crop-leaf": {
      crop: "General / Multi-Crop",
      diseaseName: "Healthy Crop - No Disease Detected",
      pathogenType: "None (Healthy Tissue)",
      severityText: "Healthy (Optimal)",
      symptoms: [
        "Vibrant green leaf blade with balanced chlorophyll distribution",
        "No fungal lesions, bacterial water-soaking, necrotic spots, or pest webbing",
        "Clean vein network with sturdy turgid stem and healthy cellular structure",
        "Normal leaf morphology without viral curling, cupping, or chlorotic mottling"
      ],
      causes: [
        "Optimal soil nutrition, proper irrigation schedule, and healthy microbiome",
        "Effective preventive agronomy practices and disease resistance"
      ],
      organicTreatment: [
        "Continue regular nourishment with Jeevamrutha or Vermiwash (5% foliar spray)",
        "Apply micronutrient mixture (Zinc, Boron, Ferrous) every 20-30 days to sustain vigor"
      ],
      chemicalTreatment: [
        "No chemical fungicides or bactericides required at this stage",
        "Maintain routine preventive scouting and beneficial insect balance"
      ],
      prevention: [
        "Maintain standard soil moisture and balanced N-P-K fertilizer schedules",
        "Keep field borders clean of weeds that harbor insect vectors",
        "Perform weekly visual crop scouting for early pathogen detection"
      ]
    }
  }
};
