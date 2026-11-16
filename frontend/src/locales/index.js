// Master Locales Index for BeejToBaazar Multi-Language System
import { en } from './en.js';
import { hi } from './hi.js';
import { kn } from './kn.js';
import { te } from './te.js';
import { ta } from './ta.js';
import { mr } from './mr.js';
import { ml } from './ml.js';
import { bn } from './bn.js';
import { gu } from './gu.js';
import { pa } from './pa.js';
import { or } from './or.js';
import { as as asLocale } from './as.js';

export const locales = {
  en,
  hi,
  kn,
  te,
  ta,
  mr,
  ml,
  bn,
  gu,
  pa,
  or,
  as: asLocale
};

export const supportedLanguages = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'as', label: 'Assamese', native: 'অসমীয়া' }
];

/**
 * Universal key-path resolver with fallback
 */
export function getTranslation(key, lang = 'en', params = {}) {
  const currentDict = locales[lang] || locales.en;
  const fallbackDict = locales.en;

  // Split dot-notation keys
  const keys = key.split('.');
  
  let val = keys.reduce((obj, k) => (obj && obj[k] !== undefined ? obj[k] : undefined), currentDict);
  if (val === undefined) {
    val = keys.reduce((obj, k) => (obj && obj[k] !== undefined ? obj[k] : undefined), fallbackDict);
  }

  if (val === undefined) {
    return key;
  }

  if (typeof val === 'string') {
    return val.replace(/{(\w+)}/g, (_, match) => params[match] !== undefined ? params[match] : `{${match}}`);
  }

  return val;
}

/**
 * Helper to get complete localized disease profile
 */
export function getLocalizedDisease(diseaseId, lang = 'en') {
  const currentDict = locales[lang] || locales.en;
  const fallbackDict = locales.en;

  const currentDisease = currentDict?.diseases?.[diseaseId];
  const fallbackDisease = fallbackDict?.diseases?.[diseaseId];

  if (!currentDisease && !fallbackDisease) return null;

  return {
    crop: currentDisease?.crop || fallbackDisease?.crop,
    diseaseName: currentDisease?.diseaseName || fallbackDisease?.diseaseName,
    pathogenType: currentDisease?.pathogenType || fallbackDisease?.pathogenType,
    severityText: currentDisease?.severityText || fallbackDisease?.severityText,
    symptoms: currentDisease?.symptoms || fallbackDisease?.symptoms || [],
    causes: currentDisease?.causes || fallbackDisease?.causes || [],
    organicTreatment: currentDisease?.organicTreatment || fallbackDisease?.organicTreatment || [],
    chemicalTreatment: currentDisease?.chemicalTreatment || fallbackDisease?.chemicalTreatment || [],
    prevention: currentDisease?.prevention || fallbackDisease?.prevention || []
  };
}

export default locales;
