import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';

const OPENFDA_BASE = 'https://api.fda.gov';
const DAILYMED_BASE = 'https://dailymed.nlm.nih.gov';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_MEDIA_NAME_REGEX = /^[a-zA-Z0-9._\-+ ()%,]+$/;

type CategoryFilter = 'all' | 'syrups' | 'tablets';

interface ActiveIngredientItem {
  name: string;
  strength: string | null;
}

interface MediaAsset {
  name: string;
  mimeType: string;
  proxyUrl: string;
  officialUrl: string;
}

interface MedicineProduct {
  id: string;
  setId: string;
  name: string;
  brandName: string;
  genericIngredient: string;
  activeIngredients: ActiveIngredientItem[];
  category: 'Syrups' | 'Tablets';
  dosageForm: string;
  strengthOrSize: string | null;
  manufacturer: string | null;
  description: string | null;
  imageUrl: string | null;
  imageCount: number;
  ndcCodes: string[];
  sourceUrl: string;
  sourceLabel: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

type ChatLanguage = 'en' | 'ur' | 'roman-ur' | 'hi';

const URDU_SCRIPT_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const HINDI_SCRIPT_REGEX = /[\u0900-\u097F]/;
const ROMAN_URDU_MARKERS = new Set([
  'mujhe', 'mujh', 'mere', 'mera', 'meri', 'mein', 'mai', 'main', 'dard', 'hai', 'hain',
  'hoon', 'hun', 'ho', 'raha', 'rahi', 'rahe', 'bukhar', 'bukhaar', 'khansi', 'khaansi',
  'zukam', 'zukaam', 'nuzla', 'nazla', 'galay', 'gala', 'gale', 'kharash', 'pait', 'pet',
  'sar', 'sir', 'jism', 'badan', 'kamar', 'seene', 'seena', 'chhati', 'saans', 'sans',
  'aankh', 'ankh', 'kaan', 'daant', 'dant', 'pair', 'tang', 'haath', 'hath', 'kya', 'kaise',
  'kyun', 'kese', 'batao', 'bataen', 'bataein', 'bataiye', 'batayein', 'ilaj', 'ilaaj',
  'dawai', 'dawa', 'goli', 'neend', 'chakkar', 'ulti', 'matli', 'dast', 'qabz', 'kabz',
  'jalan', 'sujan', 'kharish', 'daane', 'takleef', 'mehsoos', 'karun', 'karoon', 'karen',
  'karni', 'chahiye', 'chahie', 'nahi', 'nahin', 'bohot', 'bahut', 'zyada', 'ziyada',
  'thora', 'thoda', 'halka', 'halki', 'tez', 'din', 'raat', 'subah', 'se', 'ko', 'ka',
  'ki', 'ke', 'aur', 'ya', 'agar', 'kuch', 'bare', 'baare', 'preshani', 'pareshan',
  'sugar', 'tabyat', 'tabiyat', 'khushk', 'balgham', 'kamzori', 'thakan', 'bhuk', 'bhook',
  'khana', 'peena', 'paani', 'pani', 'doodh', 'doctor', 'gharelu', 'totka', 'nuskha',
  'me', 'he', 'hu', 'huu', 'jb', 'jab', 'jln', 'hoti', 'hota', 'hote', 'koi', 'prhti',
  'parhti', 'parhta', 'padhti', 'padhta', 'ankhen', 'aankhen', 'ankhon', 'aankhon', 'bht',
  'bhut', 'kb', 'kab', 'abhi', 'bhi', 'baray', 'dekhte', 'waqt', 'wqt', 'subha', 'shaam',
]);

function detectChatLanguage(text: string): ChatLanguage {
  if (URDU_SCRIPT_REGEX.test(text)) return 'ur';
  if (HINDI_SCRIPT_REGEX.test(text)) return 'hi';

  const words = text
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let markerHits = 0;
  for (const w of words) {
    if (ROMAN_URDU_MARKERS.has(w)) markerHits++;
  }
  if (markerHits >= 2 || (words.length <= 4 && markerHits >= 1)) {
    return 'roman-ur';
  }
  if (/\b(mujhe|bukhar|bukhaar|khansi|galay|kharash|pait|jism|zukaam|zukam|batao|bataein|dawai|ilaj|takleef|chahiye|tabiyat|chakkar|qabz|jalan|jln|kamzori|prhti|parhti|hoti)\b/i.test(text)) {
    return 'roman-ur';
  }
  return 'en';
}

const GEMINI_KEY_ENV_PRIORITY = [
  'GEMINI_API_KEY',
  'GOOGLE_API_KEY',
  'GOOGLE_GENERATIVE_AI_API_KEY',
  'VITE_GEMINI_API_KEY',
  'API_KEY',
] as const;

function resolveGeminiApiKey(): { key: string; source: string } | null {
  for (const envName of GEMINI_KEY_ENV_PRIORITY) {
    const raw = process.env[envName];
    if (typeof raw !== 'string') continue;
    const cleaned = raw.trim().replace(/^['"]+|['"]+$/g, '').trim();
    if (!cleaned || cleaned === 'MY_GEMINI_API_KEY' || cleaned === 'your_api_key_here') {
      continue;
    }
    return { key: cleaned, source: envName };
  }
  return null;
}

function getGeminiClient(): GoogleGenAI | null {
  const resolved = resolveGeminiApiKey();
  if (!resolved) return null;
  return new GoogleGenAI({
    apiKey: resolved.key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface ParsedGeminiError {
  httpStatus: number;
  errorCode: string;
  userMessage: string;
  detail: string;
  isFatalAuthError: boolean;
  isRateLimit: boolean;
  isModelNotFound: boolean;
}

function extractGeminiErrorDetails(err: unknown): {
  statusCode: number | null;
  reason: string;
  rpcStatus: string;
  message: string;
} {
  if (!err || typeof err !== 'object') {
    return { statusCode: null, reason: '', rpcStatus: '', message: String(err ?? '') };
  }
  const e = err as {
    status?: unknown;
    statusCode?: unknown;
    code?: unknown;
    message?: unknown;
    body?: unknown;
    error?: unknown;
  };

  let statusCode =
    typeof e.statusCode === 'number'
      ? e.statusCode
      : typeof e.status === 'number'
        ? e.status
        : null;
  let reason = '';
  let rpcStatus = '';
  let message = typeof e.message === 'string' ? e.message : '';

  const inspectPayload = (rawPayload: unknown) => {
    if (!rawPayload) return;
    let obj: Record<string, unknown> | null = null;
    if (typeof rawPayload === 'string') {
      obj = safeParseJsonObject(rawPayload);
      if (!obj && !message) message = rawPayload;
    } else if (typeof rawPayload === 'object' && !Array.isArray(rawPayload)) {
      obj = rawPayload as Record<string, unknown>;
    }
    if (!obj) return;
    const inner =
      obj.error && typeof obj.error === 'object' && !Array.isArray(obj.error)
        ? (obj.error as Record<string, unknown>)
        : obj;
    if (!statusCode && typeof inner.code === 'number') statusCode = inner.code;
    if (!rpcStatus && typeof inner.status === 'string') rpcStatus = inner.status;
    if (typeof inner.message === 'string' && inner.message.trim()) {
      message = inner.message.trim();
    }
    if (Array.isArray(inner.details)) {
      for (const d of inner.details) {
        if (d && typeof d === 'object' && typeof (d as { reason?: unknown }).reason === 'string') {
          reason = (d as { reason: string }).reason;
          break;
        }
      }
    }
  };

  inspectPayload(e.body);
  inspectPayload(e.error);

  return { statusCode, reason, rpcStatus, message };
}

function classifyGeminiError(err: unknown): ParsedGeminiError {
  const { statusCode, reason, rpcStatus, message } = extractGeminiErrorDetails(err);
  const combined = `${reason} ${rpcStatus} ${message}`.trim();

  if (/timeout|AbortError/i.test(combined)) {
    return {
      httpStatus: 504,
      errorCode: 'TIMEOUT',
      userMessage: 'The AI Doctor took too long to respond. Please try again.',
      detail: 'Upstream request timed out',
      isFatalAuthError: false,
      isRateLimit: false,
      isModelNotFound: false,
    };
  }

  if (/API_KEY_HTTP_REFERRER_BLOCKED|referer/i.test(combined)) {
    return {
      httpStatus: 403,
      errorCode: 'API_KEY_REFERRER_BLOCKED',
      userMessage:
        'Your Gemini API key has Website (HTTP referrer) restrictions enabled, which blocks server-side calls. In Google Cloud Console > Credentials, set Application restrictions to None (and restrict by API to Generative Language API), then try again.',
      detail: reason || rpcStatus || 'HTTP referrer restriction',
      isFatalAuthError: true,
      isRateLimit: false,
      isModelNotFound: false,
    };
  }

  if (/API_KEY_INVALID|API key not valid|API key expired|API_KEY_SERVICE_BLOCKED/i.test(combined)) {
    return {
      httpStatus: 403,
      errorCode: 'API_KEY_INVALID',
      userMessage:
        'Your Gemini API key appears invalid, expired, or blocked for this API. Check GEMINI_API_KEY in Settings > Secrets or Vercel Environment Variables (no quotes/spaces), then Redeploy.',
      detail: reason || rpcStatus || 'Invalid API key',
      isFatalAuthError: true,
      isRateLimit: false,
      isModelNotFound: false,
    };
  }

  if (/location is not supported|User location|FAILED_PRECONDITION/i.test(combined)) {
    return {
      httpStatus: 403,
      errorCode: 'LOCATION_NOT_SUPPORTED',
      userMessage:
        'Gemini API is not supported in your current server region. Ensure your Vercel Function region is set to Washington, D.C. (iad1) or check regional availability in Google AI Studio.',
      detail: reason || rpcStatus || 'Location not supported',
      isFatalAuthError: true,
      isRateLimit: false,
      isModelNotFound: false,
    };
  }

  if (
    statusCode === 403 ||
    /PERMISSION_DENIED|reported as leaked|has not been used in project|SERVICE_DISABLED/i.test(combined)
  ) {
    return {
      httpStatus: 403,
      errorCode: 'PERMISSION_DENIED',
      userMessage:
        'This Gemini API key does not have permission (or was flagged/disabled). Create a fresh Gemini API key in Google AI Studio, update GEMINI_API_KEY in Settings > Secrets or Vercel Environment Variables, and Redeploy.',
      detail: reason || rpcStatus || 'Permission denied',
      isFatalAuthError: true,
      isRateLimit: false,
      isModelNotFound: false,
    };
  }

  if (statusCode === 404 || /NOT_FOUND|is not found for API version/i.test(combined)) {
    const cleanDetail = (message || reason || rpcStatus || 'Model not found').slice(0, 140);
    return {
      httpStatus: 502,
      errorCode: 'MODEL_NOT_FOUND',
      userMessage: `The Gemini model was not found for this API key/tier (${cleanDetail}).`,
      detail: reason || rpcStatus || 'Model not found',
      isFatalAuthError: false,
      isRateLimit: false,
      isModelNotFound: true,
    };
  }

  if (statusCode === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(combined)) {
    const zeroQuota = /limit:\s*0\b/i.test(combined);
    return {
      httpStatus: 429,
      errorCode: 'RATE_LIMIT',
      userMessage: zeroQuota
        ? 'Your Gemini API key currently has 0 free-tier quota for this model/region. Enable billing or switch to a supported AI Studio API key and try again.'
        : 'The AI Doctor has reached its current usage limit. Please wait a moment and try again.',
      detail: reason || rpcStatus || 'Quota/rate limit exceeded',
      isFatalAuthError: false,
      isRateLimit: true,
      isModelNotFound: false,
    };
  }

  const safeDetail = (reason || rpcStatus || message || 'Unknown upstream error').slice(0, 140);
  return {
    httpStatus: 502,
    errorCode: 'UPSTREAM_ERROR',
    userMessage: `Unable to reach the AI Doctor service right now (${safeDetail}). Please try again.`,
    detail: safeDetail,
    isFatalAuthError: false,
    isRateLimit: false,
    isModelNotFound: false,
  };
}

function extractJsonStringPrefix(
  rawJson: string,
  fieldName: string,
): { value: string; complete: boolean } | null {
  const keyMatch = new RegExp(`"${fieldName}"\\s*:\\s*"`).exec(rawJson);
  if (!keyMatch) return null;
  let i = keyMatch.index + keyMatch[0].length;
  let out = '';

  while (i < rawJson.length) {
    const ch = rawJson[i];
    if (ch === '"') {
      return { value: out, complete: true };
    }
    if (ch === '\\') {
      if (i + 1 >= rawJson.length) {
        return { value: out, complete: false };
      }
      const next = rawJson[i + 1];
      switch (next) {
        case '"':
          out += '"';
          i += 2;
          break;
        case '\\':
          out += '\\';
          i += 2;
          break;
        case '/':
          out += '/';
          i += 2;
          break;
        case 'b':
          out += '\b';
          i += 2;
          break;
        case 'f':
          out += '\f';
          i += 2;
          break;
        case 'n':
          out += '\n';
          i += 2;
          break;
        case 'r':
          out += '\r';
          i += 2;
          break;
        case 't':
          out += '\t';
          i += 2;
          break;
        case 'u': {
          if (i + 5 >= rawJson.length) {
            return { value: out, complete: false };
          }
          const hex = rawJson.slice(i + 2, i + 6);
          const code = Number.parseInt(hex, 16);
          if (!Number.isNaN(code)) {
            out += String.fromCharCode(code);
          }
          i += 6;
          break;
        }
        default:
          out += next;
          i += 2;
          break;
      }
      continue;
    }
    out += ch;
    i += 1;
  }

  return { value: out, complete: false };
}

function extractInteractionText(interaction: unknown): string {
  if (!interaction || typeof interaction !== 'object') return '';
  const obj = interaction as {
    output_text?: unknown;
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
  };
  if (typeof obj.output_text === 'string' && obj.output_text.trim()) {
    return obj.output_text.trim();
  }
  if (Array.isArray(obj.steps)) {
    const chunks: string[] = [];
    for (const step of obj.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const part of step.content) {
          if (part?.type === 'text' && typeof part.text === 'string') {
            chunks.push(part.text);
          }
        }
      }
    }
    return chunks.join('').trim();
  }
  return '';
}

function safeParseJsonObject(rawText: string): Record<string, unknown> | null {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  try {
    const direct = JSON.parse(cleaned);
    if (direct && typeof direct === 'object' && !Array.isArray(direct)) {
      return direct as Record<string, unknown>;
    }
  } catch {
    // Fall through to outermost brace extraction
  }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      const sliced = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      if (sliced && typeof sliced === 'object' && !Array.isArray(sliced)) {
        return sliced as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timeout after ${timeoutMs}ms`)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

interface MedicineSearchGuidance {
  language: ChatLanguage;
  queryType: 'brand_or_ingredient' | 'symptom_or_pain' | 'disease' | 'emergency';
  title: string;
  summary: string;
  treatmentOptions: string[];
  safetyWarnings: string[];
  whenToSeeDoctor: string;
  isEmergency: boolean;
  otcApplicable: boolean;
}

interface InterpretedSearch {
  language: ChatLanguage;
  intent: 'brand_or_ingredient' | 'symptom_or_pain' | 'disease' | 'emergency';
  otcIngredients: string[];
  guidance: MedicineSearchGuidance | null;
}

interface ListCachePayload {
  products: MedicineProduct[];
  total: number;
  hasMore: boolean;
  category: CategoryFilter;
  query: string;
  source: string;
  guidance?: MedicineSearchGuidance | null;
  matchedIngredients?: string[];
}

const listCache = new Map<string, CacheEntry<ListCachePayload>>();
const mediaCache = new Map<string, CacheEntry<MediaAsset[]>>();
const labelCache = new Map<string, CacheEntry<Record<string, unknown> | null>>();
const detailsCache = new Map<string, CacheEntry<unknown>>();
const searchIntentCache = new Map<string, CacheEntry<InterpretedSearch>>();

const LIST_TTL_MS = 15 * 60 * 1000;
const ITEM_TTL_MS = 30 * 60 * 1000;

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T, ttlMs: number): void {
  if (map.size > 400) {
    const oldestKey = map.keys().next().value;
    if (oldestKey) map.delete(oldestKey);
  }
  map.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function sanitizeSearchTerm(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .slice(0, 140)
    .replace(/["\\/:^~*?()[\]{}!&|+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeAsciiOpenFdaTerm(raw: string): string {
  return raw
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/["\\/:^~*?()[\]{}!&|+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toTitleCase(input: string): string {
  if (!input) return '';
  const cleaned = input.trim().replace(/\s+/g, ' ');
  if (cleaned !== cleaned.toUpperCase()) return cleaned;
  return cleaned
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(Hcl|Hbr|Otc|Dm|Pm|Sr|Er|Xr|Dr|Cr|Usp)\b/gi, (m) => m.toUpperCase());
}

function cleanLabelText(raw: string | undefined, maxLen = 280): string | null {
  if (!raw || typeof raw !== 'string') return null;
  let text = raw
    .replace(/\s+/g, ' ')
    .replace(/^(Uses|Purpose|Purposes|Indications(?: and Usage)?)\s*[•:\-–]?\s*/i, '')
    .trim();
  text = text.replace(/\b(Directions|Dosage)\b[\s\S]*$/i, '').trim();
  if (!text) return null;
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : maxLen).trim()}…`;
}

function extractPackSize(packaging: unknown): string | null {
  if (!Array.isArray(packaging) || packaging.length === 0) return null;
  const first = packaging[0] as { description?: unknown } | undefined;
  if (!first || typeof first.description !== 'string') return null;
  const desc = first.description.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  const innerParts = desc.split('/').map((p) => p.trim()).filter(Boolean);
  const primary = innerParts[innerParts.length - 1] || desc;
  const formatted = primary
    .replace(/\s+in\s+1\s+/i, ' ')
    .replace(/\bTABLET,\s*[A-Z ]+/i, 'Tablets')
    .replace(/\bBOTTLE\b/i, 'Bottle')
    .replace(/\bBLISTER PACK\b/i, 'Blister Pack')
    .replace(/\bCARTON\b/i, 'Carton')
    .replace(/\bPOUCH\b/i, 'Pouch')
    .replace(/\bTABLET\b/i, 'Tablets')
    .replace(/\bCAPSULE\b/i, 'Capsules')
    .replace(/\b1\s+Tablets\b/i, '1 Tablet')
    .replace(/\s+/g, ' ')
    .trim();
  return formatted.slice(0, 60) || null;
}

function classifyForm(dosageForm: string | undefined): 'Syrups' | 'Tablets' | null {
  const f = (dosageForm || '').toUpperCase();
  if (f.includes('POWDER') || f.includes('CAPSULE') || f.includes('GEL') || f.includes('SPRAY')) return null;
  if (f.includes('SYRUP') || f.includes('SOLUTION') || f.includes('SUSPENSION') || f.includes('ELIXIR') || f.includes('LIQUID')) {
    return 'Syrups';
  }
  if (f.includes('TABLET')) {
    return 'Tablets';
  }
  return null;
}

function formatStrength(raw: string | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  return raw.replace(/\/1$/g, '').replace(/\s+/g, ' ').trim() || null;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<unknown> {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || (parsed.hostname !== 'api.fda.gov' && parsed.hostname !== 'dailymed.nlm.nih.gov')) {
    throw new Error('Disallowed upstream host');
  }
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { Accept: 'application/json' },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Upstream HTTP ${response.status}`);
  }
  return response.json();
}

function scoreMediaFilename(name: string): number {
  const lower = name.toLowerCase();
  let score = 0;
  if (/logo|icon|symbol|badge|watermark|struct|molecular|chem|graph|chart|qr/.test(lower)) score -= 50;
  if (/carton|box|front|bottle|pack|count|tablet|syrup|liquid|label|pdp|display/.test(lower)) score += 15;
  if (/image-01|01\.jpg|01\.png/.test(lower)) score += 6;
  if (/drug[-_ ]?facts|back|side|insert/.test(lower)) score -= 8;
  if (/\.jpe?g$/i.test(name)) score += 3;
  if (/\.png$/i.test(name)) score += 2;
  return score;
}

async function fetchDailyMedMedia(setId: string, timeoutMs = 4500): Promise<MediaAsset[]> {
  if (!UUID_REGEX.test(setId)) return [];
  const cached = getCached(mediaCache, setId);
  if (cached) return cached;

  try {
    const url = `${DAILYMED_BASE}/dailymed/services/v2/spls/${encodeURIComponent(setId)}/media.json`;
    const json = (await fetchJsonWithTimeout(url, timeoutMs)) as {
      data?: { media?: Array<{ name?: string; mime_type?: string; url?: string }> };
    } | null;
    const rawMedia = json?.data?.media || [];
    const assets: MediaAsset[] = [];

    for (const item of rawMedia) {
      if (!item.name || !item.mime_type) continue;
      if (!/^image\/(jpeg|jpg|png|webp)$/i.test(item.mime_type)) continue;
      if (!SAFE_MEDIA_NAME_REGEX.test(item.name)) continue;
      if (item.name.includes('..') || item.name.includes('/') || item.name.includes('\\')) continue;
      const officialUrl = `${DAILYMED_BASE}/dailymed/image.cfm?setid=${encodeURIComponent(setId)}&name=${encodeURIComponent(item.name)}`;
      const proxyUrl = `/api/medicines/image?setid=${encodeURIComponent(setId)}&name=${encodeURIComponent(item.name)}`;
      assets.push({
        name: item.name,
        mimeType: item.mime_type,
        proxyUrl,
        officialUrl,
      });
    }

    assets.sort((a, b) => scoreMediaFilename(b.name) - scoreMediaFilename(a.name));
    setCached(mediaCache, setId, assets, ITEM_TTL_MS);
    return assets;
  } catch {
    setCached(mediaCache, setId, [], 5 * 60 * 1000);
    return [];
  }
}

async function fetchOpenFdaLabel(setId: string, timeoutMs = 4500): Promise<Record<string, unknown> | null> {
  if (!UUID_REGEX.test(setId)) return null;
  const cached = getCached(labelCache, setId);
  if (cached !== undefined) return cached;

  try {
    const url = `${OPENFDA_BASE}/drug/label.json?search=set_id:${encodeURIComponent(setId)}&limit=1`;
    const json = (await fetchJsonWithTimeout(url, timeoutMs)) as {
      results?: Array<Record<string, unknown>>;
    } | null;
    const label = json?.results?.[0] ?? null;
    setCached(labelCache, setId, label, ITEM_TTL_MS);
    return label;
  } catch {
    setCached(labelCache, setId, null, 5 * 60 * 1000);
    return null;
  }
}

function getLabelFirstString(label: Record<string, unknown> | null, key: string): string | undefined {
  if (!label) return undefined;
  const val = label[key];
  if (Array.isArray(val) && typeof val[0] === 'string') return val[0];
  return undefined;
}

interface RawNdcRecord {
  product_ndc?: string;
  brand_name?: string;
  generic_name?: string;
  dosage_form?: string;
  labeler_name?: string;
  route?: string[];
  active_ingredients?: Array<{ name?: string; strength?: string }>;
  packaging?: Array<{ package_ndc?: string; description?: string }>;
  openfda?: {
    spl_set_id?: string[];
    package_ndc?: string[];
    manufacturer_name?: string[];
    brand_name?: string[];
    generic_name?: string[];
  };
}

async function hydrateNdcRecord(record: RawNdcRecord): Promise<MedicineProduct | null> {
  const setId = record.openfda?.spl_set_id?.[0];
  if (!setId || !UUID_REGEX.test(setId)) return null;
  const category = classifyForm(record.dosage_form);
  if (!category) return null;

  const brandRaw = record.brand_name || record.openfda?.brand_name?.[0] || '';
  const genericRaw = record.generic_name || record.openfda?.generic_name?.[0] || '';
  if (!brandRaw && !genericRaw) return null;

  const [media, label] = await Promise.all([
    fetchDailyMedMedia(setId, 3200),
    fetchOpenFdaLabel(setId, 3200),
  ]);

  const activeIngredients: ActiveIngredientItem[] = (record.active_ingredients || [])
    .filter((i) => typeof i.name === 'string' && i.name.trim().length > 0)
    .map((i) => ({
      name: toTitleCase(i.name!.trim()),
      strength: formatStrength(i.strength),
    }));

  const genericSummary = activeIngredients.length > 0
    ? activeIngredients.map((i) => (i.strength ? `${i.name} (${i.strength})` : i.name)).join(', ')
    : toTitleCase(genericRaw);

  const purposeText = cleanLabelText(getLabelFirstString(label, 'indications_and_usage'), 220)
    || cleanLabelText(getLabelFirstString(label, 'purpose'), 220);

  const ndcCodes: string[] = [];
  if (typeof record.product_ndc === 'string') ndcCodes.push(record.product_ndc);
  if (Array.isArray(record.packaging)) {
    for (const p of record.packaging.slice(0, 3)) {
      if (p.package_ndc && !ndcCodes.includes(p.package_ndc)) {
        ndcCodes.push(p.package_ndc);
      }
    }
  }

  return {
    id: setId,
    setId,
    name: toTitleCase(brandRaw || genericRaw),
    brandName: toTitleCase((brandRaw || genericRaw).split(/\s+/).slice(0, 2).join(' ')),
    genericIngredient: genericSummary,
    activeIngredients,
    category,
    dosageForm: toTitleCase(record.dosage_form || category),
    strengthOrSize: extractPackSize(record.packaging),
    manufacturer: record.labeler_name || record.openfda?.manufacturer_name?.[0] || null,
    description: purposeText,
    imageUrl: media[0]?.proxyUrl ?? null,
    imageCount: media.length,
    ndcCodes,
    sourceUrl: `${DAILYMED_BASE}/dailymed/drugInfo.cfm?setid=${encodeURIComponent(setId)}`,
    sourceLabel: 'openFDA & NIH DailyMed',
  };
}

const DEFAULT_SYRUP_SEEDS = [
  'Robitussin',
  'DayQuil',
  'NyQuil',
  'Delsym',
  'Theraflu',
  'Mucinex',
  'Benadryl',
  'Zyrtec',
  'Children Tylenol',
  'Children Motrin',
];

const DEFAULT_TABLET_SEEDS = [
  'Tylenol Extra Strength',
  'Advil',
  'Claritin',
  'Zyrtec',
  'Aleve',
  'Prilosec',
  'Tums',
  'Mucinex',
  'Benadryl',
  'Motrin',
];

async function queryNdcByTerm(
  brandOrTerm: string,
  category: CategoryFilter,
  limit: number,
  skip: number,
  fieldScope: 'brand_or_generic' | 'generic_only' = 'brand_or_generic',
): Promise<{ records: RawNdcRecord[]; total: number }> {
  const formClause =
    category === 'syrups'
      ? '((dosage_form:SYRUP OR dosage_form:SOLUTION OR dosage_form:SUSPENSION OR dosage_form:LIQUID OR dosage_form:ELIXIR) NOT dosage_form:CAPSULE*)'
      : category === 'tablets'
        ? 'dosage_form:TABLET*'
        : '((dosage_form:SYRUP OR dosage_form:SOLUTION OR dosage_form:SUSPENSION OR dosage_form:LIQUID OR dosage_form:ELIXIR OR dosage_form:TABLET*) NOT dosage_form:CAPSULE*)';

  const cleanTerm = sanitizeAsciiOpenFdaTerm(brandOrTerm);
  const parts = ['product_type:"HUMAN OTC DRUG"', 'route:ORAL', formClause];
  if (cleanTerm) {
    const q = cleanTerm.includes(' ') ? `"${cleanTerm}"` : cleanTerm;
    if (fieldScope === 'generic_only') {
      parts.push(`generic_name:${q}`);
    } else {
      parts.push(`(brand_name:${q} OR generic_name:${q} OR labeler_name:${q})`);
    }
  } else if (brandOrTerm) {
    return { records: [], total: 0 };
  }
  const searchExpr = parts.join(' AND ');
  const url = `${OPENFDA_BASE}/drug/ndc.json?search=${encodeURIComponent(searchExpr)}&limit=${limit}&skip=${skip}`;

  const json = (await fetchJsonWithTimeout(url, 5500)) as {
    meta?: { results?: { total?: number } };
    results?: RawNdcRecord[];
  } | null;

  return {
    records: json?.results || [],
    total: json?.meta?.results?.total || 0,
  };
}

const SYMPTOM_OR_DISEASE_HINT_REGEX =
  /\b(pain|ache|headache|migraine|toothache|backache|fever|cough|cold|flu|sore|throat|stomach|acidity|reflux|gerd|heartburn|gastritis|allergy|allergic|sneeze|congestion|sinus|diarrhea|constipation|nausea|vomit|diabetes|hypertension|blood pressure|sugar|asthma|infection|uti|rash|itch|arthritis|joint|muscle|dard|sar|sir|pait|pet|bukhar|bukhaar|khansi|khaansi|galay|gala|kharash|zukam|zukaam|jism|badan|kamar|seene|chhati|saans|dast|qabz|jalan|ulti|matli|sujan|kharish|ilaj|dawai|mujhe|mere|mera|meri|kya|kaise|batao)\b/i;

function looksLikeDirectBrandOrDrug(query: string, lang: ChatLanguage): boolean {
  if (lang !== 'en') return false;
  if (SYMPTOM_OR_DISEASE_HINT_REGEX.test(query)) return false;
  const words = query.trim().split(/\s+/).filter(Boolean);
  return words.length >= 1 && words.length <= 3;
}

const SEARCH_INTENT_SCHEMA = {
  type: 'object',
  properties: {
    language: {
      type: 'string',
      enum: ['en', 'ur', 'roman-ur', 'hi'],
    },
    intent: {
      type: 'string',
      enum: ['brand_or_ingredient', 'symptom_or_pain', 'disease', 'emergency'],
    },
    otcApplicable: {
      type: 'boolean',
      description:
        'True ONLY if standard OTC syrups or tablets can help relieve this symptom or minor condition (headache, fever, cough, sore throat, acidity, mild allergy, mild muscle ache). False for emergencies and prescription-managed diseases like diabetes, hypertension, asthma, bacterial infections, or kidney/liver disease.',
    },
    otcIngredients: {
      type: 'array',
      items: { type: 'string' },
      description:
        '1 to 3 exact English US generic OTC ingredient names (e.g., ["Acetaminophen", "Ibuprofen"] for headache/fever; ["Dextromethorphan", "Guaifenesin"] for cough; ["Omeprazole", "Famotidine", "Calcium Carbonate"] for acidity/GERD; ["Cetirizine", "Loratadine", "Diphenhydramine"] for allergy; ["Benzocaine", "Menthol", "Acetaminophen"] for sore throat; ["Bismuth Subsalicylate", "Simethicone"] for upset stomach). Empty array [] if otcApplicable is false or intent is emergency.',
    },
    title: {
      type: 'string',
      description: 'Short clear condition/medicine heading in the user exact language.',
    },
    summary: {
      type: 'string',
      description:
        '2-3 sentences of educational guidance tailored specifically to this query in the exact same language as the user.',
    },
    treatmentOptions: {
      type: 'array',
      items: { type: 'string' },
      description:
        '3 to 4 distinct educational treatment & care options (mentioning available OTC forms like tablets, syrups, lozenges, or non-drug home care/doctor management, NEVER inventing doses or prescribing Rx drugs) in the user language.',
    },
    safetyWarnings: {
      type: 'array',
      items: { type: 'string' },
      description:
        '2 to 4 specific safety warnings and precautions (e.g., liver/stomach risks, allergy checks, children/pregnancy caution, no self-medication for chronic disease) in the user language.',
    },
    whenToSeeDoctor: {
      type: 'string',
      description: 'Clear 1-sentence guidance on when to see a doctor or pharmacist in the user language.',
    },
  },
  required: [
    'language',
    'intent',
    'otcApplicable',
    'otcIngredients',
    'title',
    'summary',
    'treatmentOptions',
    'safetyWarnings',
    'whenToSeeDoctor',
  ],
};

function fallbackInterpretSearch(rawQuery: string, lang: ChatLanguage): InterpretedSearch {
  const q = rawQuery.toLowerCase();
  const isEmergency =
    /\b(chest pain|seene mein dard|seena|chhati|saans|breathing|stroke|unconscious|suicide|bleeding)\b/i.test(q) ||
    /سینے|سانس|بے ہوش/.test(rawQuery);

  if (isEmergency) {
    const messages = {
      'roman-ur': {
        title: 'Fori Medical Emergency — Ghar Par Dawai Na Lein',
        summary:
          'Seene mein dard ya saans lene mein takleef aik khatarnak emergency ki nishani ho sakti hai. Is surat mein aam tablets ya syrups lene ke bajaye fori medical madad hasil karein.',
        treatmentOptions: [
          'Foran 1122 / 911 ya qareebi emergency hospital se rabta karein.',
          'Aaram se baith jayein aur kisi bhi qism ki jismani mehnat band kar dein.',
        ],
        safetyWarnings: [
          'Emergency alamaat mein khud se dawai ya painkiller lena khatarnak ho sakta hai.',
          'Waqt zaya kiye baghair hospital jayein.',
        ],
        whenToSeeDoctor: 'Abhi foran qareebi emergency department jayein ya ambulance bulayein.',
      },
      ur: {
        title: 'فوری طبی ایمرجنسی — خود سے دوا نہ لیں',
        summary:
          'سینے میں درد یا سانس لینے میں دشواری ایک سنگین طبی ایمرجنسی ہو سکتی ہے۔ ایسی حالت میں عام گولیاں یا شربت لینے کے بجائے فوری ہسپتال جائیں۔',
        treatmentOptions: [
          'فوری طور پر ایمرجنسی سروس (1122 / 911) پر کال کریں یا قریبی ہسپتال جائیں۔',
          'پرسکون رہیں اور آرام سے بیٹھ جائیں۔',
        ],
        safetyWarnings: [
          'ایمرجنسی علامات میں خود سے درد کی گولی یا دوا لینا خطرناک ہو سکتا ہے۔',
        ],
        whenToSeeDoctor: 'فوری طور پر قریبی ایمرجنسی وارڈ سے رجوع کریں۔',
      },
      hi: {
        title: 'तत्काल चिकित्सा आपातकाल',
        summary: 'सीने में दर्द या सांस लेने में कठिनाई गंभीर आपातकाल हो सकता है। तुरंत अस्पताल जाएं।',
        treatmentOptions: ['तुरंत आपातकालीन सेवा को कॉल करें या नजदीकी अस्पताल जाएं।'],
        safetyWarnings: ['आपातकालीन लक्षणों में बिना डॉक्टर के खुद से दवा न लें।'],
        whenToSeeDoctor: 'तुरंत नजदीकी इमरजेंसी विभाग में जाएं।',
      },
      en: {
        title: 'Urgent Medical Emergency',
        summary:
          'Chest pain or severe difficulty breathing can indicate a life-threatening emergency. Seek emergency medical care immediately rather than OTC products.',
        treatmentOptions: [
          'Call local emergency services (911 / 112) or go to the nearest emergency room right away.',
          'Stop physical exertion and sit calmly while awaiting help.',
        ],
        safetyWarnings: ['Do not delay emergency care by self-treating with OTC pain relievers.'],
        whenToSeeDoctor: 'Seek emergency medical care immediately.',
      },
    }[lang];

    return {
      language: lang,
      intent: 'emergency',
      otcIngredients: [],
      guidance: {
        language: lang,
        queryType: 'emergency',
        ...messages,
        isEmergency: true,
        otcApplicable: false,
      },
    };
  }

  if (/\b(diabetes|sugar|blood pressure|hypertension|bp|asthma)\b/i.test(q) || /شوگر|ذیابیطس|بلڈ پریشر|دمہ/.test(rawQuery)) {
    const isDiabetes = /\b(diabetes|sugar)\b/i.test(q) || /شوگر|ذیابیطس/.test(rawQuery);
    const messages =
      lang === 'roman-ur'
        ? {
            title: isDiabetes
              ? 'Diabetes (Sugar) — Doctor ke Mashware se Ilaj Zaroori Hai'
              : 'Chronic Bimari — Doctor ki Hidayat Zaroori Hai',
            summary: isDiabetes
              ? 'Diabetes ka ilaj aam OTC syrups ya baghair nuskhe ki goliyon se nahi hota. Is ke liye doctor ke tajweez karda ilaj, blood sugar check aur parhez zaroori hota hai.'
              : 'Is condition ka sahi ilaj sirf doctor ke mashware aur tajweez karda dawaiyon se hota hai.',
            treatmentOptions: [
              'Qualified doctor ya specialist se apni condition ke mutabiq proper prescription plan banwayein.',
              'Ghiza mein sugar aur meethay mashroobat kam rakhein aur rozana halki walk karein.',
              'Agar kisi aur masle (jaise khansi ya bukhar) ke liye OTC syrup lena ho to sugar-free label zaroor check karein.',
            ],
            safetyWarnings: [
              'Baghair doctor ke mashware ke koi bhi sugar ya blood pressure ki goli shuru ya band na karein.',
              'Bohat se aam cough syrups mein sugar hoti hai, is liye pharmacist se pooch kar istemal karein.',
            ],
            whenToSeeDoctor:
              'Sugar level baar baar zyada ya bohat kam hone par foran doctor se rabta karein.',
          }
        : lang === 'ur'
          ? {
              title: isDiabetes ? 'ذیابیطس (شوگر) — ڈاکٹر کے مشورے سے علاج ضروری ہے' : 'دائمی مرض — طبی معائنہ ضروری ہے',
              summary:
                'ذیابیطس کا علاج عام اوور دی کاؤنٹر (OTC) گولیوں یا شربت سے نہیں ہوتا۔ اس کے لیے ڈاکٹر کے تجویز کردہ علاج، باقاعدہ شوگر ٹیسٹ اور متوازن غذا ضروری ہے۔',
              treatmentOptions: [
                'مستند ڈاکٹر سے اپنی حالت کے مطابق باقاعدہ علاج اور ادویات کا مشورہ لیں۔',
                'میٹھے مشروبات اور زیادہ شکر والی غذا سے پرہیز کریں اور روزانہ ہلکی چہل قدمی کریں۔',
              ],
              safetyWarnings: [
                'ڈاکٹر کے مشورے کے بغیر کوئی بھی دوا شروع یا بند نہ کریں۔',
                'عام کھانسی کے شربتوں میں شکر ہو سکتی ہے، اس لیے فارماسسٹ سے ضرور پوچھیں۔',
              ],
              whenToSeeDoctor: 'اگر شوگر لیول مسلسل زیادہ یا غیر معمولی کم ہو تو فوراً ڈاکٹر سے رجوع کریں۔',
            }
          : {
              title: isDiabetes
                ? 'Diabetes Management — Prescription & Clinician Care Required'
                : 'Clinician-Managed Condition — OTC Products Are Not a Treatment',
              summary: isDiabetes
                ? 'Diabetes cannot be treated with over-the-counter tablets or syrups. Safe blood glucose management requires a clinician-prescribed care plan, regular monitoring, nutrition, and physical activity.'
                : 'This condition requires diagnosis and prescription management by a qualified healthcare professional rather than over-the-counter medicines.',
              treatmentOptions: [
                'Schedule a medical evaluation for individualized testing and clinician-prescribed therapy.',
                'Follow balanced nutrition, hydration, and regular monitoring recommended by your doctor.',
                'If selecting an OTC cough or pain product for an unrelated minor symptom, ask a pharmacist to check for sugar or interacting ingredients.',
              ],
              safetyWarnings: [
                'Never start, stop, or adjust prescription diabetes or blood pressure medicines without clinician guidance.',
                'Many liquid OTC syrups contain added sugars or decongestants that require caution.',
              ],
              whenToSeeDoctor:
                'Contact a doctor promptly for persistent high readings, dizziness, confusion, or non-healing wounds.',
            };

    return {
      language: lang,
      intent: 'disease',
      otcIngredients: [],
      guidance: {
        language: lang,
        queryType: 'disease',
        ...messages,
        isEmergency: false,
        otcApplicable: false,
      },
    };
  }

  if (/\b(sar|sir|headache|migraine|dard|toothache|back|body|jism|bukhar|fever)\b/i.test(q) || /سر|بخار|درد/.test(rawQuery)) {
    const isFever = /\b(bukhar|fever)\b/i.test(q) || /بخار/.test(rawQuery);
    const messages =
      lang === 'roman-ur'
        ? {
            title: isFever
              ? 'Bukhar (Fever) ke liye OTC Maloomat aur Care'
              : 'Sar Dard (Headache) aur Dard ke liye OTC Maloomat',
            summary: isFever
              ? 'Halke bukhar mein aaram, paani aur aam OTC fever-reducing tablets ya syrups (jaise Paracetamol ya Ibuprofen) madadgar ho sakte hain. Sahi dose hamesha product label ya pharmacist se pooch kar lein.'
              : 'Aam sar dard aksar thakawat, stress ya paani ki kami se hota hai. Is ke liye aam OTC tablets (jaise Paracetamol ya Ibuprofen), aaram aur paani peena madadgar ho sakta hai.',
            treatmentOptions: [
              'Available OTC Tablets / Syrups: Paracetamol (Acetaminophen) ya Ibuprofen (adult tablets aur pediatric liquid suspensions).',
              'Pur-sukoon, kam roshni wale kamre mein aaram karein aur paani ya ORS zyada piyen.',
              'Mathe ya gardan par thandi ya halki garam patti rakhne se aaram mil sakta hai.',
            ],
            safetyWarnings: [
              'Paracetamol lete waqt liver ki sehat aur rozana ki had ka khayal rakhein; aik sath do products mein same ingredient na lein.',
              'Ibuprofen (NSAID) khali pait na lein; pait ke ulcer, gurday ke masle ya hamal ke aakhri mahinon mein doctor se poochein.',
            ],
            whenToSeeDoctor:
              'Agar tez bukhar 3 din se zyada rahe, ya sar dard achanak bohat shadeed ho aur gardan mein akrao ya chakkar aayein to foran doctor se milein.',
          }
        : lang === 'ur'
          ? {
              title: isFever ? 'بخار کے لیے ادویات اور احتیاطی معلومات' : 'سر درد کے لیے ادویات اور احتیاطی معلومات',
              summary: isFever
                ? 'ہلکے بخار میں آرام، پانی کی وافر مقدار اور عام اوور دی کاؤنٹر (OTC) گولیاں یا شربت (جیسے پیراسیٹامول یا آئبوپروفین) مددگار ہو سکتے ہیں۔'
                : 'عام سر درد تھکاوٹ، تناؤ یا پانی کی کمی کی وجہ سے ہو سکتا ہے۔ آرام، پانی پینے اور عام OTC درد کی گولیوں سے وقتی افاقہ مل سکتا ہے۔',
              treatmentOptions: [
                'دستیاب OTC گولیاں / شربت: پیراسیٹامول (Acetaminophen) یا آئبوپروفین (Ibuprofen)۔',
                'پانی وافر مقدار میں پئیں اور پرسکون ماحول میں آرام کریں۔',
              ],
              safetyWarnings: [
                'جگر یا معدے کے امراض کی صورت میں دوا استعمال کرنے سے پہلے ڈاکٹر یا فارماسسٹ سے مشورہ کریں۔',
                'بچوں کو صرف ان کے وزن اور لیبل کی ہدایت کے مطابق پیڈیاٹرک شربت دیں۔',
              ],
              whenToSeeDoctor: 'اگر بخار 3 دن سے زیادہ رہے یا درد شدید ہو تو فوراً ڈاکٹر سے رجوع کریں۔',
            }
          : {
              title: isFever ? 'Fever Relief — OTC Options & Safety Care' : 'Headache & Pain Relief — OTC Tablets & Care',
              summary:
                'Common OTC pain and fever relievers include acetaminophen (paracetamol) and ibuprofen tablets or oral suspensions. Always check the product label for active ingredients and ask a pharmacist if you take other medications.',
              treatmentOptions: [
                'OTC Tablets & Liquid Options: Acetaminophen (Paracetamol) or NSAIDs such as Ibuprofen or Naproxen.',
                'Rest in a quiet, comfortable space and drink plenty of water or oral hydration fluids.',
                'Apply a cool compress to the forehead for tension or migraine-related headaches.',
              ],
              safetyWarnings: [
                'Avoid combining multiple products containing acetaminophen to protect your liver.',
                'Take ibuprofen with food; avoid NSAIDs if you have stomach ulcers, severe kidney disease, or late pregnancy unless advised by a doctor.',
              ],
              whenToSeeDoctor:
                'Seek prompt medical care for sudden severe ("thunderclap") headaches, high fever lasting over 3 days, neck stiffness, or confusion.',
            };

    return {
      language: lang,
      intent: 'symptom_or_pain',
      otcIngredients: ['Acetaminophen', 'Ibuprofen'],
      guidance: {
        language: lang,
        queryType: 'symptom_or_pain',
        ...messages,
        isEmergency: false,
        otcApplicable: true,
      },
    };
  }

  if (/\b(khansi|cough|galay|gala|kharash|throat|zukam|cold|flu)\b/i.test(q) || /کھانسی|گلے|نزلہ|زکام/.test(rawQuery)) {
    const messages =
      lang === 'ur'
        ? {
            title: 'کھانسی اور گلے کی تکلیف کے لیے ادویات اور دیکھ بھال',
            summary:
              'کھانسی یا گلے کی خراش عام طور پر وائرل انفیکشن، الرجی یا خشکی کی وجہ سے ہوتی ہے۔ نیچے دیے گئے OTC کھانسی کے شربت اور گولیاں علامات میں وقتی آرام دے سکتی ہیں۔',
            treatmentOptions: [
              'دستیاب OTC شربت اور گولیاں: ڈیکسٹرومیتھورفن (خشک کھانسی کے لیے) اور گوائیفینیسین (بلغم پتلا کرنے کے لیے)۔',
              'نیم گرم نمکین پانی سے غرارے کریں اور گرم مشروبات (چائے، سوپ، شہد) استعمال کریں۔',
            ],
            safetyWarnings: [
              'بلند فشار خون (ہائی بلڈ پریشر) یا ذیابیطس کے مریض ڈی کنجیسٹنٹ یا میٹھے شربت لینے سے پہلے فارماسسٹ سے پوچھیں۔',
              'بغیر ڈاکٹر کے مشورے کے اینٹی بائیوٹک استعمال نہ کریں۔',
            ],
            whenToSeeDoctor: 'اگر کھانسی 2 ہفتوں سے زیادہ رہے، تیز بخار ہو یا سانس لینے میں مشکل ہو تو ڈاکٹر سے رجوع کریں۔',
          }
        : lang === 'roman-ur'
          ? {
              title: 'Khansi aur Galay ki Takleef — OTC Syrups aur Care',
              summary:
                'Khansi aur galay mein dard aksar viral infection, nazla zukam ya allergy ki wajah se hota hai. Is ke liye cough syrups (jaise Dextromethorphan ya Guaifenesin), garam namak ke gharare aur lozenges madadgar ho sakte hain.',
              treatmentOptions: [
                'OTC Syrups / Tablets: Dextromethorphan (khushk khansi ke liye) ya Guaifenesin (balgham nikalne ke liye).',
                'Neem garam namak wale paani se gharare karein aur garam mashroobat piyen.',
              ],
              safetyWarnings: [
                'High blood pressure ya sugar ke mareez syrup lene se pehle label aur pharmacist se zaroor check karein.',
                'Baghair doctor ke mashware ke antibiotics na lein.',
              ],
              whenToSeeDoctor:
                'Agar tez bukhar, saans ki takleef ya 2 haftay se zyada khansi rahe to doctor se milna zaroori hai.',
            }
          : {
              title: 'Cough & Throat Relief — OTC Syrups & Care',
              summary:
                'Cough and throat irritation are commonly caused by viral colds or allergies. OTC cough syrups with dextromethorphan or guaifenesin can help calm coughs or thin mucus.',
              treatmentOptions: [
                'OTC Cough Syrups & Tablets: Dextromethorphan (cough suppressant) and Guaifenesin (expectorant).',
                'Gargle with warm salt water, stay hydrated, and use soothing lozenges.',
              ],
              safetyWarnings: [
                'Check labels carefully if you have high blood pressure or diabetes, and consult a pharmacist for children.',
              ],
              whenToSeeDoctor:
                'See a clinician if cough lasts over 2–3 weeks or occurs with high fever or shortness of breath.',
            };

    return {
      language: lang,
      intent: 'symptom_or_pain',
      otcIngredients: ['Dextromethorphan', 'Guaifenesin'],
      guidance: {
        language: lang,
        queryType: 'symptom_or_pain',
        ...messages,
        isEmergency: false,
        otcApplicable: true,
      },
    };
  }

  if (/\b(reflux|gerd|acidity|heartburn|stomach|pait|pet|gastritis|gas|jalan)\b/i.test(q) || /معدہ|پیٹ|تیزابیت|جلن/.test(rawQuery)) {
    const messages =
      lang === 'roman-ur'
        ? {
            title: 'Pait Dard aur Tezabiyat (Acid Reflux) — OTC Options',
            summary:
              'Pait mein jalan ya tezabiyat ke liye aam OTC antacids (Calcium Carbonate) ya acid reducers (Omeprazole, Famotidine) istemal kiye ja sakte hain.',
            treatmentOptions: [
              'OTC Antacid & Acid Reducer Tablets: Calcium Carbonate, Famotidine, ya Omeprazole.',
              'Thoda thoda aur halka khana khayen, mirch masalay aur tali hui cheezon se parhez karein.',
            ],
            safetyWarnings: [
              'Khane ke foran baad na letein aur musalsal 2 haftay se zyada bina doctor mashware ke acid medicines na lein.',
            ],
            whenToSeeDoctor:
              'Agar pait mein shadeed dard, ulti mein khoon ya kaala paikhana aaye to foran doctor se milein.',
          }
        : lang === 'ur'
          ? {
              title: 'معدے کی تیزابیت اور پیٹ درد کے لیے معلومات',
              summary:
                'تیزابیت اور سینے کی جلن کے لیے عام اینٹاسڈ (Calcium Carbonate) یا تیزاب کم کرنے والی OTC گولیاں (Omeprazole / Famotidine) مددگار ہو سکتی ہیں۔',
              treatmentOptions: [
                'دستیاب OTC گولیاں: Calcium Carbonate، Famotidine یا Omeprazole۔',
                'تلی ہوئی اور مرچ مصالحے والی غذا سے پرہیز کریں۔',
              ],
              safetyWarnings: ['دو ہفتوں سے زیادہ مسلسل استعمال سے پہلے ڈاکٹر سے مشورہ کریں۔'],
              whenToSeeDoctor: 'شدید پیٹ درد، مسلسل الٹی یا سیاہ پاخانے کی صورت میں فوری ڈاکٹر سے رجوع کریں۔',
            }
          : {
              title: 'Acid Reflux & Heartburn — OTC Antacids & Acid Reducers',
              summary:
                'Occasional heartburn and acid reflux are commonly managed with fast-acting OTC antacids (calcium carbonate) or acid reducers (famotidine, omeprazole) alongside meal adjustments.',
              treatmentOptions: [
                'OTC Tablets & Chewables: Calcium Carbonate antacids, Famotidine (H2 blocker), or Omeprazole (PPI).',
                'Eat smaller meals, limit spicy/acidic foods, and avoid lying down within 3 hours of eating.',
              ],
              safetyWarnings: [
                'Do not use daily acid reducers beyond 14 days without consulting a physician.',
              ],
              whenToSeeDoctor:
                'Seek medical evaluation for trouble swallowing, unintended weight loss, black stools, or severe abdominal pain.',
            };

    return {
      language: lang,
      intent: 'disease',
      otcIngredients: ['Omeprazole', 'Famotidine', 'Calcium Carbonate'],
      guidance: {
        language: lang,
        queryType: 'disease',
        ...messages,
        isEmergency: false,
        otcApplicable: true,
      },
    };
  }

  return {
    language: lang,
    intent: 'symptom_or_pain',
    otcIngredients: ['Acetaminophen'],
    guidance: {
      language: lang,
      queryType: 'symptom_or_pain',
      title: lang === 'roman-ur' ? 'Sehat aur OTC Dawai ki Maloomat' : lang === 'ur' ? 'صحت اور ادویات کی معلومات' : 'Educational Medicine Guidance',
      summary:
        lang === 'roman-ur'
          ? 'Aap ki search ke mutabiq baraye meherbani makhsoos alaamat ya dawai ka naam likhein taake behtar maloomat dikhayi ja sakein. Hamesha doctor ya pharmacist se mashwara karein.'
          : lang === 'ur'
            ? 'برائے مہربانی واضح علامت، بیماری یا دوا کا نام لکھیں تاکہ درست تعلیمی معلومات دکھائی جا سکیں۔'
            : 'Consult a licensed pharmacist or doctor to confirm the right over-the-counter option for your specific condition.',
      treatmentOptions: [
        lang === 'roman-ur'
          ? 'Makhsoos alaamat (jaise sar dard, bukhar, khansi, tezabiyat) ya brand naam se search karein.'
          : lang === 'ur'
            ? 'مخصوص علامت یا دوا کے نام سے تلاش کریں۔'
            : 'Search by a specific symptom, pain area, or OTC brand/ingredient.',
      ],
      safetyWarnings: [
        lang === 'roman-ur'
          ? 'Bina doctor ya pharmacist ke mashware ke koi dawai shuru na karein.'
          : lang === 'ur'
            ? 'ڈاکٹر یا فارماسسٹ کے مشورے کے بغیر دوا استعمال نہ کریں۔'
            : 'Always verify active ingredients and warnings on the physical product label.',
      ],
      whenToSeeDoctor:
        lang === 'roman-ur'
          ? 'Agar takleef barh rahi ho to qareebi doctor se rabta karein.'
          : lang === 'ur'
            ? 'علامات برقرار رہنے کی صورت میں ڈاکٹر سے مشورہ کریں۔'
            : 'Consult a healthcare professional if symptoms persist or worsen.',
      isEmergency: false,
      otcApplicable: true,
    },
  };
}

async function interpretMedicineSearch(rawQuery: string): Promise<InterpretedSearch> {
  const lang = detectChatLanguage(rawQuery);
  const cacheKey = `${lang}|${rawQuery.toLowerCase().trim()}`;
  const cached = getCached(searchIntentCache, cacheKey);
  if (cached) return cached;

  const ai = getGeminiClient();
  if (!ai) {
    const fb = fallbackInterpretSearch(rawQuery, lang);
    setCached(searchIntentCache, cacheKey, fb, ITEM_TTL_MS);
    return fb;
  }

  try {
    const langRule =
      lang === 'ur'
        ? 'Write title, summary, treatmentOptions, safetyWarnings, and whenToSeeDoctor strictly in natural URDU SCRIPT (اردو). Only keep otcIngredients in standard English generic names for FDA database lookup.'
        : lang === 'roman-ur'
          ? 'Write title, summary, treatmentOptions, safetyWarnings, and whenToSeeDoctor strictly in natural ROMAN URDU (Latin letters, e.g., "Sar dard ke liye..."). Only keep otcIngredients in standard English generic names for FDA database lookup.'
          : lang === 'hi'
            ? 'Write title, summary, treatmentOptions, safetyWarnings, and whenToSeeDoctor strictly in HINDI (Devanagari). Only keep otcIngredients in standard English generic names for FDA database lookup.'
            : 'Write title, summary, treatmentOptions, safetyWarnings, and whenToSeeDoctor in clear ENGLISH.';

    const interaction = await withTimeout(
      ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: `User searched the Medicine Discovery catalogue for: "${rawQuery}"`,
        system_instruction: [
          'You are a clinical OTC pharmacy catalog query interpreter.',
          langRule,
          'CRITICAL RULES:',
          '- Match the exact condition, pain, symptom, or brand the user asked about. Give DISTINCT, accurate OTC ingredients specific to that condition:',
          '  * Headache / migraine / fever / body ache -> ["Acetaminophen", "Ibuprofen", "Naproxen"]',
          '  * Cough -> ["Dextromethorphan", "Guaifenesin"]',
          '  * Nasal allergy / sneezing / hives -> ["Cetirizine", "Loratadine", "Diphenhydramine"]',
          '  * Acid reflux / heartburn / GERD / stomach acidity -> ["Omeprazole", "Famotidine", "Calcium Carbonate"]',
          '  * Upset stomach / nausea / mild diarrhea -> ["Bismuth Subsalicylate", "Loperamide", "Simethicone"]',
          '  * Sore throat -> ["Benzocaine", "Menthol", "Acetaminophen"]',
          '  * Congestion / sinus -> ["Phenylephrine", "Oxymetazoline", "Guaifenesin"]',
          '- NEVER recommend prescription drugs, antibiotics, or personalized dosages.',
          '- If the query is an emergency (chest pain, severe breathing trouble, stroke, fainting), set intent="emergency", otcApplicable=false, otcIngredients=[].',
          '- If the query is a prescription-managed disease (diabetes, hypertension, high blood pressure, asthma, thyroid, kidney/liver disease, infections requiring antibiotics), set intent="disease", otcApplicable=false, otcIngredients=[] and explain clearly in the user language why clinician care/prescription management is required.',
        ].join('\n'),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: SEARCH_INTENT_SCHEMA,
        },
        store: false,
      }),
      11000,
      'search-intent',
    );

    const rawText = extractInteractionText(interaction);
    const parsed = safeParseJsonObject(rawText) as {
      language?: ChatLanguage;
      intent?: InterpretedSearch['intent'];
      otcApplicable?: boolean;
      otcIngredients?: string[];
      title?: string;
      summary?: string;
      treatmentOptions?: string[];
      safetyWarnings?: string[];
      whenToSeeDoctor?: string;
    } | null;
    if (!parsed) throw new Error('Invalid or empty interpreter JSON response');

    const resolvedLang = lang !== 'en' ? lang : (parsed.language || 'en');
    const intent = parsed.intent || 'symptom_or_pain';
    const isEmergency = intent === 'emergency';
    const otcApplicable = !isEmergency && Boolean(parsed.otcApplicable);
    const ingredients = otcApplicable && Array.isArray(parsed.otcIngredients)
      ? parsed.otcIngredients
          .map((x) => sanitizeAsciiOpenFdaTerm(String(x || '')))
          .filter((x) => x.length >= 3)
          .slice(0, 3)
      : [];

    const result: InterpretedSearch = {
      language: resolvedLang,
      intent,
      otcIngredients: ingredients,
      guidance: {
        language: resolvedLang,
        queryType: intent,
        title: String(parsed.title || rawQuery).trim(),
        summary: String(parsed.summary || '').trim(),
        treatmentOptions: Array.isArray(parsed.treatmentOptions)
          ? parsed.treatmentOptions.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 5)
          : [],
        safetyWarnings: Array.isArray(parsed.safetyWarnings)
          ? parsed.safetyWarnings.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 5)
          : [],
        whenToSeeDoctor: String(parsed.whenToSeeDoctor || '').trim(),
        isEmergency,
        otcApplicable,
      },
    };

    setCached(searchIntentCache, cacheKey, result, ITEM_TTL_MS);
    return result;
  } catch {
    const fb = fallbackInterpretSearch(rawQuery, lang);
    setCached(searchIntentCache, cacheKey, fb, 5 * 60 * 1000);
    return fb;
  }
}

function deduplicateRecords(records: RawNdcRecord[]): RawNdcRecord[] {
  const seenSetIds = new Set<string>();
  const seenNames = new Set<string>();
  const out: RawNdcRecord[] = [];
  for (const r of records) {
    const sid = r.openfda?.spl_set_id?.[0];
    if (!sid || !UUID_REGEX.test(sid)) continue;
    if (!classifyForm(r.dosage_form)) continue;
    if (seenSetIds.has(sid)) continue;
    const normName = (r.brand_name || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 32);
    if (normName && seenNames.has(normName)) continue;
    seenSetIds.add(sid);
    if (normName) seenNames.add(normName);
    out.push(r);
  }
  return out;
}

function buildLanguageInstruction(lang: ChatLanguage): string {
  switch (lang) {
    case 'ur':
      return 'STRICT LANGUAGE RULE: The user wrote in URDU SCRIPT (اردو). You MUST write your ENTIRE reply, every card title, explanation, list item, medicine detail, and follow-up question in natural, clear, empathetic URDU SCRIPT (اردو). Never reply in English, Roman Urdu, or Hindi. Only standard international generic medicine ingredient names may appear in parentheses if helpful.';
    case 'roman-ur':
      return 'STRICT LANGUAGE RULE: The user wrote in ROMAN URDU (Urdu written in English/Latin letters, e.g., "Mujhe bukhar hai"). You MUST write your ENTIRE reply, every card title, explanation, list item, medicine detail, and follow-up question in natural, warm, clear ROMAN URDU using ONLY Latin letters (e.g., "Bukhar ki aam wajuhaat...", "Paani zyada piyen..."). NEVER reply in Urdu script, NEVER reply in Hindi/Devanagari, and NEVER reply in pure English sentences. Keep only common medical terms like diabetes, paracetamol, ORS, syrup, tablet naturally inside Roman Urdu sentences.';
    case 'hi':
      return 'STRICT LANGUAGE RULE: The user wrote in HINDI (हिन्दी Devanagari script). You MUST write your ENTIRE reply, every card title, explanation, list item, medicine detail, and follow-up question in natural, clear, empathetic HINDI (Devanagari script). Never reply in Urdu script, Roman Urdu, or English.';
    default:
      return 'STRICT LANGUAGE RULE: The user wrote in ENGLISH. You MUST write your ENTIRE reply, every card title, explanation, list item, medicine detail, and follow-up question in clear, warm, easy-to-understand ENGLISH.';
  }
}

const CHAT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    language: {
      type: 'string',
      enum: ['en', 'ur', 'roman-ur', 'hi'],
      description: 'Detected user language code matching the reply language.',
    },
    reply: {
      type: 'string',
      description: 'Direct, conversational, condition-specific answer addressing the user message directly in the exact detected language. For follow-up turns, reference the prior conversation naturally.',
    },
    isEmergency: {
      type: 'boolean',
      description: 'True only if message describes urgent red-flag emergency symptoms (e.g., chest pain, severe breathing difficulty, stroke signs, fainting, severe bleeding, suicidal thoughts, severe allergic swelling).',
    },
    isOffTopic: {
      type: 'boolean',
      description: 'True if the question is completely unrelated to health, medicine, symptoms, nutrition, wellness, or mental health.',
    },
    card: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Specific condition/symptom title in the user language (empty string if off-topic).' },
        explanation: { type: 'string', description: 'Clear educational explanation specific to the exact question (empty string if off-topic).' },
        causes: { type: 'array', items: { type: 'string' }, description: '2 to 5 specific possible causes.' },
        symptoms: { type: 'array', items: { type: 'string' }, description: '2 to 5 related common symptoms.' },
        warningSigns: { type: 'array', items: { type: 'string' }, description: '2 to 4 red-flag warning signs requiring urgent medical care.' },
        homeCare: { type: 'array', items: { type: 'string' }, description: '3 to 5 evidence-based safe home-care steps.' },
        treatments: { type: 'array', items: { type: 'string' }, description: 'General medical evaluation or treatment approaches (never prescribe prescription drugs or antibiotics without a clinician).' },
        medicinesInfo: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Generic OTC ingredient or medicine class name (e.g. Paracetamol / Acetaminophen, Cetirizine, ORS, Hydrocortisone cream).' },
              form: { type: 'string', description: 'Available form (Tablet, Syrup, Cream, Gel, Lozenges, Oral solution, etc.) in user language.' },
              uses: { type: 'string', description: 'What this OTC option is commonly used for (NO dosage amounts!).' },
              sideEffects: { type: 'string', description: 'Common side effects.' },
              precautions: { type: 'string', description: 'Important precautions/who should avoid (children, pregnancy, liver/kidney, allergies, pharmacist advice).' },
            },
            required: ['name', 'form', 'uses', 'sideEffects', 'precautions'],
          },
          description: '0 to 3 relevant verified OTC medicine information items (empty array if not relevant). Never invent doses or prescribe Rx medicines/antibiotics.',
        },
        prevention: { type: 'array', items: { type: 'string' }, description: '2 to 3 prevention tips.' },
        whenToDoctor: { type: 'array', items: { type: 'string' }, description: '2 to 3 clear criteria for when to see a doctor.' },
      },
      required: ['name', 'explanation', 'causes', 'symptoms', 'warningSigns', 'homeCare', 'treatments', 'medicinesInfo', 'prevention', 'whenToDoctor'],
    },
    followUpQuestions: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 3 short, natural follow-up questions in the exact same language (e.g., asking duration, severity, fever/associated symptoms).',
    },
  },
  required: ['language', 'reply', 'isEmergency', 'isOffTopic', 'card', 'followUpQuestions'],
};

interface IncomingHistoryItem {
  sender?: unknown;
  text?: unknown;
}

interface IncomingProfile {
  age?: unknown;
  gender?: unknown;
  allergies?: unknown;
  existingConditions?: unknown;
  currentMedications?: unknown;
}

export function createApiApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Normalize Vercel rewrite paths (e.g. /api/index?__path=chat -> /api/chat) before Express parses req.path/req.query
  app.use((req, _res, next) => {
    try {
      const parsedUrl = new URL(req.url, 'http://localhost');
      if (
        (parsedUrl.pathname === '/api/index' ||
          parsedUrl.pathname === '/api/index.ts' ||
          parsedUrl.pathname === '/api' ||
          parsedUrl.pathname === '/') &&
        parsedUrl.searchParams.has('__path')
      ) {
        const rawSubPath = (parsedUrl.searchParams.get('__path') || '')
          .replace(/^\/+/, '')
          .replace(/^api\/+/, '');
        parsedUrl.searchParams.delete('__path');
        const qs = parsedUrl.searchParams.toString();
        delete (req as unknown as { _parsedUrl?: unknown })._parsedUrl;
        req.url = rawSubPath ? `/api/${rawSubPath}${qs ? `?${qs}` : ''}` : `/api${qs ? `?${qs}` : ''}`;
      }
    } catch {
      // Preserve original req.url on malformed URLs
    }
    next();
  });

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
  const jsonBodyParser = express.json({ limit: '100kb' });
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Vercel Node runtime may pre-parse req.body (even as {}) and consume the stream before invoking Express
    if (req.body !== undefined && req.body !== null && typeof req.body === 'object') {
      next();
      return;
    }
    if (typeof req.body === 'string') {
      const trimmed = req.body.trim();
      if (!trimmed) {
        req.body = {};
        next();
        return;
      }
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          req.body = JSON.parse(trimmed);
          next();
          return;
        } catch {
          res.status(400).json({ error: 'Invalid JSON request body.' });
          return;
        }
      }
    }
    if (req.readableEnded) {
      req.body = req.body ?? {};
      next();
      return;
    }
    jsonBodyParser(req, res, next);
  });
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      if (req.path.startsWith('/api/')) {
        res.status(400).json({ error: 'Invalid JSON request body.' });
        return;
      }
    }
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
      if (req.path.startsWith('/api/')) {
        res.status(413).json({ error: 'Request payload is too large.' });
        return;
      }
    }
    next(err);
  });

  app.get(['/api', '/api/index', '/api/health'], (_req: Request, res: Response) => {
    const resolvedKey = resolveGeminiApiKey();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      service: 'MediPulse AI API',
      geminiConfigured: Boolean(resolvedKey),
      keyEnvVar: resolvedKey?.source ?? null,
      vercel: Boolean(process.env.VERCEL),
      region: process.env.VERCEL_REGION || null,
    });
  });

  app.get('/api/medicines', async (req: Request, res: Response) => {
    try {
      const rawCat = String(req.query.category || 'all').toLowerCase();
      const category: CategoryFilter =
        rawCat === 'syrups' ? 'syrups' : rawCat === 'tablets' ? 'tablets' : 'all';
      const q = sanitizeSearchTerm(req.query.q);
      const limit = Math.min(Math.max(Number.parseInt(String(req.query.limit || '12'), 10) || 12, 1), 20);
      const skip = Math.min(Math.max(Number.parseInt(String(req.query.skip || '0'), 10) || 0, 0), 200);

      const cacheKey = `${category}|${q.toLowerCase()}|${limit}|${skip}`;
      const cached = getCached(listCache, cacheKey);
      if (cached) {
        res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600');
        res.json(cached);
        return;
      }

      let rawRecords: RawNdcRecord[] = [];
      let total = 0;
      let guidance: MedicineSearchGuidance | null = null;
      let matchedIngredients: string[] = [];

      if (!q && skip === 0) {
        const seeds =
          category === 'syrups'
            ? DEFAULT_SYRUP_SEEDS.map((s) => ({ term: s, cat: 'syrups' as const }))
            : category === 'tablets'
              ? DEFAULT_TABLET_SEEDS.map((s) => ({ term: s, cat: 'tablets' as const }))
              : [
                  ...DEFAULT_SYRUP_SEEDS.slice(0, 6).map((s) => ({ term: s, cat: 'syrups' as const })),
                  ...DEFAULT_TABLET_SEEDS.slice(0, 6).map((s) => ({ term: s, cat: 'tablets' as const })),
                ];

        const results = await Promise.all(
          seeds.map((seed) =>
            queryNdcByTerm(seed.term, seed.cat, 4, 0).catch(() => ({ records: [] as RawNdcRecord[], total: 0 })),
          ),
        );

        for (const r of results) {
          const picked = r.records.find((rec) => rec.openfda?.spl_set_id?.[0] && classifyForm(rec.dosage_form));
          if (picked) rawRecords.push(picked);
          else if (r.records[0]) rawRecords.push(r.records[0]);
        }

        if (category === 'all') {
          const syrups = rawRecords.filter((r) => classifyForm(r.dosage_form) === 'Syrups');
          const tablets = rawRecords.filter((r) => classifyForm(r.dosage_form) === 'Tablets');
          const interleaved: RawNdcRecord[] = [];
          const maxLen = Math.max(syrups.length, tablets.length);
          for (let i = 0; i < maxLen; i++) {
            if (syrups[i]) interleaved.push(syrups[i]);
            if (tablets[i]) interleaved.push(tablets[i]);
          }
          rawRecords = interleaved;
        }

        total = 120;
      } else {
        const queryLang = detectChatLanguage(q);
        let directUsed = false;

        if (q && looksLikeDirectBrandOrDrug(q, queryLang)) {
          const fetchLimit = Math.min(limit * 3, 50);
          const directData = await queryNdcByTerm(q, category, fetchLimit, skip, 'brand_or_generic');
          if (directData.records.length > 0) {
            rawRecords = directData.records;
            total = directData.total;
            directUsed = true;
          }
        }

        if (!directUsed && q) {
          const interpreted = await interpretMedicineSearch(q);
          guidance = interpreted.guidance;
          matchedIngredients = interpreted.otcIngredients;

          if (interpreted.otcIngredients.length > 0) {
            const perIng = Math.max(4, Math.ceil((limit * 2) / interpreted.otcIngredients.length));
            const ingSkip = Math.floor(skip / Math.max(1, interpreted.otcIngredients.length));
            const batches = await Promise.all(
              interpreted.otcIngredients.map((ing) =>
                queryNdcByTerm(ing, category, perIng, ingSkip, 'generic_only').catch(() => ({
                  records: [] as RawNdcRecord[],
                  total: 0,
                })),
              ),
            );

            const maxRows = Math.max(...batches.map((b) => b.records.length), 0);
            for (let i = 0; i < maxRows; i++) {
              for (const b of batches) {
                if (b.records[i]) rawRecords.push(b.records[i]);
              }
            }
            total = batches.reduce((acc, b) => acc + b.total, 0);
          } else if (interpreted.intent === 'brand_or_ingredient') {
            const directData = await queryNdcByTerm(q, category, Math.min(limit * 3, 50), skip);
            rawRecords = directData.records;
            total = directData.total;
          }
        } else if (!q) {
          const fetchLimit = Math.min(limit * 3, 50);
          const data = await queryNdcByTerm('', category, fetchLimit, skip);
          rawRecords = data.records;
          total = data.total;
        }
      }

      const deduped = deduplicateRecords(rawRecords).slice(0, limit);
      const hydrated = (await Promise.all(deduped.map((r) => hydrateNdcRecord(r)))).filter(
        (p): p is MedicineProduct => p !== null,
      );

      hydrated.sort((a, b) => Number(Boolean(b.imageUrl)) - Number(Boolean(a.imageUrl)));

      const payload: ListCachePayload = {
        products: hydrated,
        total,
        hasMore: q
          ? matchedIngredients.length === 0 && Boolean(guidance && !guidance.otcApplicable)
            ? false
            : skip + limit < Math.min(total, 200)
          : skip + limit < 80,
        category,
        query: q,
        source: 'openFDA Human OTC Drug Label & NIH DailyMed REST API v2',
        guidance,
        matchedIngredients,
      };

      setCached(listCache, cacheKey, payload, LIST_TTL_MS);
      res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600');
      res.json(payload);
    } catch (err) {
      console.error('Error in /api/medicines:', err instanceof Error ? err.message : 'unknown');
      res.status(502).json({
        error: 'Unable to reach the official medicine catalogue right now. Please try again shortly.',
        products: [],
        total: 0,
        hasMore: false,
      });
    }
  });

  app.get('/api/medicines/details/:setId', async (req: Request, res: Response) => {
    try {
      const setId = String(req.params.setId || '').trim();
      if (!UUID_REGEX.test(setId)) {
        res.status(400).json({ error: 'Invalid medicine identifier.' });
        return;
      }

      const cached = getCached(detailsCache, setId);
      if (cached) {
        res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=1800, stale-while-revalidate=3600');
        res.json(cached);
        return;
      }

      const [media, label] = await Promise.all([
        fetchDailyMedMedia(setId, 6000),
        fetchOpenFdaLabel(setId, 6000),
      ]);

      if (!label && media.length === 0) {
        res.status(404).json({ error: 'No verified label details were found for this product.' });
        return;
      }

      const payload = {
        setId,
        purpose: cleanLabelText(getLabelFirstString(label, 'purpose'), 400),
        uses: cleanLabelText(getLabelFirstString(label, 'indications_and_usage'), 900),
        warnings: cleanLabelText(getLabelFirstString(label, 'warnings'), 1000),
        doNotUse: cleanLabelText(getLabelFirstString(label, 'do_not_use'), 600),
        askDoctor: cleanLabelText(getLabelFirstString(label, 'ask_doctor'), 600),
        askDoctorOrPharmacist: cleanLabelText(getLabelFirstString(label, 'ask_doctor_or_pharmacist'), 500),
        stopUse: cleanLabelText(getLabelFirstString(label, 'stop_use'), 600),
        keepOutOfReach: cleanLabelText(getLabelFirstString(label, 'keep_out_of_reach_of_children'), 250),
        images: media.map((m) => ({
          name: m.name,
          url: m.proxyUrl,
          officialUrl: m.officialUrl,
        })),
        sourceUrl: `${DAILYMED_BASE}/dailymed/drugInfo.cfm?setid=${encodeURIComponent(setId)}`,
        lastUpdated:
          typeof label?.effective_time === 'string'
            ? label.effective_time.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
            : null,
      };

      setCached(detailsCache, setId, payload, ITEM_TTL_MS);
      res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=1800, stale-while-revalidate=3600');
      res.json(payload);
    } catch (err) {
      console.error('Error in /api/medicines/details:', err instanceof Error ? err.message : 'unknown');
      res.status(502).json({ error: 'Unable to load verified label details right now.' });
    }
  });

  app.get('/api/medicines/image', async (req: Request, res: Response) => {
    try {
      const setId = String(req.query.setid || '').trim();
      const name = String(req.query.name || '').trim();

      if (!UUID_REGEX.test(setId)) {
        res.status(400).json({ error: 'Invalid set identifier.' });
        return;
      }
      if (!name || name.length > 180 || !SAFE_MEDIA_NAME_REGEX.test(name) || name.includes('..') || name.includes('/') || name.includes('\\')) {
        res.status(400).json({ error: 'Invalid image name.' });
        return;
      }

      const upstreamUrl = `${DAILYMED_BASE}/dailymed/image.cfm?setid=${encodeURIComponent(setId)}&name=${encodeURIComponent(name)}`;
      const upstream = await fetch(upstreamUrl, {
        signal: AbortSignal.timeout(8000),
        headers: { Accept: 'image/*' },
      });

      if (!upstream.ok) {
        res.status(404).json({ error: 'Official packaging image unavailable.' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!/^image\/(jpeg|jpg|png|webp)/i.test(contentType)) {
        res.status(404).json({ error: 'Invalid image content type.' });
        return;
      }

      const arrayBuffer = await upstream.arrayBuffer();
      // Keep below Vercel's 4.5 MB serverless response payload limit
      if (arrayBuffer.byteLength < 200 || arrayBuffer.byteLength > 4 * 1024 * 1024) {
        res.status(404).json({ error: 'Image unavailable.' });
        return;
      }

      res.setHeader('Content-Type', contentType.split(';')[0]);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(Buffer.from(arrayBuffer));
    } catch {
      res.status(404).json({ error: 'Official packaging image unavailable.' });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY was not found on the server. Note: local .env files and GitHub Secrets are NOT sent to Vercel — add GEMINI_API_KEY in Vercel > Settings > Environment Variables (Production & Preview), then click Redeploy.',
        errorCode: 'MISSING_API_KEY',
      });
      return;
    }

    const body = (req.body || {}) as {
      message?: unknown;
      history?: unknown;
      profile?: unknown;
    };

    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
    if (!message) {
      res.status(400).json({ error: 'Please enter a health question or symptom.' });
      return;
    }

    const wantsStream = String(req.headers.accept || '').toLowerCase().includes('text/event-stream');
    const detectedLang = detectChatLanguage(message);

    const safeHistory: Array<{ sender: 'user' | 'assistant'; text: string }> = [];
    if (Array.isArray(body.history)) {
      for (const item of body.history.slice(-8) as IncomingHistoryItem[]) {
        const sender = item?.sender === 'user' ? 'user' : item?.sender === 'assistant' ? 'assistant' : null;
        const text = typeof item?.text === 'string' ? item.text.trim().slice(0, 750) : '';
        if (sender && text) {
          safeHistory.push({ sender, text });
        }
      }
    }

    const profileNotes: string[] = [];
    if (body.profile && typeof body.profile === 'object') {
      const p = body.profile as IncomingProfile;
      const cleanField = (v: unknown) => (typeof v === 'string' ? v.trim().slice(0, 180) : '');
      const age = cleanField(p.age);
      const gender = cleanField(p.gender);
      const allergies = cleanField(p.allergies);
      const conditions = cleanField(p.existingConditions);
      const meds = cleanField(p.currentMedications);
      if (age) profileNotes.push(`Age: ${age}`);
      if (gender && gender !== 'Prefer not to say') profileNotes.push(`Gender: ${gender}`);
      if (allergies) profileNotes.push(`Known allergies: ${allergies}`);
      if (conditions) profileNotes.push(`Existing conditions: ${conditions}`);
      if (meds) profileNotes.push(`Current medications: ${meds}`);
    }

    const systemInstruction = [
      'You are MediPulse AI Doctor, a careful, empathetic multilingual healthcare education assistant.',
      buildLanguageInstruction(detectedLang),
      'MEDICAL ACCURACY & SAFETY RULES:',
      '- Answer EACH question uniquely and specifically based on the exact symptom, pain, disease, or follow-up detail the user wrote. Never give a generic copy-paste answer.',
      '- Remember the full conversation history provided so follow-up messages continue naturally in context.',
      '- Never present possibilities as a confirmed medical diagnosis. Clearly frame as educational possibilities.',
      '- Never prescribe prescription medicines, antibiotics, or injections, and NEVER invent or calculate personalized dosages. For medicinesInfo, share ONLY general verified OTC options/classes, common uses, common side effects, and safety precautions.',
      '- If the user profile mentions allergies, chronic conditions, or current medications, explicitly mention relevant precautions.',
      '- If the user describes emergency symptoms (chest pain/pressure, seene mein dard, سینے میں درد, severe shortness of breath, saans lene mein takleef, stroke signs, fainting, uncontrolled bleeding, severe allergic swelling, or self-harm), set isEmergency=true and advise immediate emergency medical care instead of home remedies.',
      '- If completely unrelated to health/medicine/wellness, set isOffTopic=true, write a polite brief redirect in the SAME language, and leave card fields empty.',
      '- If greeting only (e.g. salam, hi, hello), greet warmly in the SAME language, ask how they feel, leave card.name and card arrays empty, and suggest 2-3 short health questions.',
      '- Output JSON starting with "language" and "reply" first. Keep reply to 2-3 concise sentences, each list item to 1 short sentence (max 3 items per array, max 2 medicinesInfo items), and 2-3 short follow-up questions.',
    ].join('\n');

    const historyBlock =
      safeHistory.length > 0
        ? `Recent conversation context:\n${safeHistory
            .map((h) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
            .join('\n')}\n\n`
        : '';

    const profileBlock =
      profileNotes.length > 0
        ? `User health profile (use ONLY for safety warnings & precautions, never for prescribing):\n${profileNotes.join(' | ')}\n\n`
        : '';

    const promptInput = `${profileBlock}${historyBlock}Current user message (detected language: ${detectedLang}):\n${message}`;

    type ParsedChatPayload = {
      language?: ChatLanguage;
      reply?: string;
      isEmergency?: boolean;
      isOffTopic?: boolean;
      card?: {
        name?: string;
        explanation?: string;
        causes?: string[];
        symptoms?: string[];
        warningSigns?: string[];
        homeCare?: string[];
        treatments?: string[];
        medicinesInfo?: Array<{
          name?: string;
          form?: string;
          uses?: string;
          sideEffects?: string;
          precautions?: string;
        }>;
        prevention?: string[];
        whenToDoctor?: string[];
      };
      followUpQuestions?: string[];
    };

    const buildNormalizedResponse = (parsed: ParsedChatPayload) => {
      const replyLang: ChatLanguage = detectedLang !== 'en' ? detectedLang : (parsed.language || 'en');
      const cleanArr = (arr: unknown): string[] =>
        Array.isArray(arr)
          ? arr.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => x.trim()).slice(0, 6)
          : [];

      const cleanMeds = Array.isArray(parsed.card?.medicinesInfo)
        ? parsed.card.medicinesInfo
            .filter((m) => m && typeof m.name === 'string' && m.name.trim().length > 0)
            .slice(0, 3)
            .map((m) => ({
              name: String(m.name || '').trim(),
              form: String(m.form || '').trim(),
              uses: String(m.uses || '').trim(),
              sideEffects: String(m.sideEffects || '').trim(),
              precautions: String(m.precautions || '').trim(),
            }))
        : [];

      const hasCardContent =
        !parsed.isOffTopic &&
        Boolean(
          (parsed.card?.name && parsed.card.name.trim()) ||
            (parsed.card?.explanation && parsed.card.explanation.trim()) ||
            (parsed.card?.causes && parsed.card.causes.length > 0),
        );

      return {
        language: replyLang,
        reply:
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'Please share a bit more detail about your symptom so I can help accurately.',
        isEmergency: Boolean(parsed.isEmergency),
        isOffTopic: Boolean(parsed.isOffTopic),
        structuredData: hasCardContent
          ? {
              name: parsed.card?.name?.trim() || '',
              explanation: parsed.card?.explanation?.trim() || '',
              causes: cleanArr(parsed.card?.causes),
              symptoms: cleanArr(parsed.card?.symptoms),
              warningSigns: cleanArr(parsed.card?.warningSigns),
              homeCare: cleanArr(parsed.card?.homeCare),
              treatments: cleanArr(parsed.card?.treatments),
              medicinesInfo: cleanMeds,
              prevention: cleanArr(parsed.card?.prevention),
              whenToDoctor: cleanArr(parsed.card?.whenToDoctor),
              isEmergency: Boolean(parsed.isEmergency),
              isOffTopic: Boolean(parsed.isOffTopic),
            }
          : undefined,
        followUpQuestions: cleanArr(parsed.followUpQuestions).slice(0, 3),
      };
    };

    const candidateModels: Array<{ id: 'gemini-3.5-flash-lite' | 'gemini-helium'; timeoutMs: number }> = [
      { id: 'gemini-3.5-flash-lite', timeoutMs: 15000 },
      { id: 'gemini-helium', timeoutMs: 18000 },
    ];

    if (wantsStream) {
      let sseStarted = false;
      const startSse = () => {
        if (sseStarted || res.headersSent) return;
        sseStarted = true;
        res.status(200);
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        if (typeof res.flushHeaders === 'function') {
          res.flushHeaders();
        }
      };

      const writeSse = (event: string, payload: unknown) => {
        if (!sseStarted) startSse();
        if (!res.writableEnded) {
          res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
        }
      };

      let lastError: unknown = null;
      let completed = false;
      let clientDisconnected = false;
      res.on('close', () => {
        if (res.writableEnded === false) {
          clientDisconnected = true;
        }
      });

      for (const candidate of candidateModels) {
        if (clientDisconnected) break;
        let streamedCharsSent = 0;
        let accumulatedJson = '';
        let streamedReplyText = '';

        try {
          const stream = await withTimeout(
            ai.interactions.create({
              model: candidate.id,
              input: promptInput,
              system_instruction: systemInstruction,
              ...(candidate.id === 'gemini-helium' ? { generation_config: { thinking_level: 'minimal' as const } } : {}),
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: CHAT_RESPONSE_SCHEMA,
              },
              stream: true,
              store: false,
            }),
            candidate.timeoutMs,
            candidate.id,
          );

          const streamDeadline = Date.now() + candidate.timeoutMs + 10000;
          for await (const event of stream) {
            if (clientDisconnected) break;
            if (Date.now() > streamDeadline) {
              throw new Error(`${candidate.id} stream timeout`);
            }
            if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
              accumulatedJson += event.delta.text;
              const extracted = extractJsonStringPrefix(accumulatedJson, 'reply');
              if (extracted && extracted.value.length > streamedCharsSent) {
                const deltaText = extracted.value.slice(streamedCharsSent);
                if (streamedCharsSent === 0) {
                  writeSse('meta', { language: detectedLang, model: candidate.id });
                }
                streamedCharsSent = extracted.value.length;
                streamedReplyText = extracted.value;
                writeSse('delta', { text: deltaText, language: detectedLang });
              }
            }
          }

          if (clientDisconnected) {
            completed = true;
            break;
          }

          const maybeParsed = safeParseJsonObject(accumulatedJson) as ParsedChatPayload | null;
          if (maybeParsed && typeof maybeParsed.reply === 'string' && maybeParsed.reply.trim().length > 0) {
            writeSse('done', buildNormalizedResponse(maybeParsed));
            completed = true;
            break;
          }
          if (streamedReplyText.trim().length > 0) {
            writeSse(
              'done',
              buildNormalizedResponse({
                language: detectedLang,
                reply: streamedReplyText.trim(),
              }),
            );
            completed = true;
            break;
          }
          lastError = new Error(`Malformed or empty streamed JSON output from ${candidate.id}`);
        } catch (err) {
          lastError = err;
          const classified = classifyGeminiError(err);
          console.error(`Error in /api/chat (${candidate.id}):`, classified.httpStatus, classified.errorCode, classified.detail);

          if (classified.isFatalAuthError) {
            if (!sseStarted) {
              res.status(classified.httpStatus).json({
                error: classified.userMessage,
                errorCode: classified.errorCode,
              });
            } else {
              writeSse('error', {
                error: classified.userMessage,
                errorCode: classified.errorCode,
                status: classified.httpStatus,
              });
              res.end();
            }
            return;
          }

          if (streamedCharsSent > 0 && streamedReplyText.trim().length > 0) {
            writeSse(
              'done',
              buildNormalizedResponse({
                language: detectedLang,
                reply: streamedReplyText.trim(),
              }),
            );
            completed = true;
            break;
          }
        }
      }

      if (!completed && !clientDisconnected) {
        const classified = classifyGeminiError(lastError);
        if (!sseStarted) {
          res.status(classified.httpStatus).json({
            error: classified.userMessage,
            errorCode: classified.errorCode,
          });
        } else {
          writeSse('error', {
            error: classified.userMessage,
            errorCode: classified.errorCode,
            status: classified.httpStatus,
          });
          res.end();
        }
        return;
      }

      if (!res.writableEnded) {
        if (!sseStarted && !clientDisconnected) {
          res.status(502).json({ error: 'Unable to complete the AI Doctor stream. Please try again.' });
        } else {
          res.end();
        }
      }
      return;
    }

    const callModel = async (modelId: 'gemini-3.5-flash-lite' | 'gemini-helium', timeoutMs: number) => {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: modelId,
          input: promptInput,
          system_instruction: systemInstruction,
          ...(modelId === 'gemini-helium' ? { generation_config: { thinking_level: 'minimal' as const } } : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: CHAT_RESPONSE_SCHEMA,
          },
          store: false,
        }),
        timeoutMs,
        modelId,
      );
      return extractInteractionText(interaction);
    };

    try {
      let parsed: ParsedChatPayload | null = null;
      let lastError: unknown = null;

      for (const candidate of candidateModels) {
        try {
          const rawText = await callModel(candidate.id, candidate.timeoutMs);
          const maybeParsed = safeParseJsonObject(rawText) as ParsedChatPayload | null;
          if (maybeParsed && typeof maybeParsed.reply === 'string' && maybeParsed.reply.trim().length > 0) {
            parsed = maybeParsed;
            break;
          }
          lastError = new Error(`Malformed or empty JSON output from ${candidate.id}`);
        } catch (err) {
          lastError = err;
          const classified = classifyGeminiError(err);
          console.error(`Error in /api/chat (${candidate.id}):`, classified.httpStatus, classified.errorCode, classified.detail);
          if (classified.isFatalAuthError) {
            throw err;
          }
        }
      }

      if (!parsed) {
        if (lastError) throw lastError;
        res.status(502).json({ error: 'The AI Doctor returned an invalid or empty response. Please try again.' });
        return;
      }

      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(200).json(buildNormalizedResponse(parsed));
    } catch (err) {
      const classified = classifyGeminiError(err);
      console.error('Error in /api/chat:', classified.httpStatus, classified.errorCode, classified.detail);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(classified.httpStatus).json({
        error: classified.userMessage,
        errorCode: classified.errorCode,
      });
    }
  });

  // Guarantee all unknown /api/* routes return JSON 404 (never HTML or plain text)
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Final JSON error handler for any uncaught errors under /api/*
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/')) {
      console.error('Unhandled API error:', err instanceof Error ? err.message : 'unknown');
      if (!res.headersSent) {
        res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
      }
      return;
    }
    next(err);
  });

  return app;
}

const app = createApiApp();
export default app;
