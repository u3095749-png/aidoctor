import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Bot,
  User,
  AlertTriangle,
  ShieldAlert,
  Heart,
  RefreshCw,
  Bookmark,
  Check,
  Pill,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';
import {
  getChatMessages,
  saveChatMessages,
  saveGuide,
  getUserProfile,
  addHealthHistory,
} from '../utils/storage';
import type { ChatMessage, ChatLanguage } from '../utils/storage';

interface AIDoctorChatProps {
  initialQuery?: string;
  onInitialQueryConsumed?: () => void;
  onNavigate: (page: string, param?: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const URDU_SCRIPT_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

function isRtlText(text: string | undefined, language?: ChatLanguage): boolean {
  if (language === 'ur') return true;
  if (!text) return false;
  return URDU_SCRIPT_REGEX.test(text);
}

interface LocalizedLabels {
  explanation: string;
  causes: string;
  symptoms: string;
  warningSigns: string;
  homeCare: string;
  treatments: string;
  medicines: string;
  medicinesNote: string;
  prevention: string;
  whenToDoctor: string;
  followUps: string;
  saveGuide: string;
  saved: string;
  uses: string;
  sideEffects: string;
  precautions: string;
  browseOtc: string;
  disclaimer: string;
}

const LABELS_BY_LANG: Record<ChatLanguage, LocalizedLabels> = {
  en: {
    explanation: 'Explanation',
    causes: 'Possible Causes',
    symptoms: 'Common Symptoms',
    warningSigns: 'Warning Signs',
    homeCare: 'Home Care & Self-Care',
    treatments: 'Treatment Approaches',
    medicines: 'Common OTC Medicine Information',
    medicinesNote: 'Educational only — no prescription advice or personalized dosages.',
    prevention: 'Prevention',
    whenToDoctor: 'When to Visit a Doctor',
    followUps: 'Follow-up Questions',
    saveGuide: 'Save Guide',
    saved: 'Saved',
    uses: 'Uses',
    sideEffects: 'Side effects',
    precautions: 'Precautions',
    browseOtc: 'Browse OTC Medicines',
    disclaimer: 'Educational guidance only — not a confirmed diagnosis or prescription.',
  },
  'roman-ur': {
    explanation: 'Wazahat',
    causes: 'Mumkin Wajuhaat',
    symptoms: 'Aam Alaamaat',
    warningSigns: 'Khatre ki Alaamaat',
    homeCare: 'Gharailoo Care aur Ihtiyat',
    treatments: 'Ilaj ke Tareeqe',
    medicines: 'Aam OTC Dawai ki Maloomat',
    medicinesNote: 'Sirf maloomat ke liye — koi nuskha ya zaati dose nahi di jati.',
    prevention: 'Bachao ke Tareeqe',
    whenToDoctor: 'Doctor se Kab Milein',
    followUps: 'Aage ke Sawalaat',
    saveGuide: 'Guide Mehfooz Karein',
    saved: 'Mehfooz',
    uses: 'Istemal',
    sideEffects: 'Side effects',
    precautions: 'Ihtiyat',
    browseOtc: 'OTC Dawaiyan Dekhein',
    disclaimer: 'Ye sirf taleemi maloomat hai — pakki tashkhees ya doctor ka mutabadil nahi.',
  },
  ur: {
    explanation: 'وضاحت',
    causes: 'ممکنہ وجوہات',
    symptoms: 'عام علامات',
    warningSigns: 'خطرے کی علامات',
    homeCare: 'گھریلو دیکھ بھال',
    treatments: 'علاج کے طریقے',
    medicines: 'عام ادویات کی معلومات',
    medicinesNote: 'صرف آگاہی کے لیے — نسخہ یا ذاتی خوراک تجویز نہیں کی جاتی۔',
    prevention: 'بچاؤ کے طریقے',
    whenToDoctor: 'ڈاکٹر سے کب رجوع کریں',
    followUps: 'مزید سوالات',
    saveGuide: 'گائیڈ محفوظ کریں',
    saved: 'محفوظ',
    uses: 'استعمال',
    sideEffects: 'ضمنی اثرات',
    precautions: 'احتیاطی تدابیر',
    browseOtc: 'ادویات کی فہرست دیکھیں',
    disclaimer: 'یہ صرف تعلیمی رہنمائی ہے — حتمی تشخیص یا ڈاکٹر کا متبادل نہیں۔',
  },
  hi: {
    explanation: 'व्याख्या',
    causes: 'संभावित कारण',
    symptoms: 'सामान्य लक्षण',
    warningSigns: 'चेतावनी के संकेत',
    homeCare: 'घरेलू देखभाल',
    treatments: 'उपचार के तरीके',
    medicines: 'सामान्य OTC दवाओं की जानकारी',
    medicinesNote: 'केवल जानकारी के लिए — कोई नुस्खा या व्यक्तिगत खुराक नहीं दी जाती।',
    prevention: 'बचाव के उपाय',
    whenToDoctor: 'डॉक्टर से कब मिलें',
    followUps: 'अगले प्रश्न',
    saveGuide: 'गाइड सहेजें',
    saved: 'सहेजा गया',
    uses: 'उपयोग',
    sideEffects: 'दुष्प्रभाव',
    precautions: 'सावधानियां',
    browseOtc: 'OTC दवाएं देखें',
    disclaimer: 'यह केवल शैक्षिक जानकारी है — पक्का निदान या डॉक्टर का विकल्प नहीं।',
  },
};

const SUGGESTED_QUESTIONS = [
  'Mujhe sar mein dard hai.',
  'Mujhe bukhar hai.',
  'Mere pait mein dard hai.',
  'مجھے کھانسی ہو رہی ہے۔',
  'What is diabetes?',
  'Mere galay mein dard hai.',
  'मुझे सिरदर्द और थकान है।',
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome-1',
    sender: 'assistant',
    text: 'Hello! Assalam-o-Alaikum! You can ask me health questions in English, Roman Urdu, اردو, or हिन्दी. I provide educational guidance and cannot replace a professional doctor.',
    language: 'en',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export const AIDoctorChat: React.FC<AIDoctorChatProps> = ({
  initialQuery,
  onInitialQueryConsumed,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => getChatMessages());
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  const inFlightRef = useRef(false);
  const lastInitialQueryRef = useRef<string | undefined>(undefined);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const persistMessages = useCallback((next: ChatMessage[]) => {
    messagesRef.current = next;
    setMessages(next);
    saveChatMessages(next);
  }, []);

  const sendMessage = useCallback(
    async (textToSend?: string, options?: { skipUserBubble?: boolean }) => {
      const query = (textToSend ?? inputMessage).trim();
      if (!query || inFlightRef.current) return;

      inFlightRef.current = true;
      setVoiceNotice(null);
      if (!textToSend) setInputMessage('');

      const baseMessages = options?.skipUserBubble
        ? messagesRef.current.filter((m) => !(m.isError && m.retryQuery === query))
        : messagesRef.current;

      const historyPayload = baseMessages
        .filter((m) => !m.isError && m.id !== 'welcome-1' && m.text.trim().length > 0)
        .slice(-10)
        .map((m) => ({
          sender: m.sender,
          text:
            m.sender === 'assistant' && m.structuredData?.name
              ? `${m.text} [Topic: ${m.structuredData.name}]`
              : m.text,
        }));

      let updatedMessages = baseMessages;
      if (!options?.skipUserBubble) {
        const userMsg: ChatMessage = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          sender: 'user',
          text: query,
          language: URDU_SCRIPT_REGEX.test(query) ? 'ur' : undefined,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        updatedMessages = [...baseMessages, userMsg];
        persistMessages(updatedMessages);
        addHealthHistory({
          type: 'search',
          title: `AI Doctor: ${query.slice(0, 60)}`,
        });
      } else {
        persistMessages(updatedMessages);
      }

      setIsTyping(true);

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 50000);
      const assistantId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const assistantTimestamp = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      try {
        const profile = getUserProfile();
        const requestBody = JSON.stringify({
          message: query,
          history: historyPayload,
          profile: {
            age: profile.age,
            gender: profile.gender,
            allergies: profile.allergies,
            existingConditions: profile.existingConditions,
            currentMedications: profile.currentMedications,
          },
        });

        type ChatApiResponse = {
          language?: ChatLanguage;
          reply?: string;
          structuredData?: ChatMessage['structuredData'];
          followUpQuestions?: string[];
          error?: string;
          errorCode?: string;
        };

        const fetchStandardJson = async (): Promise<ChatMessage> => {
          const jsonRes = await fetch('/api/chat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: requestBody,
            signal: controller.signal,
          });

          const jsonCt = (jsonRes.headers.get('content-type') || '').toLowerCase();
          const rawText = (await jsonRes.text()).trim();
          let parsed: ChatApiResponse | null = null;

          if (
            rawText &&
            (jsonCt.includes('application/json') ||
              jsonCt.includes('+json') ||
              rawText.startsWith('{'))
          ) {
            try {
              const maybe: unknown = JSON.parse(rawText);
              if (maybe && typeof maybe === 'object' && !Array.isArray(maybe)) {
                parsed = maybe as ChatApiResponse;
              }
            } catch {
              parsed = null;
            }
          }

          const parsedObj = parsed as ChatApiResponse | null;

          if (!jsonRes.ok) {
            const msg =
              parsedObj?.error?.trim() ||
              (jsonRes.status === 404
                ? 'The AI Doctor service endpoint could not be found (HTTP 404). Verify vercel.json & api/index.ts are deployed, then try again.'
                : jsonRes.status === 429
                  ? 'The AI Doctor has reached its current usage limit. Please wait a moment and try again.'
                  : jsonRes.status === 401 || jsonRes.status === 403
                    ? 'The AI Doctor is not authorized right now. Please check GEMINI_API_KEY settings in Vercel and Redeploy.'
                    : `Unable to reach the AI Doctor service right now (HTTP ${jsonRes.status}). Please try again.`);
            const err = new Error(msg) as Error & { isApiError?: boolean };
            err.isApiError = true;
            throw err;
          }

          if (!parsedObj || typeof parsedObj.reply !== 'string' || !parsedObj.reply.trim()) {
            if (rawText.startsWith('<')) {
              throw new Error(
                'The /api/chat endpoint returned an HTML page instead of JSON. Check Vercel Deployment Protection or vercel.json API rewrites and Redeploy.',
              );
            }
            throw new Error('The AI Doctor returned an incomplete response. Please try again.');
          }

          return {
            id: assistantId,
            sender: 'assistant',
            text: parsedObj.reply.trim(),
            language: parsedObj.language || 'en',
            timestamp: assistantTimestamp,
            structuredData: parsedObj.structuredData,
            followUpQuestions: Array.isArray(parsedObj.followUpQuestions)
              ? parsedObj.followUpQuestions
              : undefined,
          };
        };

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream, application/json',
          },
          body: requestBody,
          signal: controller.signal,
        });

        const contentType = (response.headers.get('content-type') || '').toLowerCase();

        // Standard JSON path (error responses or non-streaming JSON response)
        if (!response.ok || !contentType.includes('text/event-stream') || !response.body) {
          const rawText = (await response.text()).trim();
          let parsed: ChatApiResponse | null = null;

          if (
            rawText &&
            (contentType.includes('application/json') ||
              contentType.includes('+json') ||
              rawText.startsWith('{'))
          ) {
            try {
              const maybe: unknown = JSON.parse(rawText);
              if (maybe && typeof maybe === 'object' && !Array.isArray(maybe)) {
                parsed = maybe as ChatApiResponse;
              }
            } catch {
              parsed = null;
            }
          }

          const parsedObj = parsed as ChatApiResponse | null;

          if (!response.ok) {
            const msg =
              parsedObj?.error?.trim() ||
              (response.status === 404
                ? 'The AI Doctor service endpoint could not be found (HTTP 404). Make sure the backend server is deployed and try again.'
                : response.status === 429
                  ? 'The AI Doctor has reached its current usage limit. Please wait a moment and try again.'
                  : response.status === 401 || response.status === 403
                    ? 'The AI Doctor is not authorized right now. Please check server API key settings.'
                    : `Unable to reach the AI Doctor service right now (HTTP ${response.status}). Please try again.`);
            throw new Error(msg);
          }

          if (!parsedObj || typeof parsedObj.reply !== 'string' || !parsedObj.reply.trim()) {
            const fallbackMsg = await fetchStandardJson();
            persistMessages([...updatedMessages, fallbackMsg]);
            return;
          }

          const assistantMsg: ChatMessage = {
            id: assistantId,
            sender: 'assistant',
            text: parsedObj.reply.trim(),
            language: parsedObj.language || 'en',
            timestamp: assistantTimestamp,
            structuredData: parsedObj.structuredData,
            followUpQuestions: Array.isArray(parsedObj.followUpQuestions)
              ? parsedObj.followUpQuestions
              : undefined,
          };

          persistMessages([...updatedMessages, assistantMsg]);
          return;
        }

        // SSE streaming path (with automatic JSON fallback if stream drops on serverless proxies)
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let sseBuffer = '';
        let streamedText = '';
        let streamedLang: ChatLanguage = URDU_SCRIPT_REGEX.test(query) ? 'ur' : 'en';
        let finalPayload: ChatApiResponse | null = null;
        let streamError: string | null = null;

        const processEventBlock = (block: string) => {
          const lines = block.split(/\r?\n/);
          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trimStart());
            }
          }
          if (dataLines.length === 0) return;

          const dataStr = dataLines.join('\n').trim();
          let payload: Record<string, unknown> | null = null;
          try {
            const parsed: unknown = JSON.parse(dataStr);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              payload = parsed as Record<string, unknown>;
            }
          } catch {
            return;
          }
          if (!payload) return;

          if (eventName === 'meta') {
            if (typeof payload.language === 'string') {
              streamedLang = payload.language as ChatLanguage;
            }
          } else if (eventName === 'delta') {
            const chunk = typeof payload.text === 'string' ? payload.text : '';
            if (typeof payload.language === 'string') {
              streamedLang = payload.language as ChatLanguage;
            }
            if (chunk) {
              streamedText += chunk;
              setIsTyping(false);
              const partialMsg: ChatMessage = {
                id: assistantId,
                sender: 'assistant',
                text: streamedText,
                language: streamedLang,
                timestamp: assistantTimestamp,
              };
              const next = [...updatedMessages, partialMsg];
              messagesRef.current = next;
              setMessages(next);
            }
          } else if (eventName === 'done') {
            finalPayload = payload as ChatApiResponse;
          } else if (eventName === 'error') {
            streamError =
              typeof payload.error === 'string' && payload.error.trim()
                ? payload.error.trim()
                : 'Unable to reach the AI Doctor service right now. Please try again.';
          }
        };

        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            sseBuffer += decoder.decode(value, { stream: true });
            const blocks = sseBuffer.split(/\r?\n\r?\n/);
            sseBuffer = blocks.pop() ?? '';
            for (const block of blocks) {
              if (block.trim()) processEventBlock(block);
            }
            if (streamError) break;
          }

          if (!streamError && sseBuffer.trim()) {
            processEventBlock(sseBuffer);
          }
        } catch (streamReadErr) {
          if (streamReadErr instanceof DOMException && streamReadErr.name === 'AbortError') {
            throw streamReadErr;
          }
          // If SSE stream dropped before receiving text on serverless proxy, fall back cleanly to JSON
          if (!streamedText.trim()) {
            const fallbackMsg = await fetchStandardJson();
            persistMessages([...updatedMessages, fallbackMsg]);
            return;
          }
        }

        if (streamError) {
          throw new Error(streamError);
        }

        const resolvedPayload = finalPayload as ChatApiResponse | null;
        const resolvedReply =
          (resolvedPayload && typeof resolvedPayload.reply === 'string' && resolvedPayload.reply.trim()) ||
          streamedText.trim();

        if (!resolvedReply) {
          const fallbackMsg = await fetchStandardJson();
          persistMessages([...updatedMessages, fallbackMsg]);
          return;
        }

        const finalAssistantMsg: ChatMessage = {
          id: assistantId,
          sender: 'assistant',
          text: resolvedReply,
          language: resolvedPayload?.language || streamedLang || 'en',
          timestamp: assistantTimestamp,
          structuredData: resolvedPayload?.structuredData,
          followUpQuestions: Array.isArray(resolvedPayload?.followUpQuestions)
            ? resolvedPayload.followUpQuestions
            : undefined,
        };

        persistMessages([...updatedMessages, finalAssistantMsg]);
      } catch (err) {
        const errorText =
          err instanceof DOMException && err.name === 'AbortError'
            ? 'The AI Doctor service took too long to respond. Please try again.'
            : err instanceof Error
              ? err.message
              : 'Unable to reach the AI Doctor service right now. Please try again.';
        const errorMsg: ChatMessage = {
          id: `${Date.now()}-err`,
          sender: 'assistant',
          text: errorText,
          language: 'en',
          isError: true,
          retryQuery: query,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        persistMessages([...updatedMessages, errorMsg]);
      } finally {
        window.clearTimeout(timeoutId);
        setIsTyping(false);
        inFlightRef.current = false;
      }
    },
    [inputMessage, persistMessages],
  );

  useEffect(() => {
    const trimmed = initialQuery?.trim();
    if (!trimmed || lastInitialQueryRef.current === trimmed) return;
    lastInitialQueryRef.current = trimmed;
    void sendMessage(trimmed);
    onInitialQueryConsumed?.();
  }, [initialQuery, onInitialQueryConsumed, sendMessage]);

  const handleVoiceInput = () => {
    setVoiceNotice(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const speechWindow = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice(
        'Voice input is not supported in this browser. Please type your question in English, Roman Urdu, Urdu, or Hindi.',
      );
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'ur-PK';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNotice('Could not capture voice audio. Please check microphone permissions or type instead.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice('Voice input could not start. Please type your message instead.');
    }
  };

  const handleSaveGuideItem = (title: string, category: string, summary: string) => {
    saveGuide({ title, category, summary, type: 'disease' });
    setSavedStatus((prev) => ({ ...prev, [title]: true }));
  };

  const clearChat = () => {
    lastInitialQueryRef.current = undefined;
    persistMessages([createWelcomeMessage()]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 md:p-6 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">AI Doctor Assistant</h1>
            <p className="text-slate-600 text-xs">
              Understands English, Roman Urdu, اردو, and हिन्दी with conversation memory
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={clearChat}
          className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Clear Chat
        </button>
      </div>

      {/* Suggested Multilingual Questions */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-slate-500">Try asking in any language:</span>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isTyping}
              dir={isRtlText(q) ? 'rtl' : 'ltr'}
              onClick={() => void sendMessage(q)}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-6 min-h-[440px] max-h-[680px] overflow-y-auto space-y-6">
        {messages.map((msg) => {
          const lang: ChatLanguage = msg.language || (isRtlText(msg.text) ? 'ur' : 'en');
          const labels = LABELS_BY_LANG[lang] || LABELS_BY_LANG.en;
          const rtl = isRtlText(msg.text, lang);
          const card = msg.structuredData;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : msg.isError
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-cyan-100 text-blue-900'
                }`}
              >
                {msg.sender === 'user' ? (
                  <User className="w-4 h-4" />
                ) : msg.isError ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>

              <div
                className={`max-w-2xl w-full min-w-0 space-y-3 flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                {/* Bubble */}
                <div
                  dir={rtl ? 'rtl' : 'ltr'}
                  className={`p-4 rounded-2xl text-sm max-w-full ${rtl ? 'text-right leading-loose' : 'text-left leading-relaxed'} ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-xs'
                      : msg.isError
                        ? 'bg-rose-50 text-rose-900 border border-rose-200 rounded-tl-xs'
                        : 'bg-slate-50 text-slate-800 border border-slate-200 rounded-tl-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <div
                    className={`flex items-center gap-3 mt-2 text-[11px] ${
                      msg.sender === 'user' ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    <span className="tabular-nums">{msg.timestamp}</span>
                    {msg.isError && msg.retryQuery && (
                      <button
                        type="button"
                        onClick={() => void sendMessage(msg.retryQuery, { skipUserBubble: true })}
                        className="inline-flex items-center gap-1 text-rose-700 hover:underline font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Retry
                      </button>
                    )}
                  </div>
                </div>

                {/* Structured Medical Card */}
                {card && !msg.isError && !card.isOffTopic && (card.name || card.explanation) && (
                  <div
                    dir={rtl ? 'rtl' : 'ltr'}
                    className={`w-full rounded-2xl p-5 border space-y-4 ${
                      rtl ? 'text-right leading-loose' : 'text-left leading-relaxed'
                    } ${
                      card.isEmergency
                        ? 'bg-rose-50 border-rose-300 text-rose-950'
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {card.isEmergency ? (
                          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                        ) : (
                          <Heart className="w-5 h-5 text-blue-600 shrink-0" />
                        )}
                        <h3 className="font-bold text-base">{card.name}</h3>
                      </div>

                      {card.name && !card.isEmergency && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveGuideItem(
                              card.name!,
                              'AI Doctor Consultation',
                              card.explanation || msg.text,
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {savedStatus[card.name] ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              {labels.saved}
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5" />
                              {labels.saveGuide}
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {card.explanation && (
                      <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-slate-500">{labels.explanation}</h4>
                        <p className="text-sm text-slate-700">{card.explanation}</p>
                      </div>
                    )}

                    {card.causes && card.causes.length > 0 && (
                      <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-slate-500">{labels.causes}</h4>
                        <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                          {card.causes.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {card.symptoms && card.symptoms.length > 0 && (
                      <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-slate-500">{labels.symptoms}</h4>
                        <p className="text-sm text-slate-700">{card.symptoms.join(' · ')}</p>
                      </div>
                    )}

                    {card.warningSigns && card.warningSigns.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                        <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          {labels.warningSigns}
                        </h4>
                        <ul className="list-disc list-inside text-sm text-amber-900 space-y-1">
                          {card.warningSigns.map((w, i) => (
                            <li key={i}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {card.homeCare && card.homeCare.length > 0 && (
                      <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-slate-500">{labels.homeCare}</h4>
                        <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                          {card.homeCare.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {card.medicinesInfo && card.medicinesInfo.length > 0 && (
                      <div className="space-y-2.5 pt-2 border-t border-slate-100">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <Pill className="w-4 h-4 text-blue-600 shrink-0" />
                            {labels.medicines}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onNavigate('medicine-guide')}
                            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
                          >
                            {labels.browseOtc}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-500">{labels.medicinesNote}</p>
                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/60">
                          {card.medicinesInfo.map((med, i) => (
                            <div key={`${med.name}-${i}`} className="p-3.5 text-xs space-y-1">
                              <div className="flex flex-wrap items-center gap-x-2">
                                <span className="font-bold text-slate-900">{med.name}</span>
                                {med.form && (
                                  <>
                                    <span aria-hidden="true" className="text-slate-400">
                                      ·
                                    </span>
                                    <span className="text-slate-600">{med.form}</span>
                                  </>
                                )}
                              </div>
                              <p className="text-slate-700">
                                <span className="font-semibold text-slate-800">{labels.uses}: </span>
                                {med.uses}
                              </p>
                              <p className="text-slate-700">
                                <span className="font-semibold text-slate-800">
                                  {labels.sideEffects}:{' '}
                                </span>
                                {med.sideEffects}
                              </p>
                              <p className="text-amber-900">
                                <span className="font-semibold">{labels.precautions}: </span>
                                {med.precautions}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {card.treatments && card.treatments.length > 0 && (
                      <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-slate-500">{labels.treatments}</h4>
                        <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                          {card.treatments.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {card.prevention && card.prevention.length > 0 && (
                      <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-slate-500">{labels.prevention}</h4>
                        <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                          {card.prevention.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {card.whenToDoctor && card.whenToDoctor.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-950 text-xs space-y-1">
                        <span className="font-bold block">{labels.whenToDoctor}</span>
                        <ul className="list-disc list-inside space-y-0.5 text-blue-900">
                          {card.whenToDoctor.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <p className="text-[11px] text-slate-400 pt-1">{labels.disclaimer}</p>
                  </div>
                )}

                {/* Follow-up Questions */}
                {msg.followUpQuestions && msg.followUpQuestions.length > 0 && !msg.isError && (
                  <div dir={rtl ? 'rtl' : 'ltr'} className="w-full space-y-1.5 pt-1">
                    <span className="text-[11px] font-medium text-slate-500 inline-flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      {labels.followUps}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {msg.followUpQuestions.map((fq, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={isTyping}
                          onClick={() => void sendMessage(fq)}
                          className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-800 text-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {fq}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-100 text-blue-900 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 text-xs flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:120ms]" />
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:240ms]" />
              <span>Preparing your personalized response…</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Voice Notice */}
      {voiceNotice && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
          {voiceNotice}
        </p>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="flex gap-2.5 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs"
      >
        <input
          type="text"
          value={inputMessage}
          dir={isRtlText(inputMessage) ? 'rtl' : 'ltr'}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={
            isListening
              ? 'Listening… speak now'
              : 'Ask in English, Roman Urdu (e.g. Mujhe bukhar hai), اردو, or हिन्दी…'
          }
          className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
        />

        <button
          type="button"
          onClick={handleVoiceInput}
          title={isListening ? 'Stop voice input' : 'Voice input'}
          aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
          className={`p-3 rounded-xl transition-colors flex items-center justify-center cursor-pointer shrink-0 ${
            isListening
              ? 'bg-rose-600 text-white'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <button
          type="submit"
          disabled={isTyping || !inputMessage.trim()}
          className="px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors flex items-center gap-2 text-sm cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
