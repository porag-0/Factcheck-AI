import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { VerificationForm } from './components/VerificationForm';
import { VerdictCard } from './components/VerdictCard';
import { RumorRadar } from './components/RumorRadar';
import { TelegramBotModal } from './components/TelegramBotModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { Footer } from './components/Footer';
import { FactCheckResult, Language, RumorRadarItem } from './types';
import { INITIAL_RUMOR_RADAR } from './data/mockRumors';
import { AlertCircle, Sparkles, CheckCircle, ShieldCheck, ArrowUpRight } from 'lucide-react';

export default function App() {
  const [language, setLanguage] = useState<Language>('bn');
  const [activeTab, setActiveTab] = useState<'verify' | 'radar' | 'history'>('verify');
  const [currentResult, setCurrentResult] = useState<FactCheckResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [isBotModalOpen, setIsBotModalOpen] = useState(false);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [history, setHistory] = useState<FactCheckResult[]>([]);
  const [rumorItems] = useState<RumorRadarItem[]>(INITIAL_RUMOR_RADAR);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('factcheck_ai_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load history from localStorage', e);
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = (newResult: FactCheckResult) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.claim !== newResult.claim);
      const updated = [newResult, ...filtered].slice(0, 30);
      try {
        localStorage.setItem('factcheck_ai_history', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to persist history', e);
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('factcheck_ai_history');
    } catch (e) {
      console.error(e);
    }
  };

  const handleVerify = async (claim: string, imageBase64?: string) => {
    setIsLoading(true);
    setErrorNotice(null);
    setCurrentStepIndex(0);

    // Step simulation intervals for pleasant user feedback while backend performs live RAG
    const stepTimer = setInterval(() => {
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
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Server error verifying fact');
      }

      const factCheckResult: FactCheckResult = await res.json();
      setCurrentResult(factCheckResult);
      saveToHistory(factCheckResult);
      setActiveTab('verify');

      // Smooth scroll to result
      setTimeout(() => {
        const el = document.getElementById('result-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } catch (err: any) {
      console.error('Verification error:', err);
      setErrorNotice(
        err.message || (language === 'bn' 
          ? 'যাচাই করতে সমস্যা হয়েছে। অনুগ্রহ করে ইন্টারনেট কানেকশন বা দাবিটি পুনরায় পরীক্ষা করুন।' 
          : 'Failed to verify claim. Please check network connection and retry.')
      );
    } finally {
      clearInterval(stepTimer);
      setIsLoading(false);
      setCurrentStepIndex(0);
    }
  };

  const handleSelectRadarClaim = (claimText: string) => {
    setActiveTab('verify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleVerify(claimText);
  };

  const isBn = language === 'bn';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Navigation Header */}
      <Header
        language={language}
        onLanguageChange={setLanguage}
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'history') {
            setIsHistoryDrawerOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        historyCount={history.length}
        onOpenBotModal={() => setIsBotModalOpen(true)}
      />

      {/* Hero Mini Banner */}
      <div className="bg-gradient-to-b from-blue-50/50 via-white to-slate-50 border-b border-slate-200/60 py-6 sm:py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100/70 px-3.5 py-1 text-xs font-bold text-blue-800 border border-blue-200/80">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            <span>{isBn ? 'এআই রিয়েল-টাইম সার্চ গ্রাউন্ডিং প্রযুক্তি' : 'AI Real-Time Search Grounding Engine'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {isBn ? (
              <>
                গুজব রুখুন, জানুন <span className="text-blue-600">সত্য তথ্য</span>
              </>
            ) : (
              <>
                Combat Disinformation with <span className="text-blue-600">Verified Evidence</span>
              </>
            )}
          </h1>
          <p className="mx-auto max-w-2xl text-xs sm:text-base text-slate-600">
            {isBn
              ? 'সোশ্যাল মিডিয়ায় ছড়িয়ে পড়া খবর ও দাবির সত্যতা ১ মিনিটের মধ্যে যাচাই করুন। মূল সোর্স লিংক, অফিসিয়াল গেজেট ও ট্রাস্ট স্কোরসহ রিপোর্ট পান।'
              : 'Cross-examine viral posts, screenshots, and rumors in seconds with verifiable source citations, trust scoring, and hallucination guardrails.'}
          </p>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Error notification alert */}
        {errorNotice && (
          <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-sm">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-rose-600" />
            <div className="flex-1">
              <p className="font-semibold">{isBn ? 'যাচাইকরণে বিঘ্ন ঘটেছে' : 'Verification Issue'}</p>
              <p className="text-xs text-rose-700 mt-0.5">{errorNotice}</p>
            </div>
            <button
              onClick={() => setErrorNotice(null)}
              className="text-xs font-semibold underline text-rose-800 hover:text-rose-900"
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
            />

            {/* Verdict Display */}
            {currentResult && (
              <div id="result-section" className="scroll-mt-20">
                <VerdictCard result={currentResult} language={language} />
              </div>
            )}

            {/* Quick Rumor Radar Highlight when in verify tab */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {isBn ? 'আজকের ট্রেন্ডিং গুজব (লাইভ রাডার)' : 'Today\'s Viral Rumor Highlights'}
                  </h3>
                </div>

                <button
                  onClick={() => setActiveTab('radar')}
                  className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition"
                >
                  <span>{isBn ? 'সবগুলো দেখুন' : 'View Full Radar'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {rumorItems.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelectRadarClaim(item.claim)}
                    className="cursor-pointer rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 hover:border-blue-300 hover:bg-blue-50/30 hover:shadow-xs transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="font-semibold text-slate-500">
                          {isBn ? item.categoryLabelBn : item.categoryLabelEn}
                        </span>
                        <span className={`font-bold ${item.verdictType === 'fake' ? 'text-rose-600' : 'text-amber-600'}`}>
                          {item.verdict}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-800 line-clamp-2">
                        {item.title}
                      </p>
                    </div>
                    <p className="mt-3 text-[11px] font-semibold text-blue-600 flex items-center justify-end gap-1">
                      <span>{isBn ? 'যাচাই রিপোর্ট' : 'Verify'}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Full Live Rumor Radar */}
        {activeTab === 'radar' && (
          <RumorRadar
            items={rumorItems}
            language={language}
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
          setTimeout(() => {
            const el = document.getElementById('result-section');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        onClearHistory={handleClearHistory}
        language={language}
      />

      {/* Telegram Bot Simulation Modal */}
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
