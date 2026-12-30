import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import type {
  ClaimBreakdownItem,
  FactCheckResult,
  Language,
  RumorCategory,
  RumorRadarItem,
  RumorRadarResponse,
  SourceItem,
  VerdictType,
} from './src/types';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const MAX_CLAIM_LENGTH = 5000;
const MAX_IMAGE_BASE64_LENGTH = 14 * 1024 * 1024; // ~10 MB decoded image
const FETCH_TIMEOUT_MS = 7500;
const RADAR_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const VALID_VERDICT_TYPES: readonly VerdictType[] = ['fake', 'true', 'misleading', 'unverified'];
const VALID_CATEGORIES: readonly RumorCategory[] = ['politics', 'holidays', 'health', 'tech', 'social'];
const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const TEXT_MODELS = ['gemini-3.5-flash-lite', 'gemini-helium'] as const;

const CATEGORY_LABELS: Record<RumorCategory, { bn: string; en: string }> = {
  politics: { bn: 'জাতীয় ও অর্থনীতি', en: 'National & Economy' },
  holidays: { bn: 'ছুটি ও প্রশাসন', en: 'Holidays & Admin' },
  health: { bn: 'স্বাস্থ্য ও চিকিৎসা', en: 'Health & Medical' },
  tech: { bn: 'বিজ্ঞান ও প্রযুক্তি', en: 'Tech & Science' },
  social: { bn: 'সোশ্যাল মিডিয়া', en: 'Social Media' },
};

const VERDICT_LABELS: Record<VerdictType, { bn: string; en: string }> = {
  fake: { bn: 'মিথ্যা (Fake)', en: 'Fake' },
  true: { bn: 'সত্য (True)', en: 'True' },
  misleading: { bn: 'বিভ্রান্তিকর (Misleading)', en: 'Misleading' },
  unverified: { bn: 'অনির্ধারিত (Unverified)', en: 'Unverified' },
};

interface LiveNewsArticle {
  title: string;
  url: string;
  domain: string;
  publisher: string;
  snippet: string;
  publishedAt: string; // ISO-8601
}

interface ParsedGeminiVerdict {
  verdict?: string;
  verdictType?: string;
  trustScore?: number;
  summary?: string;
  explanation?: string;
  claimBreakdown?: ClaimBreakdownItem[];
  safetyAdvisory?: string;
  shareableText?: string;
  searchQueriesUsed?: string[];
}

interface ParsedRadarEnrichment {
  index: number;
  title?: string;
  claim?: string;
  category?: string;
  verdictType?: string;
  trustScore?: number;
  debunkSnippetBn?: string;
  debunkSnippetEn?: string;
}

// Security headers (omit X-Frame-Options to remain embeddable in preview iframes)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Body parser with 15mb limit to support screenshot / image uploads
app.use(express.json({ limit: '15mb' }));

// Graceful handling for malformed JSON request bodies
app.use((err: SyntaxError & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  return next(err);
});

// Lazy Gemini client initialization (API key stays strictly server-side)
let aiClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Utility helpers
function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-fA-F]+);/g, (_match, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_match, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function stripTags(input: string): string {
  return decodeHtmlEntities(input)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'web';
  }
}

function normalizeVerdictType(value: unknown, fallback: VerdictType = 'unverified'): VerdictType {
  if (typeof value === 'string' && VALID_VERDICT_TYPES.includes(value as VerdictType)) {
    return value as VerdictType;
  }
  return fallback;
}

function normalizeCategory(value: unknown, fallback: RumorCategory = 'social'): RumorCategory {
  if (typeof value === 'string' && VALID_CATEGORIES.includes(value as RumorCategory)) {
    return value as RumorCategory;
  }
  return fallback;
}

