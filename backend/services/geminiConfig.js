/**
 * Shared Google Gemini Configuration & Environment Normalizer
 * BeejToBaazar
 */

export function cleanEnv(val) {
  if (!val) return '';
  return String(val).trim().replace(/^["']|["']$/g, '');
}

export function getGeminiApiKey() {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.GOOGLE_GENAI_API_KEY,
    process.env.GEMINI_KEY,
    process.env.VITE_GEMINI_API_KEY,
    process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  ];

  for (const c of candidates) {
    const cleaned = cleanEnv(c);
    if (cleaned) return cleaned;
  }
  return '';
}

export function getGeminiCandidateModels(defaultFirst = 'gemini-3.5-flash-lite') {
  const configured = cleanEnv(process.env.GEMINI_MODEL);
  const models = [
    ...(configured ? [configured] : []),
    defaultFirst,
    'gemini-3.5-flash',
    'gemini-3.1-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-2.5-flash',
    'gemini-flash-latest',
  ];
  return Array.from(new Set(models));
}
