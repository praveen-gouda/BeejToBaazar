// Comprehensive Agricultural Knowledge Base and Mock Data Store for BeejToBaazar

export const cropDiseases = [
  {
    id: "tomato-early-blight",
    cropKey: "tomato",
    crop: "Tomato",
    cropScientific: "Solanum lycopersicum",
    diseaseName: "Early Blight",
    pathogen: "Alternaria solani (Fungus)",
    severity: "Moderate to High",
    confidenceDefault: 97.4,
    sampleImage: "/images/tomato-early-blight.jpg",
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
    ],
    recommendedProductIds: ["prod-1", "prod-3", "prod-7"],
    relatedVideoIds: ["vid-1", "vid-4"]
  },
  {
    id: "tomato-late-blight",
    cropKey: "tomato",
    crop: "Tomato",
    cropScientific: "Solanum lycopersicum",
    diseaseName: "Late Blight",
    pathogen: "Phytophthora infestans (Oomycete)",
    severity: "Severe (High Risk)",
    confidenceDefault: 96.8,
    sampleImage: "/images/tomato-late-blight.jpg",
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
    ],
    recommendedProductIds: ["prod-1", "prod-2", "prod-8"],
    relatedVideoIds: ["vid-1", "vid-5"]
  },
  {
    id: "tomato-yellow-leaf-curl",
    cropKey: "tomato",
    crop: "Tomato",
    cropScientific: "Solanum lycopersicum",
    diseaseName: "Yellow Leaf Curl Virus (TYLCV)",
    pathogen: "Tomato yellow leaf curl virus (Begomovirus / Whitefly Vector)",
    severity: "High",
    confidenceDefault: 95.2,
    sampleImage: "/images/tomato-yellow-curl.jpg",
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
    ],
    recommendedProductIds: ["prod-4", "prod-6", "prod-9"],
    relatedVideoIds: ["vid-2", "vid-4"]
  },
  {
    id: "potato-early-blight",
    cropKey: "potato",
    crop: "Potato",
    cropScientific: "Solanum tuberosum",
    diseaseName: "Early Blight",
    pathogen: "Alternaria solani / Alternaria alternata",
    severity: "Moderate",
    confidenceDefault: 95.5,
    sampleImage: "/images/potato-late-blight.jpg",
    symptoms: [
      "Small dark brown necrotic spots on lower potato leaves with concentric ring patterns",
      "Yellowing of surrounding leaf tissue (chlorosis) causing early leaf senescence",
      "Stem lesions turning brown and elongated, reducing tuber bulking"
    ],
    causes: [
      "Fungal spores surviving on crop residue and nightshade weed hosts",
      "Warm temperatures with alternating wet and dry weather cycles"
    ],
    organicTreatment: [
      "Foliar spray with Copper Oxychloride 50% WP @ 2.5g/L",
      "Bio-control spray with Trichoderma viride @ 5g/L"
    ],
    chemicalTreatment: [
      "Mancozeb 75% WP @ 2.5g/L or Chlorothalonil 75% WP @ 2g/L",
      "Difenoconazole 25% EC @ 0.5ml/L at disease onset"
    ],
    prevention: [
      "Crop rotation with non-solanaceous crops (Paddy, Maize, Mustard)",
      "Ensure balanced potassium and nitrogen fertilization"
    ],
    recommendedProductIds: ["prod-1", "prod-3", "prod-7"],
    relatedVideoIds: ["vid-1", "vid-5"]
  },
  {
    id: "potato-late-blight",
    cropKey: "potato",
    crop: "Potato",
    cropScientific: "Solanum tuberosum",
    diseaseName: "Late Blight",
    pathogen: "Phytophthora infestans (Oomycete)",
    severity: "Severe",
    confidenceDefault: 98.1,
    sampleImage: "/images/potato-late-blight.jpg",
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
    ],
    recommendedProductIds: ["prod-1", "prod-2", "prod-8"],
    relatedVideoIds: ["vid-1", "vid-5"]
  },
  {
    id: "rice-leaf-blast",
    cropKey: "rice",
    crop: "Rice / Paddy",
    cropScientific: "Oryza sativa",
    diseaseName: "Rice Blast",
    pathogen: "Magnaporthe oryzae (Pyricularia oryzae)",
    severity: "High",
    confidenceDefault: 96.5,
    sampleImage: "/images/rice-leaf-blast.jpg",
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
    ],
    recommendedProductIds: ["prod-1", "prod-5", "prod-7"],
    relatedVideoIds: ["vid-3", "vid-4"]
  },
  {
    id: "rice-brown-spot",
    cropKey: "rice",
    crop: "Rice / Paddy",
    cropScientific: "Oryza sativa",
    diseaseName: "Brown Spot",
    pathogen: "Bipolaris oryzae (Cochliobolus miyabeanus)",
    severity: "Moderate",
    confidenceDefault: 94.8,
    sampleImage: "/images/rice-leaf-blast.jpg",
    symptoms: [
      "Small, oval to circular dark brown spots with yellow halos evenly scattered on paddy leaves",
      "Infected glumes showing dark brown discoloration and unfulfilled grains ('chaffy grains')",
      "Seedling blight leading to yellowing and dying of young nursery shoots"
    ],
    causes: [
      "Nutrient-deficient soils, especially low potassium, silicon, or zinc levels",
      "Drought stress or intermittent water-logging in fields"
    ],
    organicTreatment: [
      "Seed soaking in Pseudomonas fluorescens bio-slurry (10g/L) for 12 hours",
      "Soil application of farmyard manure mixed with Trichoderma @ 2kg/acre"
    ],
    chemicalTreatment: [
      "Spray Propiconazole 25% EC @ 1ml/L or Hexaconazole 5% SC @ 2ml/L",
      "Mancozeb 75% WP @ 2g/L or Edifenphos 50% EC @ 1ml/L"
    ],
    prevention: [
      "Apply recommended doses of Potash (MOP) and Zinc sulfate (25kg/ha)",
      "Avoid dry nursery beds; keep consistent shallow water depth"
    ],
    recommendedProductIds: ["prod-1", "prod-3", "prod-10"],
    relatedVideoIds: ["vid-3", "vid-4"]
  },
  {
    id: "wheat-yellow-rust",
    cropKey: "wheat",
    crop: "Wheat",
    cropScientific: "Triticum aestivum",
    diseaseName: "Yellow / Stripe Rust",
    pathogen: "Puccinia striiformis f. sp. tritici",
    severity: "High",
    confidenceDefault: 97.9,
    sampleImage: "/images/wheat-yellow-rust.jpg",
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
    ],
    recommendedProductIds: ["prod-1", "prod-3", "prod-10"],
    relatedVideoIds: ["vid-3", "vid-6"]
  },
  {
    id: "wheat-leaf-rust",
    cropKey: "wheat",
    crop: "Wheat",
    cropScientific: "Triticum aestivum",
    diseaseName: "Brown / Leaf Rust",
    pathogen: "Puccinia triticina",
    severity: "Moderate to High",
    confidenceDefault: 95.7,
    sampleImage: "/images/wheat-yellow-rust.jpg",
    symptoms: [
      "Small round-to-oval orange-brown pustules randomly scattered across upper leaf surfaces",
      "No linear striping (unlike Yellow Rust); pustules erupt individually",
      "Leaves turn brown and dry prematurely under heavy infection"
    ],
    causes: [
      "Warm and humid weather (20°C - 25°C) in late wheat reproductive stages (Feb-March)",
      "Wind-blown spores moving from Central and Southern wheat belts"
    ],
    organicTreatment: [
      "Foliar application of Neem seed extract (5%) or Cow dung-urine filtrate (10%)",
      "Bio-fungicide Trichoderma harzianum @ 5g/L spray"
    ],
    chemicalTreatment: [
      "Propiconazole 25% EC @ 1ml/L or Tebuconazole 25.9% EC @ 1ml/L",
      "Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L"
    ],
    prevention: [
      "Plant rust-resistant cultivars (PBW-550, WH-1105, HD-3226)",
      "Avoid excess late nitrogen top dressing"
    ],
    recommendedProductIds: ["prod-3", "prod-7", "prod-10"],
    relatedVideoIds: ["vid-3", "vid-6"]
  },
  {
    id: "cotton-bacterial-blight",
    cropKey: "cotton",
    crop: "Cotton",
    cropScientific: "Gossypium hirsutum",
    diseaseName: "Bacterial Blight / Angular Leaf Spot",
    pathogen: "Xanthomonas citri pv. malvacearum",
    severity: "Moderate to High",
    confidenceDefault: 95.8,
    sampleImage: "/images/cotton-bacterial-blight.jpg",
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
    ],
    recommendedProductIds: ["prod-1", "prod-2", "prod-9"],
    relatedVideoIds: ["vid-2", "vid-5"]
  },
  {
    id: "corn-common-rust",
    cropKey: "corn",
    crop: "Corn / Maize",
    cropScientific: "Zea mays",
    diseaseName: "Common Rust",
    pathogen: "Puccinia sorghi",
    severity: "Moderate",
    confidenceDefault: 96.1,
    sampleImage: "/images/corn-common-rust.jpg",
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
    ],
    recommendedProductIds: ["prod-3", "prod-7", "prod-10"],
    relatedVideoIds: ["vid-3", "vid-6"]
  },
  {
    id: "corn-northern-leaf-blight",
    cropKey: "corn",
    crop: "Corn / Maize",
    cropScientific: "Zea mays",
    diseaseName: "Northern Corn Leaf Blight",
    pathogen: "Exserohilum turcicum",
    severity: "Moderate to High",
    confidenceDefault: 94.6,
    sampleImage: "/images/corn-common-rust.jpg",
    symptoms: [
      "Long, elliptical, cigar-shaped grayish-green to tan lesions (2.5 to 15 cm long) on leaves",
      "Dark fungal sporulation developing in the center of lesions under humid conditions",
      "Entire leaves turning grayish and drying up as if hit by early frost"
    ],
    causes: [
      "Fungus overwintering in corn debris on the soil surface",
      "Moderate temperatures (18°C - 27°C) accompanied by heavy dew and wet foliage"
    ],
    organicTreatment: [
      "Foliar spray with Bacillus subtilis or Trichoderma viride @ 5g/L",
      "Deep plowing of corn stubble after harvest to bury fungal residue"
    ],
    chemicalTreatment: [
      "Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L",
      "Propiconazole 25% EC @ 1ml/L or Mancozeb 75% WP @ 2.5g/L"
    ],
    prevention: [
      "Rotate crops with soybeans, legumes, or small grains for 1-2 seasons",
      "Select high-yielding resistant corn hybrids (HT resistance genes)"
    ],
    recommendedProductIds: ["prod-1", "prod-3", "prod-7"],
    relatedVideoIds: ["vid-3", "vid-6"]
  },
  {
    id: "apple-scab",
    cropKey: "apple",
    crop: "Apple",
    cropScientific: "Malus domestica",
    diseaseName: "Apple Scab",
    pathogen: "Venturia inaequalis",
    severity: "High",
    confidenceDefault: 98.4,
    sampleImage: "/images/apple-scab.jpg",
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
    ],
    recommendedProductIds: ["prod-1", "prod-3", "prod-8"],
    relatedVideoIds: ["vid-1", "vid-6"]
  },
  {
    id: "chilli-anthracnose",
    cropKey: "chilli",
    crop: "Chilli / Pepper",
    cropScientific: "Capsicum annuum",
    diseaseName: "Anthracnose / Fruit Rot / Dieback",
    pathogen: "Colletotrichum capsici",
    severity: "High",
    confidenceDefault: 96.2,
    sampleImage: "/images/green-chillies.jpg",
    symptoms: [
      "Circular to elliptical sunken necrotic spots on ripe chilli fruits with concentric rings of black acervuli",
      "Dieback of twigs starting from tip downwards with necrotic gray-white twig appearance",
      "Premature shedding of flowers and small tender fruits"
    ],
    causes: [
      "Infected seeds and plant debris in soil",
      "High temperature (28°C - 30°C) with continuous wet rainy weather"
    ],
    organicTreatment: [
      "Seed treatment with Trichoderma viride @ 4g/kg seed + Pseudomonas fluorescens @ 10g/kg",
      "Foliar spray with Copper Oxychloride 50% WP @ 2.5g/L"
    ],
    chemicalTreatment: [
      "Azoxystrobin 23% SC @ 1ml/L or Difenoconazole 25% EC @ 0.5ml/L",
      "Mancozeb 75% WP @ 2.5g/L or Propiconazole 25% EC @ 1ml/L at flowering stage"
    ],
    prevention: [
      "Use disease-free certified hybrid chilli seeds",
      "Avoid overhead irrigation during fruit development",
      "Remove and burn infected fruits and dieback twigs"
    ],
    recommendedProductIds: ["prod-1", "prod-3", "prod-7"],
    relatedVideoIds: ["vid-2", "vid-5"]
  },
  {
    id: "chilli-leaf-curl",
    cropKey: "chilli",
    crop: "Chilli / Pepper",
    cropScientific: "Capsicum annuum",
    diseaseName: "Chilli Leaf Curl Virus",
    pathogen: "Chilli leaf curl virus (ChiLCV / Begomovirus)",
    severity: "High",
    confidenceDefault: 95.1,
    sampleImage: "/images/green-chillies.jpg",
    symptoms: [
      "Upward curling, puckering, and crinkling of leaves with thickened veins",
      "Severe reduction in leaf size, giving a rosette-like bushy appearance",
      "Stunted plant growth and drastic reduction in fruit formation"
    ],
    causes: [
      "Vector transmission by Whiteflies (Bemisia tabaci) and Thrips (Scirtothrips dorsalis)",
      "Hot and dry weather accelerating vector multiplication"
    ],
    organicTreatment: [
      "Install yellow and blue sticky traps (15 traps each per acre)",
      "Spray 10,000 PPM Neem Oil (Azadirachtin) @ 2ml/L + Pongamia oil @ 2ml/L"
    ],
    chemicalTreatment: [
      "Spray Diafenthiuron 50% WP @ 1.2g/L or Spiromesifen 22.9% SC @ 1ml/L",
      "Imidacloprid 17.8% SL @ 0.5ml/L alternating with Acetamiprid 20% SP @ 0.3g/L"
    ],
    prevention: [
      "Grow barrier crops like Maize (2 rows) around chilli plot borders",
      "Rogue out and destroy infected viral plants early",
      "Dip seedling roots in Imidacloprid solution before transplanting"
    ],
    recommendedProductIds: ["prod-4", "prod-6", "prod-9"],
    relatedVideoIds: ["vid-2", "vid-4"]
  },
  {
    id: "healthy-crop-leaf",
    cropKey: "general",
    crop: "General / Multi-Crop",
    cropScientific: "Plantae",
    diseaseName: "Healthy Crop - No Disease Detected",
    pathogen: "None (Healthy Tissue)",
    severity: "Healthy (Optimal)",
    confidenceDefault: 99.1,
    sampleImage: "/images/healthy-crop-leaf.jpg",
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
    ],
    recommendedProductIds: ["prod-5", "prod-7", "prod-10"],
    relatedVideoIds: ["vid-4", "vid-6"]
  }
];