function inferCategoryFromText(text: string): RumorCategory {
  const lower = text.toLowerCase();
  if (/(health|vaccine|cancer|virus|medicine|doctor|who|স্বাস্থ্য|চিকিৎসা|ক্যান্সার|ওষুধ|ভাইরাস|টিকা)/.test(lower)) {
    return 'health';
  }
  if (/(ai|deepfake|tech|5g|nasa|space|cyber|scam|phishing|phone|sim|প্রযুক্তি|এআই|ডিপফেক|৫জি|নাসা|সাইবার|সিম)/.test(lower)) {
    return 'tech';
  }
  if (/(holiday|notice|gazette|ministry|office|school|exam|ছুটি|প্রজ্ঞাপন|গেজেট|মন্ত্রণালয়|পরীক্ষা|স্কুল)/.test(lower)) {
    return 'holidays';
  }
  if (/(election|govt|government|parliament|bank|economy|tax|inflation|minister|নির্বাচন|সরকার|অর্থনীতি|ব্যাংক|মন্ত্রী|রাজনীতি)/.test(lower)) {
    return 'politics';
  }
  return 'social';
}

function formatTimestamp(isoDate: string, lang: Language): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function parseJsonValue<T>(raw: string): T | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (!fencedMatch) return null;
    try {
      return JSON.parse(fencedMatch[1]) as T;
    } catch {
      return null;
    }
  }
}

function parseImageDataUri(raw: string): { mimeType: string; data: string } | null {
  const match = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (match) {
    const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      return null;
    }
    return { mimeType, data: match[2].replace(/\s+/g, '') };
  }

  const cleaned = raw.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
    return null;
  }
  return { mimeType: 'image/jpeg', data: cleaned };
}

function normalizeClaimBreakdown(
  raw: unknown,
  fallbackClaim: string,
  fallbackStatus: VerdictType,
  fallbackNote: string
): ClaimBreakdownItem[] {
  if (!Array.isArray(raw)) {
    return [{ subClaim: fallbackClaim, status: fallbackStatus, note: fallbackNote }];
  }

  const normalized = raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item) => ({
      subClaim: typeof item.subClaim === 'string' && item.subClaim.trim() ? item.subClaim.trim() : fallbackClaim,
      status: normalizeVerdictType(item.status, fallbackStatus),
      note: typeof item.note === 'string' ? item.note.trim() : '',
    }));

  return normalized.length > 0
    ? normalized
    : [{ subClaim: fallbackClaim, status: fallbackStatus, note: fallbackNote }];
}

function getApiErrorStatus(err: unknown): number | undefined {
  if (err && typeof err === 'object' && 'status' in err && typeof err.status === 'number') {
    return err.status;
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) return 403;
  if (msg.includes('400') || msg.includes('API_KEY_INVALID')) return 400;
  return undefined;
}

