import React from 'react';
import { ShieldCheck, Globe2, BookOpen, Lock, MessageSquare } from 'lucide-react';
import { Language } from '../types';

interface FooterProps {
  language: Language;
  onOpenBotModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ language, onOpenBotModal }) => {
  const isBn = language === 'bn';

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-400 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & Mission */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                FactCheck <span className="text-blue-400">AI</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md">
              {isBn
                ? 'অনলাইন ভুয়া খবর ও বিভ্রান্তিকর তথ্যের বিরুদ্ধে নিরপেক্ষ রিয়েল-টাইম এআই গার্ডরেইল। নির্ভরযোগ্য সার্চ গ্রাউন্ডিং, অফিসিয়াল তথ্যকোষ ও আন্তর্জাতিক ফ্যাক্ট-চেকিং নীতিমালার সমন্বয়ে তৈরি।'
                : 'Real-time automated AI rumor verification engine leveraging search grounding, transparent source citations, and hallucination guardrails to combat digital disinformation.'}
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {isBn ? 'সক্রিয় সার্ভার ও সার্চ গ্রাউন্ডিং' : 'Active Grounded Engine'}
              </span>
              <span>•</span>
              <span>{isBn ? 'বাংলা ও ইংরেজি দ্বিভাষিক সমর্থন' : 'Bengali & English Support'}</span>
            </div>
          </div>

          {/* Col 2: Architecture & Guardrails */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              {isBn ? 'প্রযুক্তি ও নীতিমালা' : 'Methodology & Standards'}
            </h5>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-blue-400" />
                <span>{isBn ? 'IFCN ফ্যাক্ট-চেকিং নীতিমালা' : 'IFCN Code of Principles'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-blue-400" />
                <span>{isBn ? 'অ্যান্টি-হ্যালোসিনেশন ফিল্টার' : 'Anti-Hallucination Guardrails'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe2 className="h-3.5 w-3.5 text-blue-400" />
                <span>{isBn ? 'রিয়েল-টাইম সার্চ ইনডেক্স' : 'Real-Time Web Indexing'}</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Integrations & Community */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              {isBn ? 'ইন্টিগ্রেশন ও বট' : 'Integrations'}
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={onOpenBotModal}
                  className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{isBn ? 'টেলিগ্রাম বট কানেকশন' : 'Telegram Bot API'}</span>
                </button>
              </li>
              <li className="text-slate-500">
                {isBn ? 'হোয়াটসঅ্যাপ গ্রুপ ইন্টিগ্রেশন (পরবর্তী ধাপ)' : 'WhatsApp Integration (Phase 4)'}
              </li>
              <li className="text-slate-500">
                {isBn ? 'পাবলিক রেস্ট এপিআই (/api/verify-fact)' : 'Public REST API Engine'}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FactCheck AI. {isBn ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}</p>
        </div>
      </div>
    </footer>
  );
};