export const mandiPrices = [
  {
    id: "mandi-1",
    commodity: "Tomato (Desi / Hybrid)",
    category: "Vegetables",
    variety: "Hybrid Red",
    state: "Maharashtra",
    district: "Nashik",
    market: "Nashik APMC Mandi",
    minPrice: 1800,
    modalPrice: 2250,
    maxPrice: 2600,
    unit: "₹ / Quintal (100kg)",
    trend: "+12.5%",
    trendDirection: "up",
    arrivals: 450, // Tonnes
    lastUpdated: "Today, 09:30 AM",
    history30Days: [
      { date: "Day 1", price: 1600 },
      { date: "Day 5", price: 1750 },
      { date: "Day 10", price: 1900 },
      { date: "Day 15", price: 1850 },
      { date: "Day 20", price: 2050 },
      { date: "Day 25", price: 2150 },
      { date: "Today", price: 2250 }
    ],
    recommendation: "High Demand – Excellent window to sell fresh harvest."
  },
  {
    id: "mandi-2",
    commodity: "Wheat (Sharbati / Lokwan)",
    category: "Cereals",
    variety: "Sharbati Grade A",
    state: "Madhya Pradesh",
    district: "Sehore",
    market: "Sehore Krishi Mandi",
    minPrice: 2850,
    modalPrice: 3200,
    maxPrice: 3500,
    unit: "₹ / Quintal (100kg)",
    trend: "+4.2%",
    trendDirection: "up",
    arrivals: 820,
    lastUpdated: "Today, 10:15 AM",
    history30Days: [
      { date: "Day 1", price: 2900 },
      { date: "Day 5", price: 2980 },
      { date: "Day 10", price: 3050 },
      { date: "Day 15", price: 3100 },
      { date: "Day 20", price: 3150 },
      { date: "Day 25", price: 3180 },
      { date: "Today", price: 3200 }
    ],
    recommendation: "Steady upwards momentum due to mill procurement."
  },
  {
    id: "mandi-3",
    commodity: "Basmati Paddy (Pusa 1121)",
    category: "Cereals",
    variety: "Pusa 1121 Super",
    state: "Punjab",
    district: "Amritsar",
    market: "Bhagtanwala APMC",
    minPrice: 4200,
    modalPrice: 4650,
    maxPrice: 4900,
    unit: "₹ / Quintal (100kg)",
    trend: "+6.8%",
    trendDirection: "up",
    arrivals: 600,
    lastUpdated: "Today, 11:00 AM",
    history30Days: [
      { date: "Day 1", price: 4100 },
      { date: "Day 5", price: 4250 },
      { date: "Day 10", price: 4350 },
      { date: "Day 15", price: 4400 },
      { date: "Day 20", price: 4500 },
      { date: "Day 25", price: 4600 },
      { date: "Today", price: 4650 }
    ],
    recommendation: "Strong export demand. Good holding capacity."
  },
  {
    id: "mandi-4",
    commodity: "Cotton (Medium / Long Staple)",
    category: "Fibers",
    variety: "BT Cotton RCH",
    state: "Gujarat",
    district: "Rajkot",
    market: "Rajkot APMC Yard",
    minPrice: 6800,
    modalPrice: 7350,
    maxPrice: 7700,
    unit: "₹ / Quintal (100kg)",
    trend: "-1.8%",
    trendDirection: "down",
    arrivals: 1100,
    lastUpdated: "Today, 08:45 AM",
    history30Days: [
      { date: "Day 1", price: 7600 },
      { date: "Day 5", price: 7550 },
      { date: "Day 10", price: 7480 },
      { date: "Day 15", price: 7420 },
      { date: "Day 20", price: 7390 },
      { date: "Day 25", price: 7360 },
      { date: "Today", price: 7350 }
    ],
    recommendation: "Price stabilizing. Consider staged selling."
  },
  {
    id: "mandi-5",
    commodity: "Onion (Red / Garwa)",
    category: "Vegetables",
    variety: "Nashik Red Special",
    state: "Maharashtra",
    district: "Lasalgaon",
    market: "Lasalgaon APMC (Asia's Largest)",
    minPrice: 1900,
    modalPrice: 2450,
    maxPrice: 2800,
    unit: "₹ / Quintal (100kg)",
    trend: "+15.3%",
    trendDirection: "up",
    arrivals: 1450,
    lastUpdated: "Today, 10:45 AM",
    history30Days: [
      { date: "Day 1", price: 1800 },
      { date: "Day 5", price: 1950 },
      { date: "Day 10", price: 2100 },
      { date: "Day 15", price: 2200 },
      { date: "Day 20", price: 2300 },
      { date: "Day 25", price: 2400 },
      { date: "Today", price: 2450 }
    ],
    recommendation: "Bullish trend. Direct market sales highly profitable."
  },
  {
    id: "mandi-6",
    commodity: "Potato (Jyoti / Pukhraj)",
    category: "Vegetables",
    variety: "Kufri Jyoti Fresh",
    state: "Uttar Pradesh",
    district: "Agra",
    market: "Agra Mandi Samiti",
    minPrice: 1100,
    modalPrice: 1380,
    maxPrice: 1550,
    unit: "₹ / Quintal (100kg)",
    trend: "+2.1%",
    trendDirection: "up",
    arrivals: 2100,
    lastUpdated: "Today, 09:15 AM",
    history30Days: [
      { date: "Day 1", price: 1250 },
      { date: "Day 5", price: 1280 },
      { date: "Day 10", price: 1310 },
      { date: "Day 15", price: 1330 },
      { date: "Day 20", price: 1350 },
      { date: "Day 25", price: 1370 },
      { date: "Today", price: 1380 }
    ],
    recommendation: "Stable arrivals. Store in cold storage if expecting summer surge."
  },
  {
    id: "mandi-7",
    commodity: "Soybean (Yellow)",
    category: "Oilseeds",
    variety: "JS-335 / JS-9560",
    state: "Madhya Pradesh",
    district: "Indore",
    market: "Indore APMC Mandi",
    minPrice: 4300,
    modalPrice: 4720,
    maxPrice: 4950,
    unit: "₹ / Quintal (100kg)",
    trend: "+3.5%",
    trendDirection: "up",
    arrivals: 780,
    lastUpdated: "Today, 11:30 AM",
    history30Days: [
      { date: "Day 1", price: 4450 },
      { date: "Day 5", price: 4500 },
      { date: "Day 10", price: 4580 },
      { date: "Day 15", price: 4620 },
      { date: "Day 20", price: 4680 },
      { date: "Day 25", price: 4700 },
      { date: "Today", price: 4720 }
    ],
    recommendation: "Oil mill inquiries active. Favorable rates."
  },
  {
    id: "mandi-8",
    commodity: "Mustard Seed (Sarson)",
    category: "Oilseeds",
    variety: "Pusa Bold Black",
    state: "Rajasthan",
    district: "Bharatpur",
    market: "Bharatpur Krishi Mandi",
    minPrice: 5100,
    modalPrice: 5580,
    maxPrice: 5850,
    unit: "₹ / Quintal (100kg)",
    trend: "+5.1%",
    trendDirection: "up",
    arrivals: 950,
    lastUpdated: "Today, 10:00 AM",
    history30Days: [
      { date: "Day 1", price: 5200 },
      { date: "Day 5", price: 5280 },
      { date: "Day 10", price: 5350 },
      { date: "Day 15", price: 5420 },
      { date: "Day 20", price: 5500 },
      { date: "Day 25", price: 5550 },
      { date: "Today", price: 5580 }
    ],
    recommendation: "Strong procurement over MSP levels."
  },
  {
    id: "mandi-9",
    commodity: "Green Chilli (G4 / Teja)",
    category: "Spices",
    variety: "Teja Spicy Special",
    state: "Karnataka",
    district: "Kolar",
    market: "Kolar APMC Market",
    minPrice: 3200,
    modalPrice: 3900,
    maxPrice: 4400,
    unit: "₹ / Quintal (100kg)",
    trend: "+8.9%",
    trendDirection: "up",
    arrivals: 320,
    lastUpdated: "Today, 08:30 AM",
    history30Days: [
      { date: "Day 1", price: 3100 },
      { date: "Day 5", price: 3250 },
      { date: "Day 10", price: 3400 },
      { date: "Day 15", price: 3550 },
      { date: "Day 20", price: 3700 },
      { date: "Day 25", price: 3820 },
      { date: "Today", price: 3900 }
    ],
    recommendation: "Festival and urban retail demand peaked."
  },
  {
    id: "mandi-10",
    commodity: "Turmeric (Raw / Finger)",
    category: "Spices",
    variety: "Salem / Nizamabad",
    state: "Telangana",
    district: "Nizamabad",
    market: "Nizamabad Agricultural Market",
    minPrice: 12500,
    modalPrice: 14800,
    maxPrice: 16200,
    unit: "₹ / Quintal (100kg)",
    trend: "+18.4%",
    trendDirection: "up",
    arrivals: 410,
    lastUpdated: "Today, 11:45 AM",
    history30Days: [
      { date: "Day 1", price: 11800 },
      { date: "Day 5", price: 12400 },
      { date: "Day 10", price: 13100 },
      { date: "Day 15", price: 13800 },
      { date: "Day 20", price: 14200 },
      { date: "Day 25", price: 14500 },
      { date: "Today", price: 14800 }
    ],
    recommendation: "Record high prices. High buyer competition."
  }
];