// Fetch live, dated news headlines from Google News RSS
async function fetchGoogleNewsRss(query: string, edition: 'bn' | 'en', maxItems = 8): Promise<LiveNewsArticle[]> {
  const articles: LiveNewsArticle[] = [];
  const localeParams =
    edition === 'bn'
      ? 'hl=bn&gl=BD&ceid=BD:bn'
      : 'hl=en-US&gl=US&ceid=US:en';

  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&${localeParams}`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FactCheckAI/1.0)',
        'Accept': 'application/rss+xml, application/xml, text/xml;q=0.9',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) return articles;

    const xml = await response.text();
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match: RegExpExecArray | null;

    while ((match = itemRegex.exec(xml)) !== null && articles.length < maxItems) {
      const itemXml = match[1];
      const titleMatch = itemXml.match(/<title>([\s\S]*?)<\/title>/);
      const linkMatch = itemXml.match(/<link>([\s\S]*?)<\/link>/);
      const pubDateMatch = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      const sourceMatch = itemXml.match(/<source(?:\s+url="([^"]+)")?>([\s\S]*?)<\/source>/);
      const descMatch = itemXml.match(/<description>([\s\S]*?)<\/description>/);

      const rawLink = linkMatch ? decodeHtmlEntities(linkMatch[1]).trim() : '';
      if (!isSafeHttpUrl(rawLink)) continue;

      let title = titleMatch ? stripTags(titleMatch[1]) : '';
      if (!title) continue;

      const sourceUrl = sourceMatch?.[1] ? decodeHtmlEntities(sourceMatch[1]).trim() : '';
      let publisher = sourceMatch?.[2] ? stripTags(sourceMatch[2]) : '';

      if (publisher && title.endsWith(` - ${publisher}`)) {
        title = title.slice(0, -(` - ${publisher}`.length)).trim();
      } else if (!publisher) {
        const dashIndex = title.lastIndexOf(' - ');
        if (dashIndex > 20) {
          publisher = title.slice(dashIndex + 3).trim();
          title = title.slice(0, dashIndex).trim();
        }
      }

      const parsedDate = pubDateMatch ? new Date(decodeHtmlEntities(pubDateMatch[1]).trim()) : null;
      const publishedAt =
        parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : new Date().toISOString();

      const snippet = descMatch ? stripTags(descMatch[1]).slice(0, 260) : title;
      const domain = isSafeHttpUrl(sourceUrl) ? extractDomain(sourceUrl) : extractDomain(rawLink);

      articles.push({
        title,
        url: rawLink,
        domain,
        publisher: publisher || domain,
        snippet: snippet || title,
        publishedAt,
      });
    }
  } catch (err) {
    console.warn(`[FactCheck AI] Google News RSS failed (${edition}):`, err instanceof Error ? err.message : err);
  }

  return articles;
}

// Fetch live web snippets from DuckDuckGo HTML search
async function fetchDuckDuckGoWeb(query: string, maxItems = 6): Promise<LiveNewsArticle[]> {
  const results: LiveNewsArticle[] = [];
  const cleanedQuery = query
    .slice(0, 150)
    .replace(/[^\w\s\u0980-\u09FF]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanedQuery) return results;

  const pattern =
    /<a class="result__url"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;

  try {
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(cleanedQuery)}`;
    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'bn,en-US;q=0.9,en;q=0.8',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) return results;

    const html = await response.text();
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(html)) !== null && results.length < maxItems) {
      let targetUrl = decodeHtmlEntities(match[1]);
      try {
        const wrapper = new URL(targetUrl, 'https://duckduckgo.com');
        const uddg = wrapper.searchParams.get('uddg');
        if (uddg) targetUrl = uddg;
      } catch {
        // Keep decoded targetUrl for protocol validation
      }

      if (!isSafeHttpUrl(targetUrl)) continue;
      const domain = extractDomain(targetUrl);
      const title = stripTags(match[2]) || domain;
      const snippet = stripTags(match[3]);
      if (!snippet) continue;

      results.push({
        title,
        url: targetUrl,
        domain,
        publisher: domain,
        snippet,
        publishedAt: '',
      });
    }
  } catch (err) {
    console.warn('[FactCheck AI] DuckDuckGo search failed:', err instanceof Error ? err.message : err);
  }

  return results;
}

// Combine live Google News RSS (present-day dated articles) + web search results
async function fetchLiveWebEvidence(claim: string, lang: Language): Promise<LiveNewsArticle[]> {
  const compactClaim = claim.replace(/\s+/g, ' ').trim().slice(0, 140);
  const hasBengali = /[\u0980-\u09FF]/.test(compactClaim);

  const tasks: Promise<LiveNewsArticle[]>[] = [
    fetchGoogleNewsRss(compactClaim, hasBengali || lang === 'bn' ? 'bn' : 'en', 6),
    fetchGoogleNewsRss(`${compactClaim} fact check`, 'en', 4),
    fetchDuckDuckGoWeb(`${compactClaim} ${hasBengali ? 'যাচাই গুজব' : 'fact check news'}`, 5),
  ];

  const settled = await Promise.allSettled(tasks);
  const seenUrls = new Set<string>();
  const combined: LiveNewsArticle[] = [];

  for (const outcome of settled) {
    if (outcome.status !== 'fulfilled') continue;
    for (const article of outcome.value) {
      if (seenUrls.has(article.url)) continue;
      seenUrls.add(article.url);
      combined.push(article);
    }
  }

  // Prefer newest dated news articles first
  combined.sort((a, b) => {
    const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return timeB - timeA;
  });

  return combined.slice(0, 10);
}

