import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  MessageSquare, 
  Send, 
  Mic, 
  MicOff, 
  X, 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  Check, 
  HelpCircle,
  Sprout,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { askKrishiAssistant } from '../../api/client';

export default function KrishiAssistant({ isCartOpen: propCartOpen } = {}) {
  const { language, user, activeTab, isCartOpen: authCartOpen } = useAuth();
  const cartActive = Boolean(propCartOpen ?? authCartOpen);
  
  const [isOpen, setIsOpen] = useState(false);
  const [assistantLang, setAssistantLang] = useState(language || 'en'); // 'kn', 'hi', 'en'
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-minimize assistant when cart drawer opens to eliminate any overlap
  useEffect(() => {
    if (cartActive && isOpen) {
      setIsOpen(false);
    }
  }, [cartActive]);

  // Sync with app language initially
  useEffect(() => {
    if (['kn', 'hi', 'en'].includes(language)) {
      setAssistantLang(language);
    }
  }, [language]);

  // Listen for external open triggers (e.g. from Scanner recommendation follow-up)
  useEffect(() => {
    const handleOpen = (e) => {
      setIsOpen(true);
      if (e.detail?.prompt) {
        setInputValue(e.detail.prompt);
      }
    };
    window.addEventListener('open-krishi-assistant', handleOpen);
    return () => window.removeEventListener('open-krishi-assistant', handleOpen);
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.interimResults = false;

      recog.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputValue((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
        setIsListening(false);
      };

      recog.onerror = (e) => {
        console.warn('Speech recognition error:', e);
        setIsListening(false);
      };

      recog.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recog;
    }
  }, []);

  // Set greeting when first opened
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = assistantLang === 'kn'
        ? 'ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರರೇ! ನಾನು ನಿಮ್ಮ ಬೀಜ್ ಟು ಬಾಜಾರ್ ಕೃಷಿ ಮಿತ್ರ. ಬೆಳೆ ರೋಗ, ರಸಗೊಬ್ಬರ, ನೀರಾವರಿ, ಬಿತ್ತನೆ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ದರಗಳ ಬಗ್ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ.'
        : assistantLang === 'hi'
          ? 'नमस्ते किसान साथी! मैं आपका बीज टू बाज़ार कृषि मित्र हूँ। फसल रोग, खाद, सिंचाई, सरकारी योजनाओं या मंडी भाव से जुड़ा कोई भी सवाल पूछें।'
          : 'Hello Kisan! I am your BeejToBaazar AI Krishi Assistant. Ask me anything about crop diseases, fertilizers, irrigation, weather, or government schemes.';

      setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: greeting,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [assistantLang, messages.length]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      const langCode = assistantLang === 'kn' ? 'kn-IN' : assistantLang === 'hi' ? 'hi-IN' : 'en-IN';
      recognitionRef.current.lang = langCode;
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Failed to start speech recognition:', err);
        setIsListening(false);
      }
    }
  };

  const handleSend = async (customText = null) => {
    const textToSend = customText || inputValue;
    if (!textToSend.trim() || isTyping) return;

    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputValue('');
    setIsTyping(true);

    try {
      // Build conversation history for API
      const historyPayload = messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await askKrishiAssistant({
        message: textToSend.trim(),
        language: assistantLang,
        conversationHistory: historyPayload,
        context: {
          district: user?.district || 'Bengaluru Urban',
          state: user?.state || 'Karnataka',
          crop: user?.primaryCrop || 'Paddy / Tomato',
          pageContext: activeTab
        }
      });

      if (res.success && res.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            role: 'model',
            text: res.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        throw new Error(res.message || 'Assistant response empty');
      }
    } catch (err) {
      console.error('Krishi assistant send error:', err);
      const errorMsg = assistantLang === 'kn'
        ? 'ಕ್ಷಮಿಸಿ, ಸಂಪರ್ಕದಲ್ಲಿ ತೊಂದರೆಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ 1800-180-1551 ಗೆ ಕರೆ ಮಾಡಿ.'
        : assistantLang === 'hi'
          ? 'क्षमा करें, संपर्क में समस्या आई। कृपया थोड़ी देर बाद पुनः प्रयास करें या किसान हेल्पलाइन 1800-180-1551 पर कॉल करें।'
          : 'I am temporarily unable to connect to the agricultural AI engine. Please retry in a moment or call Kisan Helpline 1800-180-1551.';

      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: errorMsg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    const greeting = assistantLang === 'kn'
      ? 'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಹೊಲ ಅಥವಾ ಬೆಳೆಯ ಬಗ್ಗೆ ನೀವು ಏನು ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?'
      : assistantLang === 'hi'
        ? 'नमस्ते! आप अपनी फसल या खेत के बारे में क्या जानना चाहते हैं?'
        : 'Hello! What would you like to know about your crops or farming today?';

    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        text: greeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Sample quick questions by language
  const quickPills = assistantLang === 'kn'
    ? [
        'ಟೊಮ್ಯಾಟೊ ಎಲೆ ಮುಟುರು ರೋಗ ಪರಿಹಾರ',
        'ಭತ್ತಕ್ಕೆ ಯೂರಿಯಾ ಗೊಬ್ಬರ ಯಾವಾಗ ಹಾಕಬೇಕು?',
        'ಜೀವಾಮೃತ ತಯಾರಿಸುವ ವಿಧಾನ',
        'PM-KISAN ₹6000 ಅರ್ಜಿ ಹೇಗೆ ಸಲ್ಲಿಸುವುದು?'
      ]
    : assistantLang === 'hi'
      ? [
          'गेहूँ में पीला रतुआ (Yellow Rust) की रोकथाम',
          'टमाटर में ब्लास्ट और झुलसा रोग का उपचार',
          'जीवामृत बनाने की सही विधि',
          'पीएम किसान सम्मान निधि की अगली किस्त'
        ]
      : [
          'How to treat early blight on tomato leaves organically?',
          'What is the recommended NPK ratio for paddy wheat?',
          'How to prepare Jeevamrut bio-fertilizer?',
          'How to apply for PM-KISAN & PMFBY insurance?'
        ];

  return (
    <>
      {/* Floating Action Trigger Button (Bottom Right) - hidden when cart drawer is active */}
      {!isOpen && !cartActive && (
        <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] md:bottom-6 md:right-6 z-40 group">
          <button
            onClick={() => setIsOpen(true)}
            className="w-12 h-12 md:w-[52px] md:h-[52px] rounded-full bg-gradient-to-tr from-agri-700 via-agri-600 to-emerald-600 text-white shadow-lg hover:shadow-xl shadow-agri-900/30 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center border-2 border-white/80 select-none focus:outline-none focus:ring-2 focus:ring-agri-400 focus:ring-offset-2 relative"
            aria-label="AI Krishi Assistant"
            title="AI Krishi Assistant"
          >
            <Bot className="w-6 h-6 text-white transition-transform duration-300 group-hover:scale-110" />
            
            {/* Subtle active status indicator dot */}
            <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white animate-pulse" />
          </button>

          {/* Desktop Hover Tooltip */}
          <div
            role="tooltip"
            className="hidden md:flex pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-3 items-center opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-1 group-hover:translate-x-0"
          >
            <div className="bg-slate-900/95 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-xl whitespace-nowrap border border-white/10 flex items-center gap-1.5">
              <span>AI Krishi Assistant</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </div>
            {/* Tooltip arrow */}
            <div className="w-0 h-0 border-y-4 border-y-transparent border-l-4 border-l-slate-900/95 ml-[-1px]" />
          </div>
        </div>
      )}

      {/* Main Chat Drawer / Window - auto-dismissed if cart opens */}
      {isOpen && !cartActive && (
        <div className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-40 w-full sm:w-[420px] max-w-full h-[100dvh] sm:h-[620px] sm:max-h-[calc(100vh-3rem)] bg-white sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-fadeIn font-sans">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-agri-800 via-agri-700 to-emerald-700 text-white p-4 shrink-0 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <Sprout className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-black text-sm sm:text-base font-display truncate">
                    {assistantLang === 'kn' ? 'ಕೃಷಿ ಮಿತ್ರ AI' : assistantLang === 'hi' ? 'कृषि मित्र AI' : 'AI Krishi Assistant'}
                  </h3>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-400 text-emerald-950 uppercase">
                    Gemini
                  </span>
                </div>
                <p className="text-[11px] text-emerald-100 truncate">
                  {assistantLang === 'kn' ? 'ನಿಮ್ಮ ಬೆಳೆ & ಕೃಷಿ ಸಲಹೆಗಾರ' : assistantLang === 'hi' ? 'आपकी फसल व खेती सलाहकार' : '24/7 Multilingual Crop Scientist'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                title="Restart chat"
                className="p-1.5 rounded-xl hover:bg-white/15 text-emerald-100 hover:text-white transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/15 text-emerald-100 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Language Selector Strip */}
          <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex items-center justify-between shrink-0 text-xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {assistantLang === 'kn' ? 'ಭಾಷೆ:' : assistantLang === 'hi' ? 'भाषा:' : 'Language:'}
            </span>
            <div className="flex items-center gap-1">
              {[
                { code: 'kn', label: 'ಕನ್ನಡ' },
                { code: 'hi', label: 'हिंदी' },
                { code: 'en', label: 'English' }
              ].map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setAssistantLang(lang.code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    assistantLang === lang.code
                      ? 'bg-agri-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60 text-xs sm:text-sm">
            {messages.map((m) => {
              const isUser = m.role === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-fadeIn`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed whitespace-pre-line shadow-xs ${
                      isUser
                        ? 'bg-agri-600 text-white rounded-br-xs font-medium'
                        : m.isError
                          ? 'bg-red-50 text-red-900 border border-red-200 rounded-bl-xs'
                          : 'bg-white text-slate-800 border border-slate-200/90 rounded-bl-xs'
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">
                    {m.timestamp}
                  </span>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-white border border-slate-200 w-fit text-slate-500 text-xs">
                <span className="w-2 h-2 rounded-full bg-agri-600 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-agri-600 animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-agri-600 animate-bounce [animation-delay:0.4s]" />
                <span className="ml-1 text-[11px] font-semibold text-agri-800">
                  {assistantLang === 'kn' ? 'ಕೃಷಿ ಸಲಹೆ ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ...' : assistantLang === 'hi' ? 'सलाह तैयार हो रही है...' : 'Formulating agronomic advice...'}
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Question Pills */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {quickPills.map((pill, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(pill)}
                className="px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-agri-50 hover:text-agri-800 text-slate-600 text-[11px] font-semibold whitespace-nowrap border border-slate-200/70 transition shrink-0"
              >
                {pill}
              </button>
            ))}
          </div>

          {/* Voice Listening Active Strip */}
          {isListening && (
            <div className="bg-red-50 border-t border-red-200 px-4 py-1.5 flex items-center justify-between text-xs text-red-700 animate-pulse shrink-0">
              <span className="flex items-center gap-1.5 font-bold">
                <Mic className="w-3.5 h-3.5 text-red-600" />
                <span>
                  {assistantLang === 'kn' ? 'ಧ್ವನಿ ಆಲಿಸುತ್ತಿದೆ... ಮಾತನಾಡಿ' : assistantLang === 'hi' ? 'सुन रहा है... बोलिए' : 'Listening... Speak now'}
                </span>
              </span>
              <button
                onClick={toggleListening}
                className="text-[11px] font-bold underline"
              >
                Done
              </button>
            </div>
          )}

          {/* Input Bar */}
          <div className="p-3 bg-white border-t border-slate-200 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-2.5 rounded-xl transition shrink-0 ${
                    isListening
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                  title={speechSupported ? 'Speak question (Mic)' : 'Speech not supported'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  assistantLang === 'kn'
                    ? 'ಕೃಷಿ ಪ್ರಶ್ನೆ ಕೇಳಿ ಅಥವಾ ಧ್ವನಿ ಬಳಸಿ...'
                    : assistantLang === 'hi'
                      ? 'खेती का सवाल लिखें या बोलें...'
                      : 'Ask farming question or use mic...'
                }
                className="flex-1 text-xs sm:text-sm py-2.5 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-agri-500 focus:outline-none transition"
              />

              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="p-2.5 rounded-xl bg-agri-600 hover:bg-agri-700 disabled:opacity-40 text-white transition shrink-0 shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 px-1">
              <span>🌾 BeejToBaazar Krishi AI</span>
              <span>Kisan Helpline: 1800-180-1551</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