export const cropListings = [
  {
    id: "crop-list-1",
    farmerId: "farmer-101",
    farmerName: "Rameshwar Patel",
    farmerPhone: "+91 98234 56789",
    cropName: "Organic Sharbati Wheat",
    category: "Cereals",
    variety: "MP Sharbati 306 (Golden Grain)",
    quantity: 120,
    unit: "Quintals",
    pricePerUnit: 3400,
    totalValue: 408000,
    isNegotiable: true,
    isOrganic: true,
    qualityGrade: "Grade A Export Quality",
    harvestDate: "2026-03-10",
    location: "Sehore, Madhya Pradesh",
    pincode: "466001",
    images: [
      "/images/sharbati-wheat.jpg"
    ],
    description: "100% naturally grown Sharbati Wheat using Jeevamrutha and organic vermicompost. High protein, golden luster grains, machine-cleaned and packed in 50kg gunny bags ready for direct dispatch.",
    status: "Available",
    postedDate: "2 days ago",
    inquiriesCount: 8
  },
  {
    id: "crop-list-2",
    farmerId: "farmer-102",
    farmerName: "Gurpreet Singh Sandhu",
    farmerPhone: "+91 94172 34567",
    cropName: "Pusa Basmati 1121 Paddy",
    category: "Cereals",
    variety: "Pusa 1121 Extra Long Grain",
    quantity: 250,
    unit: "Quintals",
    pricePerUnit: 4700,
    totalValue: 1175000,
    isNegotiable: false,
    isOrganic: false,
    qualityGrade: "Super Fine Premium",
    harvestDate: "2026-02-28",
    location: "Amritsar, Punjab",
    pincode: "143001",
    images: [
      "/images/basmati-paddy.jpg"
    ],
    description: "Premium aromatic Pusa 1121 harvest. Moisture content strictly maintained under 12%. Direct from farm gate. Looking for bulk millers or exporters.",
    status: "Available",
    postedDate: "Yesterday",
    inquiriesCount: 14
  },
  {
    id: "crop-list-3",
    farmerId: "farmer-103",
    farmerName: "Santosh Rao Kulkarni",
    farmerPhone: "+91 99755 88210",
    cropName: "Fresh Red Hybrid Tomatoes",
    category: "Vegetables",
    variety: "Abhinav Seminis Hybrid",
    quantity: 80,
    unit: "Quintals",
    pricePerUnit: 2350,
    totalValue: 188000,
    isNegotiable: true,
    isOrganic: true,
    qualityGrade: "Grade A Table Fresh",
    harvestDate: "2026-08-16",
    location: "Nashik, Maharashtra",
    pincode: "422003",
    images: [
      "/images/fresh-tomato-harvest.jpg"
    ],
    description: "Firm, thick-skinned red hybrid tomatoes freshly handpicked from drip-irrigated polyhouse. Suitable for long-distance transport and retail supermarket supply.",
    status: "Available",
    postedDate: "Today",
    inquiriesCount: 19
  },
  {
    id: "crop-list-4",
    farmerId: "farmer-104",
    farmerName: "Bhairon Singh Shekhawat",
    farmerPhone: "+91 97841 22901",
    cropName: "Black Mustard Seed (Sarson)",
    category: "Oilseeds",
    variety: "Pusa Bold High-Oil Variety",
    quantity: 150,
    unit: "Quintals",
    pricePerUnit: 5650,
    totalValue: 847500,
    isNegotiable: true,
    isOrganic: false,
    qualityGrade: "Oil Content > 42%",
    harvestDate: "2026-04-05",
    location: "Bharatpur, Rajasthan",
    pincode: "321001",
    images: [
      "/images/black-mustard-seeds.jpg"
    ],
    description: "Top quality black mustard seed tested for 42.5% oil yield. Free from dust, stones, or moisture damage. Ready in sealed bags.",
    status: "Available",
    postedDate: "3 days ago",
    inquiriesCount: 6
  },
  {
    id: "crop-list-5",
    farmerId: "farmer-105",
    farmerName: "Manjunath Gowda",
    farmerPhone: "+91 98450 11982",
    cropName: "G4 Spicy Green Chillies",
    category: "Spices",
    variety: "G4 Bright Green Hot",
    quantity: 45,
    unit: "Quintals",
    pricePerUnit: 4100,
    totalValue: 184500,
    isNegotiable: true,
    isOrganic: true,
    qualityGrade: "Grade A Export Grade",
    harvestDate: "2026-08-17",
    location: "Kolar, Karnataka",
    pincode: "563101",
    images: [
      "/images/green-chillies.jpg"
    ],
    description: "Uniform 8-10 cm spicy green chillies harvested in crates. High pungency, zero chemical pesticide residue. Perfect for spice extractors and vegetable mandis.",
    status: "Available",
    postedDate: "Today",
    inquiriesCount: 11
  }
];

