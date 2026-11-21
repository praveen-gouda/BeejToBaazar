/**
 * Client-side Disease Description Helper for BeejToBaazar AI Crop Disease Scanner
 * Ensures the standard 5-part structure is always available and gracefully rendered.
 */

export function ensureStructuredDescription(diagnosis) {
  if (diagnosis?.structuredDescription) {
    return diagnosis.structuredDescription;
  }

  const cropName = diagnosis?.plantName || diagnosis?.crop || 'Crop';
  const diseaseName = diagnosis?.diseaseName || 'Plant Condition';
  const healthStatus = diagnosis?.healthStatus || (diagnosis?.isHealthy ? 'Healthy' : 'Diseased');
  const confidence = diagnosis?.confidence || 'Moderate';
  const isHealthy = healthStatus === 'Healthy' || diseaseName.toLowerCase().includes('healthy');
  const isUncertain = confidence === 'Low' || confidence === 'Unable to Assess' || healthStatus === 'Unable to Determine';
  const symptoms = diagnosis?.visualSymptoms || diagnosis?.symptoms || [];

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

  const cleanSymptoms = symptoms.length >= 3 ? symptoms.slice(0, 4) : [
    `Visible localized lesions and discoloration on ${cropName} foliage`,
    `Yellow chlorotic margins surrounding affected leaf tissues`,
    `Premature browning and drying of infected leaf segments`,
    `Reduced leaf canopy density due to progressive lesion spread`
  ];

  return {
    overview: `${diseaseName} is a plant pathology condition affecting ${cropName} crops. It typically proliferates under favorable humidity, poor air circulation, or rain splash. Pathogen structures invade leaf pores or microscopic wounds, impairing chlorophyll production and leading to localized necrotic spotting.`,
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
