import { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { VerificationForm } from './components/VerificationForm';
import { VerdictCard } from './components/VerdictCard';
import { RumorRadar } from './components/RumorRadar';
import { TelegramBotModal } from './components/TelegramBotModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { Footer } from './components/Footer';
import type { FactCheckResult, Language, RumorRadarItem, RumorRadarResponse } from './types';
import { formatRelativeTime } from './utils/helpers';
import { AlertCircle, ArrowUpRight, RefreshCw } from 'lucide-react';

const HISTORY_STORAGE_KEY = 'factcheck_ai_history';
const THEME_STORAGE_KEY = 'factcheck_ai_theme';
const MAX_HISTORY_ITEMS = 30;
const RADAR_REFRESH_INTERVAL_MS = 5 * 60 * 1000;

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage access errors
  }
  return document.documentElement.classList.contains('dark') ||
    window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function isValidFactCheckResult(value: unknown): value is FactCheckResult {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.claim === 'string' &&
    typeof item.verdict === 'string' &&
    typeof item.trustScore === 'number' &&
    Array.isArray(item.sources)
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>('bn');
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<'verify' | 'radar'>('verify');
  const [currentResult, setCurrentResult] = useState<FactCheckResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [isBotModalOpen, setIsBotModalOpen] = useState(false);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [history, setHistory] = useState<FactCheckResult[]>([]);

  // Live present-day Rumor Radar state
  const [rumorItems, setRumorItems] = useState<RumorRadarItem[]>([]);
  const [sampleClaims, setSampleClaims] = useState<string[]>([]);
  const [radarUpdatedAt, setRadarUpdatedAt] = useState<string | null>(null);
  const [isRadarLoading, setIsRadarLoading] = useState(true);
  const [radarError, setRadarError] = useState<string | null>(null);

  const scrollTimerRef = useRef<number | null>(null);
  const verifySeqRef = useRef(0);
  const radarAbortRef = useRef<AbortController | null>(null);

  // Sync theme class on <html> and persist preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Load saved verification history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setHistory(parsed.filter(isValidFactCheckResult));
        }
      }
    } catch (e) {
      console.error('Failed to load history from localStorage', e);
    }

    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const fetchLiveRadar = useCallback(async (targetLang: Language, forceRefresh = false) => {
    if (radarAbortRef.current) {
      radarAbortRef.current.abort();
    }
    const controller = new AbortController();
    radarAbortRef.current = controller;

    setIsRadarLoading(true);
    setRadarError(null);

    try {
      const params = new URLSearchParams({ lang: targetLang });
      if (forceRefresh) params.set('refresh', '1');

      const res = await fetch(`/api/rumor-radar?${params.toString()}`, {
        signal: controller.signal,
      });

      if (!res.ok) {
        const data: { error?: string } = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to load live rumor radar');
      }

      const payload: RumorRadarResponse = await res.json();
      setRumorItems(Array.isArray(payload.items) ? payload.items : []);
      setSampleClaims(Array.isArray(payload.sampleClaims) ? payload.sampleClaims : []);
      setRadarUpdatedAt(payload.updatedAt || new Date().toISOString());
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      console.error('Rumor radar fetch error:', err);
      const message = err instanceof Error ? err.message : '';
      setRadarError(
        message ||
          (targetLang === 'bn'
            ? 'লাইভ গুজব রাডার লোড করা যায়নি। পুনরায় চেষ্টা করুন।'
            : 'Unable to load live news radar. Please retry.')
      );
    } finally {
      if (radarAbortRef.current === controller) {
        setIsRadarLoading(false);
      }
    }
  }, []);

  // Load live radar on mount, on language change, and auto-refresh every 5 minutes
  useEffect(() => {
    void fetchLiveRadar(language, false);

    const interval = window.setInterval(() => {
      void fetchLiveRadar(language, true);
    }, RADAR_REFRESH_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
      if (radarAbortRef.current) {
        radarAbortRef.current.abort();
      }
    };
  }, [language, fetchLiveRadar]);

  const scrollToResult = () => {
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      const el = document.getElementById('result-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const persistHistory = (updated: FactCheckResult[]) => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to persist history', e);
    }
  };

  const saveToHistory = (newResult: FactCheckResult) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.claim !== newResult.claim);
      const updated = [newResult, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      persistHistory(updated);
      return updated;
    });
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      persistHistory(updated);
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear history', e);
    }
  };

  const handleVerify = async (claim: string, imageBase64?: string) => {
    const requestId = ++verifySeqRef.current;
    setIsLoading(true);
    setErrorNotice(null);
    setCurrentStepIndex(0);

    const stepTimer = window.setInterval(() => {
      setCurrentStepIndex((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1800);

    try {
      const res = await fetch('/api/verify-fact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim,
          imageBase64,
          language,
        }),
      });

      if (!res.ok) {
        const data: { error?: string } = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Server error verifying fact');
      }

      const factCheckResult: FactCheckResult = await res.json();
      if (requestId !== verifySeqRef.current) return;

      setCurrentResult(factCheckResult);
      saveToHistory(factCheckResult);
      setActiveTab('verify');
      scrollToResult();
    } catch (err: unknown) {
      if (requestId !== verifySeqRef.current) return;
      console.error('Verification error:', err);
      const message = err instanceof Error ? err.message : '';
      setErrorNotice(
        message ||
          (language === 'bn'
            ? 'যাচাই করতে সমস্যা হয়েছে। অনুগ্রহ করে ইন্টারনেট সংযোগ বা দাবিটি পুনরায় পরীক্ষা করুন।'
            : 'Failed to verify claim. Please check network connection and retry.')
      );
    } finally {
      window.clearInterval(stepTimer);
      if (requestId === verifySeqRef.current) {
        setIsLoading(false);
        setCurrentStepIndex(0);
      }
    }
  };

  const handleSelectRadarClaim = (claimText: string) => {
    setActiveTab('verify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void handleVerify(claimText);
  };

  const isBn = language === 'bn';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans antialiased">
      {/* Navigation Header */}
      <Header
        language={language}
        onLanguageChange={(nextLang) => {
          setLanguage(nextLang);
          setErrorNotice(null);
        }}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setErrorNotice(null);
        }}
        onOpenHistory={() => setIsHistoryDrawerOpen(true)}
        historyCount={history.length}
        onOpenBotModal={() => setIsBotModalOpen(true)}
      />

      {/* Centered Hero Banner */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 py-7 sm:py-9">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-2.5">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            {isBn ? 'রিয়েল-টাইম লাইভ নিউজ যাচাইকরণ' : 'Real-Time Live News Verification'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {isBn ? (
              <>
                গুজব রুখুন, জানুন <span className="text-blue-600 dark:text-blue-400">সত্য তথ্য</span>
              </>
            ) : (
              <>
                Combat Disinformation with <span className="text-blue-600 dark:text-blue-400">Live Evidence</span>
              </>
            )}
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {isBn
              ? 'বর্তমান সংবাদ ও লাইভ সোর্স লিংকের ভিত্তিতে যেকোনো দাবি বা স্ক্রিনশট তাৎক্ষণিকভাবে যাচাই করুন।'
              : 'Verify viral posts, headlines, and screenshots against present-day news reports with transparent citations and trust scoring.'}
          </p>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Error notification alert */}
        {errorNotice && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-800 dark:text-rose-200"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" strokeWidth={1.75} />
            <div className="flex-1">
              <p className="font-semibold">{isBn ? 'যাচাইকরণে বিঘ্ন ঘটেছে' : 'Verification Issue'}</p>
              <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300 mt-0.5">{errorNotice}</p>
            </div>
            <button
              type="button"
              onClick={() => setErrorNotice(null)}
              className="text-xs font-semibold underline underline-offset-2 text-rose-800 dark:text-rose-200 hover:text-rose-950 dark:hover:text-white cursor-pointer shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              {isBn ? 'ঠিক আছে' : 'Dismiss'}
            </button>
          </div>
        )}

        {/* Tab 1: Verification Form & Active Verdict Card */}
        {activeTab === 'verify' && (
          <div className="space-y-8">
            <VerificationForm
              language={language}
              onVerify={handleVerify}
              isLoading={isLoading}
              currentStepIndex={currentStepIndex}
              sampleClaims={sampleClaims}
              isSamplesLoading={isRadarLoading}
            />

            {/* Verdict Display */}
            {currentResult && (
              <div id="result-section" className="scroll-mt-20">
                <VerdictCard result={currentResult} language={language} />
              </div>
            )}

            {/* Live Rumor Radar Highlights */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm dark:shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {isBn ? 'সাম্প্রতিক লাইভ গুজব ও ফ্যাক্ট-চেক' : 'Latest Live Fact-Checks & Rumors'}
                  </h2>
                  {radarUpdatedAt && (
                    <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                      {isBn
                        ? `সর্বশেষ হালনাগাদ: ${formatRelativeTime(radarUpdatedAt, language)}`
                        : `Last updated ${formatRelativeTime(radarUpdatedAt, language)}`}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => void fetchLiveRadar(language, true)}
                    disabled={isRadarLoading}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-50 transition-colors duration-150 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isRadarLoading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                    <span>{isBn ? 'রিফ্রেশ' : 'Refresh'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('radar')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-150 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <span>{isBn ? 'সবগুলো দেখুন' : 'View Full Radar'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              {isRadarLoading && rumorItems.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50"
                    />
                  ))}
                </div>
              ) : radarError && rumorItems.length === 0 ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-sm text-amber-900 dark:text-amber-200">
                  <span>{radarError}</span>
                  <button
                    type="button"
                    onClick={() => void fetchLiveRadar(language, true)}
                    className="font-semibold underline underline-offset-2 cursor-pointer shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    {isBn ? 'আবার চেষ্টা' : 'Retry'}
                  </button>
                </div>
              ) : rumorItems.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                  {isBn ? 'এই মুহূর্তে কোনো নতুন লাইভ সংবাদ পাওয়া যায়নি।' : 'No recent live headlines available right now.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {rumorItems.slice(0, 3).map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => handleSelectRadarClaim(item.claim)}
                      className="group text-left cursor-pointer rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 p-4 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-slate-800 transition-colors duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs mb-2">
                          <span className="font-medium text-slate-500 dark:text-slate-400 truncate">
                            {isBn ? item.categoryLabelBn : item.categoryLabelEn}
                          </span>
                          <span
                            className={`font-semibold shrink-0 ${
                              item.verdictType === 'fake'
                                ? 'text-rose-700 dark:text-rose-400'
                                : item.verdictType === 'true'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : item.verdictType === 'misleading'
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {item.verdict}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-300 line-clamp-2 leading-snug transition-colors duration-150">
                          {item.title}
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/70 flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
                          {formatRelativeTime(item.publishedAt, language)}
                        </span>
                        <span className="font-medium text-blue-600 dark:text-blue-400 flex items-center gap-0.5 shrink-0">
                          <span>{isBn ? 'যাচাই' : 'Verify'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 2: Full Live Rumor Radar */}
        {activeTab === 'radar' && (
          <RumorRadar
            items={rumorItems}
            language={language}
            updatedAt={radarUpdatedAt}
            isLoading={isRadarLoading}
            error={radarError}
            onRefresh={() => void fetchLiveRadar(language, true)}
            onSelectClaim={handleSelectRadarClaim}
          />
        )}
      </main>

      {/* History Drawer Modal */}
      <HistoryDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
        history={history}
        onSelectResult={(res) => {
          setCurrentResult(res);
          setActiveTab('verify');
          scrollToResult();
        }}
        onDeleteItem={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
        language={language}
      />

      {/* Live Telegram Bot Preview Modal */}
      <TelegramBotModal
        isOpen={isBotModalOpen}
        onClose={() => setIsBotModalOpen(false)}
        language={language}
      />

      {/* Footer */}
      <Footer language={language} onOpenBotModal={() => setIsBotModalOpen(true)} />
    </div>
  );
}