export const products = [
  {
    id: "prod-1",
    name: "Kavach Pro - Broad Spectrum Fungicide",
    category: "Crop Protection",
    subcategory: "Fungicides",
    brand: "Syngenta / AgriChem",
    activeIngredient: "Chlorothalonil 75% WP",
    price: 680,
    originalPrice: 850,
    discount: "20% OFF",
    rating: 4.8,
    reviewsCount: 342,
    image: "/images/kavach-pro.jpg",
    description: "Multi-site protective fungicide effective against Early Blight, Late Blight, Anthracnose, Leaf Spots, and Downy Mildew in Tomato, Potato, and Vegetables.",
    dosage: "2.0 - 2.5 grams per liter of water (400g per 200L water per acre)",
    packSize: "500 Grams Pack",
    targetDiseases: ["Early Blight", "Late Blight", "Apple Scab", "Rice Blast", "Angular Leaf Spot"],
    inStock: true
  },
  {
    id: "prod-2",
    name: "Ridomil Gold MZ - Systemic Oomycete Specialist",
    category: "Crop Protection",
    subcategory: "Fungicides",
    brand: "Syngenta Crop Protection",
    activeIngredient: "Metalaxyl-M 4% + Mancozeb 64% WP",
    price: 940,
    originalPrice: 1150,
    discount: "18% OFF",
    rating: 4.9,
    reviewsCount: 512,
    image: "/images/ridomil-gold.jpg",
    description: "Gold standard systemic and contact fungicide for controlling severe Late Blight in Potato & Tomato, and Downy Mildew in Grapes and Cucurbits.",
    dosage: "2.5 grams per liter of water (500g per 200L water per acre)",
    packSize: "1 Kg Pack",
    targetDiseases: ["Late Blight", "Potato Late Blight", "Downy Mildew"],
    inStock: true
  },
  {
    id: "prod-3",
    name: "Amistar Top - Dual Action Strobilurin Fungicide",
    category: "Crop Protection",
    subcategory: "Fungicides",
    brand: "Syngenta",
    activeIngredient: "Azoxystrobin 18.2% + Difenoconazole 11.4% SC",
    price: 1420,
    originalPrice: 1650,
    discount: "14% OFF",
    rating: 4.9,
    reviewsCount: 280,
    image: "/images/amistar-top.jpg",
    description: "Premium broad-spectrum systemic fungicide offering preventative, curative, and translaminar power against Rusts, Powdery Mildew, and Leaf Blights.",
    dosage: "1 ml per liter of water (200 ml per 200L water per acre)",
    packSize: "200 ml Bottle",
    targetDiseases: ["Early Blight", "Yellow / Stripe Rust", "Common Rust", "Apple Scab", "Rice Blast"],
    inStock: true
  },
  {
    id: "prod-4",
    name: "Confidor Super - Systemic Sucking Pest Controller",
    category: "Pest Management",
    subcategory: "Insecticides",
    brand: "Bayer CropScience",
    activeIngredient: "Imidacloprid 17.8% SL",
    price: 490,
    originalPrice: 590,
    discount: "17% OFF",
    rating: 4.7,
    reviewsCount: 620,
    image: "/images/confidor-super.png",
    description: "Highly effective systemic insecticide targeting Whiteflies, Aphids, Jassids, and Thrips to prevent viral transmission like Yellow Leaf Curl Virus.",
    dosage: "0.5 ml to 0.75 ml per liter of water (100-150 ml per acre)",
    packSize: "250 ml Bottle",
    targetDiseases: ["Yellow Leaf Curl Virus", "Bacterial Blight", "Thrips & Whiteflies"],
    inStock: true
  },
  {
    id: "prod-5",
    name: "Beam Blast Shield - Tricyclazole 75% WP",
    category: "Crop Protection",
    subcategory: "Fungicides",
    brand: "Corteva Agriscience",
    activeIngredient: "Tricyclazole 75% WP",
    price: 760,
    originalPrice: 890,
    discount: "15% OFF",
    rating: 4.8,
    reviewsCount: 390,
    image: "/images/beam-shield.png",
    description: "Specialized systemic blast fungicide for paddy. Rapidly absorbed by foliage to stop mycelial growth and neck blast sporulation.",
    dosage: "0.6 grams per liter of water (120g per acre)",
    packSize: "250 Grams Pack",
    targetDiseases: ["Rice Blast", "Rice Leaf Blast"],
    inStock: true
  },
  {
    id: "prod-6",
    name: "Kisan Guard Yellow Sticky Traps (Pack of 25)",
    category: "Organic & Bio-Control",
    subcategory: "Pest Traps",
    brand: "BeejToBaazar BioFarm",
    activeIngredient: "UV Resistant Polypropylene with Natural Sticky Glue",
    price: 320,
    originalPrice: 450,
    discount: "29% OFF",
    rating: 4.6,
    reviewsCount: 410,
    image: "https://m.media-amazon.com/images/I/51iqQrIBiGL.jpg",
    description: "Eco-friendly non-toxic insect attraction traps specifically designed to mass-trap Whiteflies, Aphids, Leaf Miners, and Thrips.",
    dosage: "Hang 15-20 traps per acre at 15cm above crop canopy",
    packSize: "Pack of 25 Large Sheets (with hanging wires)",
    targetDiseases: ["Yellow Leaf Curl Virus", "Whiteflies Vector"],
    inStock: true
  },
  {
    id: "prod-7",
    name: "Bio-Tricho 2X - Organic Bio-Fungicide",
    category: "Organic & Bio-Control",
    subcategory: "Bio-Fungicides",
    brand: "Kisan BioTech",
    activeIngredient: "Trichoderma viride 1.5% WP (2 x 10^8 CFU/g)",
    price: 240,
    originalPrice: 320,
    discount: "25% OFF",
    rating: 4.8,
    reviewsCount: 560,
    image: "https://biopro.dalathasfarm.com/storage/biopro/product/tricho-fg.png",
    description: "100% certified organic biocontrol agent that parasitize harmful fungal pathogens in soil and phyllosphere, promoting root vigor and systemic plant resistance.",
    dosage: "5g to 10g per liter water for foliar spray or 2kg mixed with 100kg FYM per acre",
    packSize: "1 Kg Pack",
    targetDiseases: ["Early Blight", "Rice Blast", "Root Rot", "Common Rust"],
    inStock: true
  },
  {
    id: "prod-8",
    name: "Blitox 50 - Copper Oxychloride 50% WP",
    category: "Crop Protection",
    subcategory: "Fungicides & Bactericides",
    brand: "Tata Rallis",
    activeIngredient: "Copper Oxychloride 50% WP",
    price: 520,
    originalPrice: 620,
    discount: "16% OFF",
    rating: 4.7,
    reviewsCount: 310,
    image: "https://5.imimg.com/data5/ANDROID/Default/2023/7/324495174/OE/KA/QC/60190709/product-jpeg-500x500.jpg",
    description: "Trusted protective copper fungicide and bactericide for fighting Late Blight, Apple Scab, Bacterial Blight, and Citrus Canker.",
    dosage: "2.5 - 3.0 grams per liter of water (500-600g per 200L water per acre)",
    packSize: "500 Grams Pack",
    targetDiseases: ["Late Blight", "Apple Scab", "Bacterial Blight", "Early Blight"],
    inStock: true
  },
  {
    id: "prod-9",
    name: "Neem Power 10000 PPM - Pure Cold-Pressed Biopesticide",
    category: "Organic & Bio-Control",
    subcategory: "Organic Pesticides",
    brand: "BeejToBaazar Organics",
    activeIngredient: "Azadirachtin 1% (10,000 PPM)",
    price: 450,
    originalPrice: 600,
    discount: "25% OFF",
    rating: 4.9,
    reviewsCount: 780,
    image: "https://5.imimg.com/data5/SELLER/Default/2025/12/564687382/BD/SL/AY/11864813/neem-oil-biopesticide-10000-ppm-1000x1000.jpg",
    description: "High potency organic botanical insecticide and anti-feedant. Repels 200+ pest species while being harmless to honeybees and earthworms.",
    dosage: "2 ml per liter of water (400 ml per acre)",
    packSize: "500 ml Bottle",
    targetDiseases: ["Yellow Leaf Curl Virus", "Bacterial Blight", "Early Blight"],
    inStock: true
  },
  {
    id: "prod-10",
    name: "AgroNutri Micro-Max (Cheated Micronutrient Blend)",
    category: "Fertilizers & Nutrients",
    subcategory: "Micronutrients",
    brand: "Mahadhan / Kisan Plus",
    activeIngredient: "Chelated Zn, Fe, Mn, Cu, Boron & Molybdenum",
    price: 380,
    originalPrice: 480,
    discount: "21% OFF",
    rating: 4.8,
    reviewsCount: 440,
    image: "https://decose.in/wp-content/uploads/2025/05/Micronutrient-Fertilizer-300x300.png",
    description: "Complete water-soluble foliar nutritional tonic to correct multi-micronutrient deficiencies, boost chlorophyll production, and maximize crop flowering.",
    dosage: "1.5 to 2.0 grams per liter of water (300-400g per acre)",
    packSize: "500 Grams Pack",
    targetDiseases: ["Healthy Crop - Sustaining Vigor", "Yellow / Stripe Rust", "Common Rust"],
    inStock: true
  }
];