// In-memory live Rumor Radar cache (refreshed every 5 min or on demand)
const radarCache = new Map<Language, { expiresAt: number; data: RumorRadarResponse }>();
const radarInFlight = new Map<Language, Promise<RumorRadarResponse>>();

async function buildLiveRumorRadar(lang: Language): Promise<RumorRadarResponse> {
  const updatedAt = new Date().toISOString();
  const isBn = lang === 'bn';

  const rssTasks = isBn
    ? [
        fetchGoogleNewsRss('ফ্যাক্টচেক OR গুজব OR ভুয়া OR যাচাই', 'bn', 8),
        fetchGoogleNewsRss('fact check OR hoax OR rumor Bangladesh', 'en', 4),
      ]
    : [
        fetchGoogleNewsRss('fact check OR hoax OR misinformation OR debunked', 'en', 8),
        fetchGoogleNewsRss('viral rumor fact check health tech', 'en', 4),
      ];

  const settled = await Promise.allSettled(rssTasks);
  const seenTitles = new Set<string>();
  const seenUrls = new Set<string>();
  const rawArticles: LiveNewsArticle[] = [];

  for (const outcome of settled) {
    if (outcome.status !== 'fulfilled') continue;
    for (const article of outcome.value) {
      const normalizedTitle = article.title.toLowerCase().slice(0, 60);
      if (seenUrls.has(article.url) || seenTitles.has(normalizedTitle)) continue;
      seenUrls.add(article.url);
      seenTitles.add(normalizedTitle);
      rawArticles.push(article);
    }
  }

  rawArticles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  const topArticles = rawArticles.slice(0, 8);

  // Build baseline items directly from real live headlines (used if AI enrichment fails)
  const items: RumorRadarItem[] = topArticles.map((article, idx) => {
    const category = inferCategoryFromText(`${article.title} ${article.publisher}`);
    const labels = CATEGORY_LABELS[category];
    return {
      id: `live-${idx}-${Buffer.from(article.url).toString('base64url').slice(0, 10)}`,
      title: article.title,
      claim: article.title,
      category,
      categoryLabelBn: labels.bn,
      categoryLabelEn: labels.en,
      verdict: VERDICT_LABELS.unverified[lang],
      verdictType: 'unverified',
      trustScore: 70,
      publishedAt: article.publishedAt,
      sourceName: article.publisher,
      sourceUrl: article.url,
      debunkSnippetBn: `${article.publisher}-এ প্রকাশিত সাম্প্রতিক প্রতিবেদন। পূর্ণাঙ্গ সত্যতা যাচাই করতে নিচের বাটনে ক্লিক করুন।`,
      debunkSnippetEn: `Recent live report published by ${article.publisher}. Select Verify Details to run a full evidence check.`,
    };
  });

  let aiEnhanced = false;
  const ai = getGenAI();

  if (ai && topArticles.length > 0) {
    const headlineList = topArticles
      .map((a, i) => `[${i}] Title: ${a.title} | Publisher: ${a.publisher} | Published: ${a.publishedAt}`)
      .join('\n');

    const prompt = `Today is ${updatedAt}. Analyze these real live fact-check and rumor news headlines retrieved right now.
For each index, classify it accurately based strictly on the headline (do NOT invent facts beyond what the headline states; if the headline does not explicitly state whether a claim is false/true/misleading, use "unverified").

Headlines:
${headlineList}

Return JSON with an array of objects under "items":
- index: integer matching the input [index]
- title: concise headline in ${isBn ? 'Bengali' : 'English'}
- claim: the core testable claim/question to fact-check in ${isBn ? 'Bengali' : 'English'}
- category: one of "politics" | "holidays" | "health" | "tech" | "social"
- verdictType: one of "fake" | "true" | "misleading" | "unverified"
- trustScore: integer 0-100 representing claim truthfulness (0-25 for fake/false, 30-60 for misleading/mixed, 45-55 for unverified, 75-100 for verified true)
- debunkSnippetBn: 1 concise Bengali sentence summarizing the report/status
- debunkSnippetEn: 1 concise English sentence summarizing the report/status`;

    for (const model of TEXT_MODELS) {
      try {
        const interaction = await ai.interactions.create({
          model,
          input: prompt,
          system_instruction:
            'You are a careful real-time news analyst. Classify live headlines strictly without inventing unsupported verdicts.',
          generation_config: { thinking_level: 'minimal' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                items: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      index: { type: 'integer' },
                      title: { type: 'string' },
                      claim: { type: 'string' },
                      category: { type: 'string' },
                      verdictType: { type: 'string' },
                      trustScore: { type: 'integer' },
                      debunkSnippetBn: { type: 'string' },
                      debunkSnippetEn: { type: 'string' },
                    },
                    required: ['index', 'claim', 'category', 'verdictType', 'trustScore', 'debunkSnippetBn', 'debunkSnippetEn'],
                  },
                },
              },
              required: ['items'],
            },
          },
        });

        const parsed = parseJsonValue<{ items?: ParsedRadarEnrichment[] }>(interaction.output_text || '');
        if (!parsed || !Array.isArray(parsed.items)) continue;

        for (const entry of parsed.items) {
          if (typeof entry.index !== 'number' || entry.index < 0 || entry.index >= items.length) continue;
          const target = items[entry.index];
          const category = normalizeCategory(entry.category, target.category);
          const verdictType = normalizeVerdictType(entry.verdictType, target.verdictType);
          const labels = CATEGORY_LABELS[category];

          items[entry.index] = {
            ...target,
            title: entry.title?.trim() || target.title,
            claim: entry.claim?.trim() || target.claim,
            category,
            categoryLabelBn: labels.bn,
            categoryLabelEn: labels.en,
            verdictType,
            verdict: VERDICT_LABELS[verdictType][lang],
            trustScore:
              typeof entry.trustScore === 'number' && Number.isFinite(entry.trustScore)
                ? Math.min(98, Math.max(40, Math.round(entry.trustScore)))
                : target.trustScore,
            debunkSnippetBn: entry.debunkSnippetBn?.trim() || target.debunkSnippetBn,
            debunkSnippetEn: entry.debunkSnippetEn?.trim() || target.debunkSnippetEn,
          };
        }

        aiEnhanced = true;
        break;
      } catch (err) {
        console.warn(`[FactCheck AI] Radar enrichment failed on ${model}:`, err instanceof Error ? err.message : err);
      }
    }
  }

  const sampleClaims = items.slice(0, 4).map((item) => item.claim);

  return {
    items,
    sampleClaims,
    updatedAt,
    language: lang,
    aiEnhanced,
    cached: false,
  };
}

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    system: 'FactCheck AI Verification Engine',
    geminiKeySet: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Live present-day Rumor Radar endpoint
