import React from 'react';
import { ShieldCheck, Radio, MessageSquare, History, SearchCheck, Sun, Moon } from 'lucide-react';
import type { Language } from '../types';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  activeTab: 'verify' | 'radar';
  onTabChange: (tab: 'verify' | 'radar') => void;
  onOpenHistory: () => void;
  historyCount: number;
  onOpenBotModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  activeTab,
  onTabChange,
  onOpenHistory,
  historyCount,
  onOpenBotModal,
}) => {
  const isBn = language === 'bn';
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <button
          type="button"
          className="flex items-center gap-2.5 cursor-pointer text-left shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          onClick={() => onTabChange('verify')}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shrink-0">
            <ShieldCheck className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <span className="block text-lg font-semibold leading-tight tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
              FactCheck <span className="text-blue-600 dark:text-blue-400">AI</span>
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-tight hidden sm:block whitespace-nowrap">
              {isBn
                ? 'রিয়েল-টাইম তথ্য ও গুজব যাচাইকরণ'
                : 'Real-time claim & rumor verification'}
            </p>
          </div>
        </button>

        {/* Center Navigation Tabs */}
        <nav
          aria-label={isBn ? 'প্রধান নেভিগেশন' : 'Primary navigation'}
          className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-800 p-1 text-sm"
        >
          <button
            type="button"
            id="nav-verify-tab"
            onClick={() => onTabChange('verify')}
            aria-current={activeTab === 'verify' ? 'page' : undefined}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              activeTab === 'verify'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 font-semibold border border-slate-200/80 dark:border-slate-700 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 font-medium border border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <SearchCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{isBn ? 'ফ্যাক্ট চেক' : 'Verify Fact'}</span>
          </button>

          <button
            type="button"
            id="nav-radar-tab"
            onClick={() => onTabChange('radar')}
            aria-current={activeTab === 'radar' ? 'page' : undefined}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              activeTab === 'radar'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 font-semibold border border-slate-200/80 dark:border-slate-700 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 font-medium border border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Radio className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{isBn ? 'গুজব রাডার' : 'Rumor Radar'}</span>
          </button>

          <button
            type="button"
            id="nav-history-tab"
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-slate-600 dark:text-slate-300 font-medium border border-transparent hover:text-slate-900 dark:hover:text-white transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <History className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">{isBn ? 'ইতিহাস' : 'History'}</span>
            {historyCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/70 px-1 font-mono text-xs font-medium tabular-nums text-blue-700 dark:text-blue-200">
                {historyCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right Actions: Telegram, Theme Toggle & Language Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="header-telegram-btn"
            onClick={onOpenBotModal}
            className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            title={isBn ? 'টেলিগ্রাম বট প্রিভিউ' : 'Telegram Bot Preview'}
          >
            <MessageSquare className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" strokeWidth={1.75} />
            <span>{isBn ? 'টেলিগ্রাম বট' : 'Telegram Bot'}</span>
          </button>

          <button
            type="button"
            id="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={
              isDark
                ? isBn
                  ? 'লাইট মোডে পরিবর্তন করুন'
                  : 'Switch to light mode'
                : isBn
                  ? 'ডার্ক মোডে পরিবর্তন করুন'
                  : 'Switch to dark mode'
            }
            title={
              isDark
                ? isBn
                  ? 'লাইট মোড'
                  : 'Light mode'
                : isBn
                  ? 'ডার্ক মোড'
                  : 'Dark mode'
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors duration-150 cursor-pointer shrink-0"
          >
            {isDark ? <Sun className="h-4 w-4" strokeWidth={1.75} /> : <Moon className="h-4 w-4" strokeWidth={1.75} />}
          </button>

          <div
            className="flex h-9 items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium"
            role="group"
            aria-label={isBn ? 'ভাষা নির্বাচন' : 'Language switcher'}
          >
            <button
              type="button"
              id="lang-bn-btn"
              onClick={() => onLanguageChange('bn')}
              aria-pressed={isBn}
              className={`h-full rounded-md px-2.5 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isBn
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              id="lang-en-btn"
              onClick={() => onLanguageChange('en')}
              aria-pressed={!isBn}
              className={`h-full rounded-md px-2.5 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                !isBn
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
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
