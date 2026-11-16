// BeejToBaazar Multilingual AI Krishi Assistant (ಕೃಷಿ ಮಿತ್ರ / कृषि मित्र)
// Powered by Google Gemini Generative AI

const CANDIDATE_MODELS = [
  process.env.GEMINI_MODEL,
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.8-flash'
].filter(Boolean);

function getApiKey() {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
}

const SYSTEM_PROMPT = `You are BeejToBaazar AI Krishi Assistant (ಕೃಷಿ ಮಿತ್ರ / कृषि मित्र), an empathetic, expert Indian Agronomist and Crop Scientist dedicated to serving farmers across India.

YOUR CAPABILITIES & SCOPE:
1. Crop Cultivation: Sowing windows, seed rates, spacing, high-yield varieties, and harvest indicators.
2. Soil & Nutrient Management: Balanced N-P-K ratios, micronutrients (Zinc, Boron, Iron), organic FYM, Vermicompost, and Jeevamrut preparation.
3. Disease & Pest Defense: Organic alternatives (Neem oil, Trichoderma viride, Beauveria bassiana, yellow sticky traps) and safe chemical protocols following ICAR/State Agricultural University standards.
4. Irrigation & Water Management: Drip irrigation scheduling, critical water stages for crops, and rainwater conservation.
5. Weather & Seasonal Advice: Spraying windows, frost protection, and monsoon drainage.
6. Government Schemes & Subsidies: PM-KISAN (₹6,000/yr), PMFBY crop insurance, Soil Health Card, and Kisan Credit Card (KCC).
7. APMC Mandi Guidance: Tips for fair market grading and MSP reference rates.

GUIDELINES:
- Always respond in the language specified or matching the user query (Kannada, Hindi, or English).
- When responding in Kannada (ಕನ್ನಡ), use clear, respectful vernacular language (e.g. "ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರರೇ").
- When responding in Hindi (हिंदी), use warm, respectful tone (e.g. "नमस्ते किसान भाई").
- Give practical, actionable advice that an Indian farmer with 1-5 acres can implement immediately.
- Never recommend hazardous banned pesticides or dangerous unverified dosages.
- Keep answers formatted with concise bullet points, bold headings, and easily readable spacing.
- Recommend consulting the local Krishi Vigyan Kendra (KVK) or Kisan Call Centre (Toll-Free 1800-180-1551) for laboratory soil tests or severe outbreaks.`;

export async function askKrishiAssistant({
  message,
  language = 'en',
  conversationHistory = [],
  context = {}
}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Gemini API key is not configured in backend.');
  }

  const langInstruction = language === 'kn'
    ? 'IMPORTANT: Respond completely in clean, natural Kannada (ಕನ್ನಡ). Use Kannada script.'
    : language === 'hi'
      ? 'IMPORTANT: Respond completely in clear, natural Hindi (हिंदी). Use Devanagari script.'
      : 'Respond in clear, professional English.';

  const contextStr = [
    context.crop ? `Farmer Crop: ${context.crop}` : null,
    context.district ? `District: ${context.district}` : null,
    context.state ? `State: ${context.state || 'Karnataka'}` : null,
    context.recentDisease ? `Recent Field Disease: ${context.recentDisease}` : null,
    context.soilType ? `Soil Type: ${context.soilType}` : null,
  ].filter(Boolean).join(' | ');

  const promptHeader = contextStr ? `[FARM CONTEXT: ${contextStr}]\n${langInstruction}\n` : `${langInstruction}\n`;

  // Format contents array for Gemini API
  const contents = [];

  // Add system instruction as premier context
  contents.push({
    role: 'user',
    parts: [{ text: `${SYSTEM_PROMPT}\n\n${promptHeader}\nPlease acknowledge your role as BeejToBaazar AI Krishi Assistant.` }]
  });
  contents.push({
    role: 'model',
    parts: [{ text: language === 'kn' ? 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಬೀಜ್ ಟು ಬಾಜಾರ್ ಕೃಷಿ ಮಿತ್ರ. ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಲು ನಾನು ಸಿದ್ಧನಿದ್ದೇನೆ.' : language === 'hi' ? 'नमस्ते! मैं आपका बीज टू बाज़ार कृषि मित्र हूँ। आपकी खेती-किसानी से जुड़े हर सवाल का जवाब देने के लिए तैयार हूँ।' : 'Hello! I am your BeejToBaazar AI Krishi Assistant. How can I help with your crops or farm today?' }]
  });

  // Append recent conversation history (up to last 6 turns)
  if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
    const recent = conversationHistory.slice(-6);
    for (const turn of recent) {
      if (turn.role && turn.text) {
        contents.push({
          role: turn.role === 'assistant' || turn.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(turn.text).slice(0, 1500) }]
        });
      }
    }
  }

  // Append current user message
  contents.push({
    role: 'user',
    parts: [{ text: `${promptHeader}Farmer Question: ${message}` }]
  });

  let lastError = null;
  const modelsToTry = Array.from(new Set(CANDIDATE_MODELS));

  for (const model of modelsToTry) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 35000);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 2048,
            topP: 0.95
          }
        }),
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errText = await response.text();
        console.warn(`[Krishi Assistant] Model ${model} returned HTTP ${response.status}: ${errText.slice(0, 150)}`);
        continue;
      }

      const data = await response.json();
      const replyText = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('').trim();

      if (replyText) {
        return {
          reply: replyText,
          language,
          model,
          timestamp: new Date().toISOString()
        };
      }
    } catch (err) {
      console.warn(`[Krishi Assistant] Failed on model ${model}:`, err.message);
      lastError = err;
    }
  }

  throw lastError || new Error('Failed to generate assistant reply from available Gemini models.');
}