export const weatherData = {
  current: {
    location: "Nashik, Maharashtra",
    district: "Nashik",
    state: "Maharashtra",
    coordinates: { lat: 19.9975, lon: 73.7898 },
    temperature: 28,
    feelsLike: 30,
    condition: "Partly Cloudy",
    icon: "CloudSun",
    humidity: 65,
    windSpeed: 14,
    windDirection: "WSW",
    precipitationChance: 20,
    uvIndex: "6 (Moderate)",
    soilMoisture: "Good (72%)",
    dewPoint: "21°C",
    lastUpdated: "Just now"
  },
  farmingAdvisory: [
    {
      title: "Optimal Spraying Window",
      status: "Favorable",
      type: "success",
      description: "Low wind speed (14 km/h) and no heavy rain expected for next 36 hours. Ideal time for foliar fertilizer and fungicide application."
    },
    {
      title: "Humidity & Fungal Watch",
      status: "Moderate Alert",
      type: "warning",
      description: "Morning relative humidity crossing 75%. Inspect tomato and potato foliage for Early Blight spots and ensure adequate drainage."
    },
    {
      title: "Irrigation Schedule",
      status: "Normal",
      type: "info",
      description: "Soil moisture is currently at 72%. Light irrigation recommended for shallow-rooted vegetables in evening hours."
    }
  ],
  forecast7Days: [
    { day: "Today", tempMax: 30, tempMin: 21, condition: "Partly Cloudy", rainChance: 20, advisory: "Good for spraying and harvesting" },
    { day: "Tomorrow", tempMax: 31, tempMin: 22, condition: "Sunny & Warm", rainChance: 10, advisory: "Ideal for field plowing and weeding" },
    { day: "Thursday", tempMax: 29, tempMin: 20, condition: "Scattered Clouds", rainChance: 30, advisory: "Foliar nutrient spray recommended" },
    { day: "Friday", tempMax: 27, tempMin: 19, condition: "Light Rain Showers", rainChance: 65, advisory: "Postpone pesticide spraying; check field drains" },
    { day: "Saturday", tempMax: 28, tempMin: 20, condition: "Overcast with Breeze", rainChance: 40, advisory: "Monitor crop for downy mildew" },
    { day: "Sunday", tempMax: 30, tempMin: 21, condition: "Clear Sky", rainChance: 15, advisory: "Optimal for direct Mandi dispatch" },
    { day: "Monday", tempMax: 32, tempMin: 22, condition: "Sunny", rainChance: 5, advisory: "Schedule regular drip irrigation" }
  ]
};

