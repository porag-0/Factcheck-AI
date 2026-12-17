import React from 'react';
import { ShieldCheck, Globe2, Radio, MessageSquare, History, Sparkles } from 'lucide-react';
import { Language } from '../types';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  activeTab: 'verify' | 'radar' | 'history';
  onTabChange: (tab: 'verify' | 'radar' | 'history') => void;
  historyCount: number;
  onOpenBotModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  activeTab,
  onTabChange,
  historyCount,
  onOpenBotModal,
}) => {
  const isBn = language === 'bn';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onTabChange('verify')}>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-600 via-blue-600 to-indigo-700 text-white shadow-md shadow-blue-500/20">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-slate-900">
                FactCheck <span className="text-blue-600">AI</span>
              </span>
              <span className="hidden sm:inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200/60">
                {isBn ? 'ফ্যাক্টচেক এআই' : 'v1.0 Pro'}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              {isBn 
                ? 'রিয়েল-টাইম তথ্য ও গুজব যাচাইকরণ প্ল্যাটফর্ম' 
                : 'Real-time Rumor & Disinformation Intelligence'}
            </p>
          </div>
        </div>

        {/* Center Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2 rounded-xl bg-slate-100 p-1 text-sm font-medium">
          <button
            id="nav-verify-tab"
            onClick={() => onTabChange('verify')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all ${
              activeTab === 'verify'
                ? 'bg-white text-blue-600 shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>{isBn ? 'ফ্যাক্ট চেক' : 'Verify Fact'}</span>
          </button>

          <button
            id="nav-radar-tab"
            onClick={() => onTabChange('radar')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all ${
              activeTab === 'radar'
                ? 'bg-white text-blue-600 shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Radio className="h-4 w-4 text-rose-500 animate-pulse" />
            <span>{isBn ? 'গুজব রাডার' : 'Rumor Radar'}</span>
          </button>

          <button
            id="nav-history-tab"
            onClick={() => onTabChange('history')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all ${
              activeTab === 'history'
                ? 'bg-white text-blue-600 shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="h-4 w-4" />
            <span>{isBn ? 'ইতিহাস' : 'History'}</span>
            {historyCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                {historyCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right Actions: Bot info & Language Switcher */}
        <div className="flex items-center gap-2">
          {/* Telegram Bot shortcut */}
          <button
            id="header-telegram-btn"
            onClick={onOpenBotModal}
            className="hidden md:flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-600 transition"
            title="Telegram Bot Integration"
          >
            <MessageSquare className="h-3.5 w-3.5 text-sky-500" />
            <span>Telegram Bot</span>
          </button>

          {/* Language Switcher */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold shadow-xs">
            <button
              id="lang-bn-btn"
              onClick={() => onLanguageChange('bn')}
              className={`rounded-md px-2.5 py-1 transition ${
                isBn ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
            <button
              id="lang-en-btn"
              onClick={() => onLanguageChange('en')}
              className={`rounded-md px-2.5 py-1 transition ${
                !isBn ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