app.get('/api/rumor-radar', async (req: Request, res: Response) => {
  const lang: Language = req.query.lang === 'en' ? 'en' : 'bn';
  const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';

  if (!forceRefresh) {
    const cached = radarCache.get(lang);
    if (cached && cached.expiresAt > Date.now()) {
      return res.json({ ...cached.data, cached: true });
    }
  }

  try {
    let pending = radarInFlight.get(lang);
    if (!pending) {
      pending = buildLiveRumorRadar(lang).finally(() => {
        radarInFlight.delete(lang);
      });
      radarInFlight.set(lang, pending);
    }

    const result = await pending;
    if (result.items.length > 0) {
      radarCache.set(lang, {
        expiresAt: Date.now() + RADAR_CACHE_TTL_MS,
        data: result,
      });
    }
    return res.json(result);
  } catch (err) {
    console.error('[FactCheck AI] Rumor Radar error:', err);
    return res.status(502).json({
      error:
        lang === 'en'
          ? 'Could not fetch live news radar right now. Please retry.'
          : 'এই মুহূর্তে লাইভ গুজব রাডার লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    });
  }
});

// Main real-time fact-checking endpoint
app.post('/api/verify-fact', async (req: Request, res: Response) => {
  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const rawClaim = typeof body.claim === 'string' ? body.claim.trim() : '';
  const rawImage = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const lang: Language = body.language === 'en' ? 'en' : 'bn';

  if (!rawClaim && !rawImage) {
    return res.status(400).json({
      error:
        lang === 'en'
          ? 'Please provide claim text or upload a screenshot to verify.'
          : 'দাবি বা খবরের টেক্সট অথবা স্ক্রিনশট প্রদান করুন।',
    });
  }

  if (rawClaim.length > MAX_CLAIM_LENGTH) {
    return res.status(400).json({
      error:
        lang === 'en'
          ? `Claim text must be under ${MAX_CLAIM_LENGTH} characters.`
          : `দাবির টেক্সট ${MAX_CLAIM_LENGTH} অক্ষরের কম হতে হবে।`,
    });
  }

  if (rawImage.length > MAX_IMAGE_BASE64_LENGTH) {
    return res.status(400).json({
      error: lang === 'en' ? 'Image payload exceeds 10MB limit.' : 'ছবির সাইজ ১০ মেগাবাইটের বেশি হতে পারবে না।',
    });
  }

  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({
      error:
        lang === 'en'
          ? 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable verification.'
          : 'সার্ভারে GEMINI_API_KEY কনফিগার করা হয়নি। যাচাই চালু করতে Settings > Secrets থেকে API key যুক্ত করুন।',
    });
  }

  let targetClaim = rawClaim;

  // Step 1: Extract claim text from screenshot using Gemini Vision (Interactions API)
  if (rawImage) {
    const parsedImage = parseImageDataUri(rawImage);
    if (!parsedImage) {
      return res.status(400).json({
        error:
          lang === 'en'
            ? 'Unsupported image format. Please upload a PNG, JPG, or WebP screenshot.'
            : 'অসমর্থিত ছবির ফরম্যাট। অনুগ্রহ করে PNG, JPG বা WebP ছবি আপলোড করুন।',
      });
    }

    const ocrPrompt =
      lang === 'bn'
        ? 'এই স্ক্রিনশট বা ছবির মধ্যে মূল দাবি, খবর, পোস্টের শিরোনাম বা বক্তব্যটি সংক্ষেপে লিখুন।'
        : 'Extract the central claim, news headline, or post text presented in this image concisely.';

    let extracted = '';
    for (const model of TEXT_MODELS) {
      try {
        const ocrInteraction = await ai.interactions.create({
          model,
          input: [
            {
              type: 'image',
              mime_type: parsedImage.mimeType,
              data: parsedImage.data,
            },
            {
              type: 'text',
              text: ocrPrompt,
            },
          ],
          generation_config: { thinking_level: 'minimal' },
          store: false,
        });
        extracted = ocrInteraction.output_text?.trim() || '';
        if (extracted) break;
      } catch (visionErr) {
        console.warn(`[FactCheck AI] Vision OCR failed on ${model}:`, visionErr instanceof Error ? visionErr.message : visionErr);
      }
    }

    if (extracted) {
      targetClaim = targetClaim ? `${targetClaim}\n[ছবি থেকে সংগৃহীত]: ${extracted}` : extracted;
    }
  }

  if (!targetClaim) {
    return res.status(400).json({
      error:
        lang === 'bn'
          ? 'ছবি থেকে কোনো সুস্পষ্ট দাবি চিহ্নিত করা যায়নি।'
          : 'Could not identify any distinct claim from the image.',
    });
  }

  // Step 2: Fetch live present-day evidence from Google News RSS & web indexes
  const liveArticles = await fetchLiveWebEvidence(targetClaim, lang);
  const nowIso = new Date().toISOString();
  console.log(`[FactCheck AI] Retrieved ${liveArticles.length} live sources as of ${nowIso}`);

  const evidenceText =
    liveArticles.length > 0
      ? liveArticles
          .map(
            (a, idx) =>
              `[Evidence ${idx + 1}] Title: ${a.title}\nPublisher: ${a.publisher} (${a.domain})\nPublished: ${a.publishedAt || 'Date unavailable'}\nURL: ${a.url}\nSnippet: ${a.snippet}`
          )
          .join('\n\n')
      : 'No direct live web articles or news records were retrieved for this claim.';

  // Step 3: Verify claim against live present-day evidence using Gemini Interactions API
  const systemPrompt = `You are "FactCheck AI" (ফ্যাক্টচেক এআই), an authoritative, evidence-based fact-checking system.
Current UTC date/time: ${nowIso}. Always evaluate claims relative to this present date.

Rules:
1. Output language: ${lang === 'bn' ? 'Bengali (বাংলা) primarily, keeping proper nouns clear' : 'English'}.
2. Ground your verdict strictly on the provided live news/web evidence and verified real-world knowledge up to ${nowIso}. Never invent dates, URLs, or official notices that are absent from the evidence.
3. Categorize verdictType strictly into one of:
   - "fake": Contradicted by credible sources, fabricated, altered, or debunked hoax.
   - "true": Confirmed by reputable primary sources or verified reporting.
   - "misleading": Contains partial truth, missing context, exaggeration, or recycled old news.
   - "unverified": Insufficient credible live evidence to confirm or refute right now.
4. Set trustScore as an integer 0-100 representing how true the claim is:
   - 0-25 for "fake"
   - 30-65 for "misleading"
   - 45-55 for "unverified"
   - 75-100 for "true"
5. Return valid JSON matching the requested schema.`;

  const userPrompt = `Present Date (UTC): ${nowIso}
Claim to verify:
"${targetClaim}"

Live Web & Google News Evidence Retrieved Now:
${evidenceText}

Produce a thorough, unbiased fact-check report in valid JSON.`;

  let lastError: unknown = null;

  for (const model of TEXT_MODELS) {
    try {
      console.log(`[FactCheck AI] Verifying with ${model}...`);
      const interaction = await ai.interactions.create({
        model,
        input: userPrompt,
        system_instruction: systemPrompt,
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              verdict: {
                type: 'string',
                description:
                  lang === 'bn'
                    ? 'Short badge label only (1-3 words): মিথ্যা (Fake), সত্য (True), বিভ্রান্তিকর (Misleading), or অনির্ধারিত (Unverified)'
                    : 'Short badge label only (1-3 words): Fake, True, Misleading, or Unverified',
              },
              verdictType: {
                type: 'string',
                description: 'Must be one of: fake, true, misleading, unverified',
              },
              trustScore: {
                type: 'integer',
                description: '0-100 claim truthfulness score',
              },
              summary: { type: 'string', description: 'Concise 1-2 sentence conclusion' },
              explanation: { type: 'string', description: 'Detailed multi-paragraph evidence analysis' },
              claimBreakdown: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    subClaim: { type: 'string' },
                    status: { type: 'string' },
                    note: { type: 'string' },
                  },
                  required: ['subClaim', 'status', 'note'],
                },
              },
              safetyAdvisory: { type: 'string' },
              shareableText: { type: 'string' },
              searchQueriesUsed: { type: 'array', items: { type: 'string' } },
            },
            required: ['verdict', 'verdictType', 'trustScore', 'summary', 'explanation', 'claimBreakdown'],
          },
        },
      });

      const parsed = parseJsonValue<ParsedGeminiVerdict>(interaction.output_text || '');
      if (!parsed || (!parsed.verdict && !parsed.summary)) {
        continue;
      }

      const verdictType = normalizeVerdictType(parsed.verdictType, 'unverified');
      const rawVerdict = parsed.verdict?.trim() || '';
      const verdict =
        rawVerdict && rawVerdict.length <= 32 ? rawVerdict : VERDICT_LABELS[verdictType][lang];
      const summary = parsed.summary?.trim() || '';
      const explanation = parsed.explanation?.trim() || '';
      const trustScore =
        typeof parsed.trustScore === 'number' && Number.isFinite(parsed.trustScore)
          ? Math.min(100, Math.max(0, Math.round(parsed.trustScore)))
          : 50;

      const sources: SourceItem[] = liveArticles.slice(0, 8).map((a) => ({
        title: a.title,
        url: a.url,
        domain: a.domain,
        publisher: a.publisher,
        snippet: a.snippet,
        publishedAt: a.publishedAt || undefined,
      }));

      const checkedAt = new Date().toISOString();
      const result: FactCheckResult = {
        id: `fc-${Date.now()}`,
        claim: targetClaim,
        verdict,
        verdictType,
        trustScore,
        summary,
        explanation,
        claimBreakdown: normalizeClaimBreakdown(parsed.claimBreakdown, targetClaim, verdictType, summary),
        sources,
        safetyAdvisory:
          parsed.safetyAdvisory?.trim() ||
          (lang === 'bn'
            ? 'অপ্রমাণিত বা সেনসেশনাল হেডলাইন দেখলেই শেয়ার করবেন না; প্রকাশের তারিখ ও মূল সোর্স নিশ্চিত করুন।'
            : 'Avoid sharing sensational headlines without confirming publication date and primary sources.'),
        shareableText:
          parsed.shareableText?.trim() ||
          `🚨 [FactCheck AI]: ${targetClaim}\n➡️ ${verdict} (${trustScore}%)\nℹ️ ${summary}`,
        searchQueriesUsed: Array.isArray(parsed.searchQueriesUsed)
          ? parsed.searchQueriesUsed.filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
          : [targetClaim],
        timestamp: formatTimestamp(checkedAt, lang),
        checkedAt,
        language: lang,
        modelUsed: model,
      };

      console.log(`[FactCheck AI] Verified successfully with ${model} (${verdictType}, ${sources.length} live sources)`);
      return res.json(result);
    } catch (err) {
      lastError = err;
      console.warn(`[FactCheck AI] Model ${model} failed:`, err instanceof Error ? err.message : err);
    }
  }

  const statusCode = getApiErrorStatus(lastError);
  if (statusCode === 429) {
    return res.status(429).json({
      error:
        lang === 'en'
          ? 'Verification quota reached temporarily. Please wait a moment and try again, or check billing in Settings > Secrets.'
          : 'যাচাইকরণের সাময়িক কোটা পূর্ণ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন অথবা Settings > Secrets পরীক্ষা করুন।',
    });
  }
  if (statusCode === 403 || statusCode === 400) {
    return res.status(statusCode).json({
      error:
        lang === 'en'
          ? 'The configured Gemini API key could not be verified. Please check it in Settings > Secrets.'
          : 'কনফিগার করা Gemini API key যাচাই করা যায়নি। অনুগ্রহ করে Settings > Secrets পরীক্ষা করুন।',
    });
  }

  return res.status(503).json({
    error:
      lang === 'en'
        ? 'Live verification service is temporarily unavailable. Please try again shortly.'
        : 'লাইভ যাচাইকরণ সেবা সাময়িকভাবে অনুপলব্ধ। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
  });
});

// Start Express server with Vite middleware in dev or static bundle in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FactCheck AI] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[FactCheck AI] Failed to start server:', err);
  process.exit(1);
});