export const knowledgeArticles = [
  {
    id: "know-1",
    title: "Complete Tomato Cultivation & Blight Management Guide",
    category: "Crop Cultivation",
    readTime: "6 min read",
    author: "Dr. Arvind Sharma (Senior Agronomist)",
    image: "/images/fresh-tomato-harvest.jpg",
    summary: "A practical step-by-step master guide on nursery raising, drip fertigation schedules, staking methods, and combating Early & Late Blight for maximum tomato yield.",
    sections: [
      {
        heading: "1. Soil Preparation & Nursery Management",
        content: "Tomatoes thrive best in well-drained sandy loam to clay loam soils with pH 6.0 to 7.0. Raise seedlings in 98-cell pro-trays with sterilized coco-peat and vermicompost (3:1). Treat seeds with Trichoderma viride @ 5g/kg seed to prevent seedling damping-off."
      },
      {
        heading: "2. Spacing & Trellising",
        content: "Transplant 25-day-old vigorous seedlings at 60cm plant-to-plant and 90cm row-to-row on raised beds with 25-micron silver-black plastic mulch. Support indeterminate hybrids using GI wires and nylon threads for high airflow and ease of spraying."
      },
      {
        heading: "3. Integrated Blight Prevention",
        content: "Avoid overhead sprinklers. Spray preventive Copper Oxychloride (2.5g/L) before flowering. At first sign of target spots, switch to Mancozeb (2g/L) or Azoxystrobin (1ml/L)."
      }
    ]
  },
  {
    id: "know-2",
    title: "Government Schemes 2026: PM-KISAN, PMFBY & Solar Subsidies",
    category: "Government Schemes",
    readTime: "8 min read",
    author: "Kisan Welfare Advisory Cell",
    image: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80",
    summary: "Everything you need to know to apply for central and state agricultural subsidies, crop insurance claim procedures, and PM-KUSUM solar pump grants.",
    sections: [
      {
        heading: "1. Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        content: "Provides ₹6,000 per year direct income support in 3 equal installments of ₹2,000 to all landholding farmer families. Ensure e-KYC is completed via Aadhaar OTP or biometric authentication at your nearest CSC center."
      },
      {
        heading: "2. Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        content: "Comprehensive risk insurance for non-preventable natural risks (drought, flood, hailstorm, pest attacks). Farmers pay only 2% premium for Kharif, 1.5% for Rabi, and 5% for annual commercial/horticultural crops."
      },
      {
        heading: "3. PM-KUSUM Solar Agriculture Pumps",
        content: "Get up to 60% government subsidy (30% Central + 30% State) to install standalone solar agricultural pumps (3HP to 10HP), reducing reliance on diesel generators and irregular grid power."
      }
    ]
  },
  {
    id: "know-3",
    title: "Organic Bio-Fertilizers & Jeevamrutha Preparation at Home",
    category: "Organic Farming",
    readTime: "5 min read",
    author: "Subhash Chandra (Organic Farming Master)",
    image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80",
    summary: "How to prepare 200 Liters of powerful liquid Jeevamrutha using indigenous cow dung, cow urine, jaggery, and pulse flour to restore natural soil biology.",
    sections: [
      {
        heading: "Ingredients Required for 1 Acre Dosage",
        content: "10 kg fresh Desi cow dung, 10 Liters cow urine (Gomutra), 2 kg organic jaggery, 2 kg gram flour (Besan), 1 handful undisturbed virgin soil from farm boundaries, and 200 Liters clean water in a plastic drum."
      },
      {
        heading: "Preparation & Fermentation Process",
        content: "Mix all ingredients thoroughly in the drum. Cover with a breathable jute bag and place under dense shade. Stir clockwise with a wooden stick twice daily for 4-7 days. The liquid turns into a rich micro-organism inoculum ready for soil drenching."
      }
    ]
  },
  {
    id: "know-4",
    title: "Scientific Drip Irrigation & Water Management for Higher Yields",
    category: "Irrigation & Tech",
    readTime: "6 min read",
    author: "Engineers Agri-Tech Forum",
    image: "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80",
    summary: "Save 50% water while boosting fertilizer efficiency by 40% with automated inline pressure-compensating drip emitters and venturi injectors.",
    sections: [
      {
        heading: "Why Switch to Inline Drip Systems?",
        content: "Directly supplies water and water-soluble fertilizers (19:19:19, 0:52:34) to the active root zone, keeping foliage dry and virtually eliminating fungal spore germination."
      }
    ]
  }
];

