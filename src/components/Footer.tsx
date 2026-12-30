import React from 'react';
import { ShieldCheck, Globe2, BookOpen, Lock, MessageSquare } from 'lucide-react';
import type { Language } from '../types';

interface FooterProps {
  language: Language;
  onOpenBotModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ language, onOpenBotModal }) => {
  const isBn = language === 'bn';

  return (
    <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & Mission */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                <ShieldCheck className="h-5 w-5" strokeWidth={2} />
              </div>
              <span className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                FactCheck <span className="text-blue-600 dark:text-blue-400">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md">
              {isBn
                ? 'বর্তমান সংবাদ ও নির্ভরযোগ্য উৎসের ভিত্তিতে বাংলা ও ইংরেজি দাবি এবং স্ক্রিনশট যাচাই করার রিয়েল-টাইম ফ্যাক্ট-চেকিং প্ল্যাটফর্ম।'
                : 'Real-time bilingual fact-checking platform that cross-checks claims and screenshots against current published news with dated source links.'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'বাংলা ও ইংরেজি দ্বিভাষিক সমর্থন · ব্রাউজারে স্থানীয় ইতিহাস সংরক্ষিত থাকে'
                : 'Bengali and English support · History stays stored locally in your browser'}
            </p>
          </div>

          {/* Col 2: Methodology */}
          <div>
            <h5 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {isBn ? 'প্রযুক্তি ও নীতিমালা' : 'Methodology'}
            </h5>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" strokeWidth={1.75} />
                <span>{isBn ? 'IFCN ফ্যাক্ট-চেকিং নীতিমালা' : 'IFCN verification principles'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" strokeWidth={1.75} />
                <span>{isBn ? 'সোর্স-ভিত্তিক বিশ্লেষণ' : 'Source-grounded analysis'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" strokeWidth={1.75} />
                <span>{isBn ? 'রিয়েল-টাইম সংবাদ অনুসন্ধান' : 'Live news cross-referencing'}</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Channels */}
          <div>
            <h5 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {isBn ? 'ইন্টিগ্রেশন' : 'Channels'}
            </h5>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenBotModal}
                  className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-150 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{isBn ? 'টেলিগ্রাম বট প্রিভিউ' : 'Telegram Bot Preview'}</span>
                </button>
              </li>
              <li className="text-slate-500 dark:text-slate-400">
                {isBn ? 'লাইভ গুজব রাডার (৫ মিনিট পরপর আপডেট)' : 'Live Rumor Radar (5-min refresh)'}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p className="tabular-nums">
            © {new Date().getFullYear()} FactCheck AI. {isBn ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}
          </p>
          <p>
            {isBn ? 'শেয়ার করার আগে মূল উৎসটি যাচাই করুন।' : 'Always verify original primary sources before sharing.'}
          </p>
        </div>
      </div>
    </footer>
  );
};