export const videoTutorials = [
  // 1. PESTICIDES CATEGORY
  {
    id: "vid-pest-1",
    videoId: "B9syuEgahyQ",
    title: "Safe Pesticide Use & Application Practices for Farmers",
    category: "Pesticides",
    duration: "05:42",
    views: "185K views",
    channel: "Bayer Crop Science India",
    speaker: "Agri Safety Specialist",
    language: "Hindi & English Subtitles",
    thumbnail: "https://img.youtube.com/vi/B9syuEgahyQ/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=B9syuEgahyQ",
    embedUrl: "https://www.youtube-nocookie.com/embed/B9syuEgahyQ",
    summary: "Comprehensive guide on personal protective equipment (PPE), drift reduction, tank preparation, and safe field spraying guidelines.",
    relatedProductIds: ["prod-1", "prod-4", "prod-8"]
  },
  {
    id: "vid-pest-2",
    videoId: "5Q7MYeSiWF4",
    title: "Pesticide Spray Techniques & Safe Handling Masterclass",
    category: "Pesticides",
    duration: "14:20",
    views: "94K views",
    channel: "HAMETI DARPAN (State Agri Dept)",
    speaker: "KVK Training Specialist",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/5Q7MYeSiWF4/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=5Q7MYeSiWF4",
    embedUrl: "https://www.youtube-nocookie.com/embed/5Q7MYeSiWF4",
    summary: "Documentary on technical sprayer preparation, weather factors during spraying, and avoiding chemical inhalation hazards.",
    relatedProductIds: ["prod-1", "prod-2", "prod-4"]
  },
  {
    id: "vid-pest-3",
    videoId: "DPxErBxJrY8",
    title: "Chemical Pesticide Application & Field Dosage Guidelines",
    category: "Pesticides",
    duration: "08:15",
    views: "112K views",
    channel: "Doctor Agriculture",
    speaker: "Dr. Agri Extension Officer",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/DPxErBxJrY8/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=DPxErBxJrY8",
    embedUrl: "https://www.youtube-nocookie.com/embed/DPxErBxJrY8",
    summary: "How to calculate accurate dosage per acre, understand ML/Gram per liter ratios, and avoid chemical overdosing.",
    relatedProductIds: ["prod-2", "prod-3", "prod-5"]
  },
  {
    id: "vid-pest-4",
    videoId: "6Pf2nGd_FqM",
    title: "Responsible & Safe Use of Pesticides on Farm (ಸುರಕ್ಷಿತ ಕೀಟನಾಶಕ ಬಳಕೆ)",
    category: "Pesticides",
    duration: "11:50",
    views: "76K views",
    channel: "Doordarshan Chandana - Krishi",
    speaker: "University of Agricultural Sciences (UAS)",
    language: "Kannada",
    thumbnail: "https://img.youtube.com/vi/6Pf2nGd_FqM/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=6Pf2nGd_FqM",
    embedUrl: "https://www.youtube-nocookie.com/embed/6Pf2nGd_FqM",
    summary: "Kannada agricultural masterclass on safe pesticide storage, protective masking, and sprayer maintenance.",
    relatedProductIds: ["prod-4", "prod-8"]
  },
  {
    id: "vid-pest-5",
    videoId: "KA32DKyuVYA",
    title: "Correct Crop Spraying Method & Nozzle Positioning",
    category: "Pesticides",
    duration: "06:30",
    views: "220K views",
    channel: "BharatAgri Hindi",
    speaker: "Senior Agronomist",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/KA32DKyuVYA/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=KA32DKyuVYA",
    embedUrl: "https://www.youtube-nocookie.com/embed/KA32DKyuVYA",
    summary: "Understand walking speed, nozzle height above crop canopy, and ensuring uniform under-leaf droplet coverage.",
    relatedProductIds: ["prod-1", "prod-3"]
  },
  {
    id: "vid-pest-6",
    videoId: "hmpTDfqRi_M",
    title: "Correct Tank Mixing Order for Pesticides & Fertilizers",
    category: "Pesticides",
    duration: "07:45",
    views: "140K views",
    channel: "AgroStar India",
    speaker: "Crop Protection Expert",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/hmpTDfqRi_M/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=hmpTDfqRi_M",
    embedUrl: "https://www.youtube-nocookie.com/embed/hmpTDfqRi_M",
    summary: "Avoid precipitation and chemical curdling in the spray tank by following the scientific W-A-L-E-S mixing sequence.",
    relatedProductIds: ["prod-2", "prod-4", "prod-10"]
  },

  // 2. ORGANIC CATEGORY
  {
    id: "vid-org-1",
    videoId: "q2ulkd2_snc",
    title: "Organic Pesticide & Jeevamrutha Preparation at Home (ಜೀವಾಮೃತ ತಯಾರಿಕೆ)",
    category: "Organic",
    duration: "09:30",
    views: "310K views",
    channel: "Krishi Vigyan Karnataka",
    speaker: "Natural Farming Specialist",
    language: "Kannada",
    thumbnail: "https://img.youtube.com/vi/q2ulkd2_snc/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=q2ulkd2_snc",
    embedUrl: "https://www.youtube-nocookie.com/embed/q2ulkd2_snc",
    summary: "Complete step-by-step tutorial on preparing rich liquid Jeevamrutha microbial culture using indigenous cow dung, urine, and pulse flour.",
    relatedProductIds: ["prod-7", "prod-9"]
  },
  {
    id: "vid-org-2",
    videoId: "KwoK8zLYv24",
    title: "Neemastra Organic Pesticide & Insecticide Preparation",
    category: "Organic",
    duration: "08:12",
    views: "245K views",
    channel: "Discover Agriculture",
    speaker: "Subhash Palekar Natural Farming Guide",
    language: "Hindi & English Subtitles",
    thumbnail: "https://img.youtube.com/vi/KwoK8zLYv24/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=KwoK8zLYv24",
    embedUrl: "https://www.youtube-nocookie.com/embed/KwoK8zLYv24",
    summary: "How to brew natural Neemastra bio-pesticide to control mealybugs, sucking thrips, and caterpillars at near-zero cost.",
    relatedProductIds: ["prod-6", "prod-9"]
  },
  {
    id: "vid-org-3",
    videoId: "oy1iULmy8pw",
    title: "Dashparni Ark: 10-Leaf Botanical Insect Repellent",
    category: "Organic",
    duration: "10:45",
    views: "190K views",
    channel: "Sudipta Satpati Natural Farming",
    speaker: "Bio-Agri Master",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/oy1iULmy8pw/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=oy1iULmy8pw",
    embedUrl: "https://www.youtube-nocookie.com/embed/oy1iULmy8pw",
    summary: "Formula and 30-day fermentation guide for Dashparni Ark botanical brew to repel hard-to-kill insect pests organically.",
    relatedProductIds: ["prod-7", "prod-9"]
  },
  {
    id: "vid-org-4",
    videoId: "XZlCLHzlkRU",
    title: "Powerful Homemade Organic Pesticide & Bio-Repellent",
    category: "Organic",
    duration: "07:20",
    views: "430K views",
    channel: "Creative Kisan",
    speaker: "Organic Farming Innovator",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/XZlCLHzlkRU/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=XZlCLHzlkRU",
    embedUrl: "https://www.youtube-nocookie.com/embed/XZlCLHzlkRU",
    summary: "Learn how to make potent garlic-chilli-neem bio-spray that outperforms costly chemical sprays without harming pollinators.",
    relatedProductIds: ["prod-6", "prod-9"]
  },
  {
    id: "vid-org-5",
    videoId: "NpZxPlPVjFY",
    title: "Soil & Bio-Fertilizer Management in Organic Farming",
    category: "Organic",
    duration: "13:40",
    views: "88K views",
    channel: "TNAU TV (Tamil Nadu Agricultural University)",
    speaker: "Dr. Soil Science Professor",
    language: "English & Tamil Subtitles",
    thumbnail: "https://img.youtube.com/vi/NpZxPlPVjFY/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=NpZxPlPVjFY",
    embedUrl: "https://www.youtube-nocookie.com/embed/NpZxPlPVjFY",
    summary: "Scientific approaches to enrich soil organic carbon, Azospirillum bio-inoculants, and vermicompost tea application.",
    relatedProductIds: ["prod-7", "prod-10"]
  },
  {
    id: "vid-org-6",
    videoId: "q8WD8zGvii8",
    title: "Cold-Pressed Pure Neem Oil Spray Preparation & Emulsification",
    category: "Organic",
    duration: "06:10",
    views: "160K views",
    channel: "Voice of Plant Organics",
    speaker: "Plant Care Specialist",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/q8WD8zGvii8/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=q8WD8zGvii8",
    embedUrl: "https://www.youtube-nocookie.com/embed/q8WD8zGvii8",
    summary: "How to properly emulsify 10,000 PPM Neem Oil with organic soap solution so it mixes seamlessly in water spray tanks.",
    relatedProductIds: ["prod-9"]
  },

  // 3. DISEASE CATEGORY
  {
    id: "vid-dis-1",
    videoId: "MnVD81U5dPQ",
    title: "Tomato Early Blight vs Late Blight: Identification & Cure",
    category: "Disease",
    duration: "11:15",
    views: "275K views",
    channel: "Technical Agriculture",
    speaker: "Plant Pathologist",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/MnVD81U5dPQ/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=MnVD81U5dPQ",
    embedUrl: "https://www.youtube-nocookie.com/embed/MnVD81U5dPQ",
    summary: "Visual diagnosis masterclass comparing Alternaria target spots with Phytophthora water-soaked leaf rot and exact curative fungicide schedules.",
    relatedProductIds: ["prod-1", "prod-2", "prod-8"]
  },
  {
    id: "vid-dis-2",
    videoId: "mHrcs1c_ToA",
    title: "Late Blight Disease Management in Tomato & Potato Crops",
    category: "Disease",
    duration: "09:50",
    views: "135K views",
    channel: "BigHaat Agri TV",
    speaker: "Senior Agronomy Specialist",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/mHrcs1c_ToA/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=mHrcs1c_ToA",
    embedUrl: "https://www.youtube-nocookie.com/embed/mHrcs1c_ToA",
    summary: "Preventive and curative spray protocols using systemic Metalaxyl and Cymoxanil fungicides during high humidity weather.",
    relatedProductIds: ["prod-2", "prod-3"]
  },
  {
    id: "vid-dis-3",
    videoId: "du-IUToDtuU",
    title: "Preventive Early Blight Identification & Spray Timing",
    category: "Disease",
    duration: "08:35",
    views: "82K views",
    channel: "Warren County Agriculture",
    speaker: "University Extension Pathologist",
    language: "English & Subtitles",
    thumbnail: "https://img.youtube.com/vi/du-IUToDtuU/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=du-IUToDtuU",
    embedUrl: "https://www.youtube-nocookie.com/embed/du-IUToDtuU",
    summary: "Field scouting guidelines for lower foliage spotting, copper fungicides, and cultural practices to halt fungal spore spread.",
    relatedProductIds: ["prod-1", "prod-8"]
  },
  {
    id: "vid-dis-4",
    videoId: "nLxnnE-aroM",
    title: "Rice & Cereal Crop Disease Identification & Control (हैलो किसान)",
    category: "Disease",
    duration: "22:10",
    views: "190K views",
    channel: "DD Kisan",
    speaker: "ICAR Crop Scientist",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/nLxnnE-aroM/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=nLxnnE-aroM",
    embedUrl: "https://www.youtube-nocookie.com/embed/nLxnnE-aroM",
    summary: "Expert advice on preventing Rice Blast, Stem Borer, and Wheat Rust with seasonal fungicide and pest scouting.",
    relatedProductIds: ["prod-3", "prod-5"]
  },
  {
    id: "vid-dis-5",
    videoId: "5Qy77Mg7YmI",
    title: "Paddy Pest & Disease Management via Organic Methods",
    category: "Disease",
    duration: "12:45",
    views: "105K views",
    channel: "TNAU TV",
    speaker: "Dr. Entomology Professor",
    language: "English & Tamil Subtitles",
    thumbnail: "https://img.youtube.com/vi/5Qy77Mg7YmI/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=5Qy77Mg7YmI",
    embedUrl: "https://www.youtube-nocookie.com/embed/5Qy77Mg7YmI",
    summary: "Learn how to use bio-control Trichoderma and Pseudomonas cultures to protect paddy nurseries against soil-borne damping off.",
    relatedProductIds: ["prod-7", "prod-8"]
  },
  {
    id: "vid-dis-6",
    videoId: "CoyvTBWCpt8",
    title: "Integrated Pest & Viral Disease Management (सच के साथ)",
    category: "Disease",
    duration: "15:20",
    views: "165K views",
    channel: "DD Kisan",
    speaker: "Kisan Welfare Scientist",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/CoyvTBWCpt8/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=CoyvTBWCpt8",
    embedUrl: "https://www.youtube-nocookie.com/embed/CoyvTBWCpt8",
    summary: "Controlling whitefly vectors to prevent Tomato Yellow Leaf Curl Virus (TYLCV) and Chilli Murda Leaf Curl syndrome.",
    relatedProductIds: ["prod-4", "prod-6"]
  },

  // 4. EQUIPMENT CATEGORY
  {
    id: "vid-eq-1",
    videoId: "cBmlrOa1BxY",
    title: "Knapsack Dual Motor Battery Sprayer Full Operation & Testing",
    category: "Equipment",
    duration: "10:15",
    views: "340K views",
    channel: "Balwaan Krishi India",
    speaker: "Agri Machinery Expert",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/cBmlrOa1BxY/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=cBmlrOa1BxY",
    embedUrl: "https://www.youtube-nocookie.com/embed/cBmlrOa1BxY",
    summary: "Demonstration of 12V 12Ah battery pump pressure settings, brass lance adjustment, and battery maintenance tips.",
    relatedProductIds: ["prod-1", "prod-4"]
  },
  {
    id: "vid-eq-2",
    videoId: "eR1maFe5bTU",
    title: "Knapsack Battery Sprayer Assembly & Field Operation in Tomato",
    category: "Equipment",
    duration: "08:40",
    views: "115K views",
    channel: "Sudipta Satpati Tech",
    speaker: "Farm Equipment Specialist",
    language: "Hindi",
    thumbnail: "https://img.youtube.com/vi/eR1maFe5bTU/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=eR1maFe5bTU",
    embedUrl: "https://www.youtube-nocookie.com/embed/eR1maFe5bTU",
    summary: "Practical assembly of 16-liter knapsack sprayer, charging cycles, filter cleaning, and nozzle attachment.",
    relatedProductIds: ["prod-1", "prod-2"]
  },
  {
    id: "vid-eq-3",
    videoId: "B6z2GN9bK3U",
    title: "Battery Sprayer Nozzle Selection, Calibration & Types (తెలుగు రైతుబడి)",
    category: "Equipment",
    duration: "13:05",
    views: "180K views",
    channel: "Telugu RythuBadi",
    speaker: "Machinery Agronomist",
    language: "Telugu & English Subtitles",
    thumbnail: "https://img.youtube.com/vi/B6z2GN9bK3U/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=B6z2GN9bK3U",
    embedUrl: "https://www.youtube-nocookie.com/embed/B6z2GN9bK3U",
    summary: "Telugu guide explaining single hole, 4-hole, and fan nozzles for targeted insecticide vs herbicide spraying.",
    relatedProductIds: ["prod-4", "prod-8"]
  },
  {
    id: "vid-eq-4",
    videoId: "8IjiQNrMrVE",
    title: "Boost Vegetable Yields with Drip Irrigation Setup & Maintenance",
    category: "Equipment",
    duration: "12:30",
    views: "210K views",
    channel: "Wishwell Farms Produce",
    speaker: "Irrigation Specialist",
    language: "English & Subtitles",
    thumbnail: "https://img.youtube.com/vi/8IjiQNrMrVE/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=8IjiQNrMrVE",
    embedUrl: "https://www.youtube-nocookie.com/embed/8IjiQNrMrVE",
    summary: "Setting up inline pressure compensating drippers, mainline sub-mains, and flushing disc filters regularly.",
    relatedProductIds: ["prod-10"]
  },
  {
    id: "vid-eq-5",
    videoId: "Elimzt9l-fg",
    title: "Step-by-Step Drip Irrigation Layout for Small & Medium Farms",
    category: "Equipment",
    duration: "14:10",
    views: "160K views",
    channel: "Farm With Fred Agri",
    speaker: "Agritech Engineer",
    language: "English & Hindi Subtitles",
    thumbnail: "https://img.youtube.com/vi/Elimzt9l-fg/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=Elimzt9l-fg",
    embedUrl: "https://www.youtube-nocookie.com/embed/Elimzt9l-fg",
    summary: "How to calculate water pressure, spacing intervals, and connect venturi injectors for direct fertilizer dosing.",
    relatedProductIds: ["prod-10"]
  },
  {
    id: "vid-eq-6",
    videoId: "paCUMgwkeAA",
    title: "Pesticidewise: Sprayer Calibration & Lateral Spraying Technique",
    category: "Equipment",
    duration: "06:55",
    views: "95K views",
    channel: "Pesticidewise Hub",
    speaker: "Equipment Certified Instructor",
    language: "English & Subtitles",
    thumbnail: "https://img.youtube.com/vi/paCUMgwkeAA/hqdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=paCUMgwkeAA",
    embedUrl: "https://www.youtube-nocookie.com/embed/paCUMgwkeAA",
    summary: "Calibrating flow rate per minute, checking nozzle wear, and maintaining consistent spray pressure across rows.",
    relatedProductIds: ["prod-1", "prod-2"]
  }
];

export const registeredUsers = [
  {
    id: "farmer-101",
    name: "Rameshwar Patel",
    mobile: "9823456789",
    email: "rameshwar.patel@kisan.in",
    passwordHash: "$2a$10$xyz123456789fakehashedpasswordforpatel",
    location: "Sehore, Madhya Pradesh",
    village: "Doraha",
    district: "Sehore",
    state: "Madhya Pradesh",
    pincode: "466001",
    farmSizeAcres: 8.5,
    soilType: "Rich Black Cotton Soil (Regur)",
    primaryCrops: ["Wheat", "Soybean", "Gram"],
    irrigationType: "Tube-well with Drip System",
    joinedDate: "2025-11-12",
    verifiedKisan: true,
    scansHistory: [
      {
        id: "scan-901",
        date: "2026-08-15",
        crop: "Tomato",
        diseaseName: "Early Blight",
        confidence: 97.4,
        status: "Treated with Kavach Pro"
      }
    ]
  }
];
