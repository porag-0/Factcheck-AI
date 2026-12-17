import React, { useState } from 'react';
import { 
  Radio, 
  Search, 
  Filter, 
  ExternalLink, 
  Eye, 
  Clock, 
  ArrowRight, 
  AlertTriangle,
  Flame,
  CheckCircle,
  XCircle,
  Sparkles
} from 'lucide-react';
import { RumorRadarItem, Language, VerdictType } from '../types';

interface RumorRadarProps {
  items: RumorRadarItem[];
  language: Language;
  onSelectClaim: (claim: string) => void;
}

export const RumorRadar: React.FC<RumorRadarProps> = ({
  items,
  language,
  onSelectClaim,
}) => {
  const isBn = language === 'bn';
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', labelBn: 'সব গুজব', labelEn: 'All Rumors' },
    { id: 'holidays', labelBn: 'ছুটি ও প্রশাসন', labelEn: 'Holidays & Admin' },
    { id: 'health', labelBn: 'স্বাস্থ্য ও চিকিৎসা', labelEn: 'Health & Medical' },
    { id: 'tech', labelBn: 'বিজ্ঞান ও প্রযুক্তি', labelEn: 'Tech & Science' },
    { id: 'politics', labelBn: 'জাতীয় ও অর্থনীতি', labelEn: 'National & Economy' },
    { id: 'social', labelBn: 'সোশ্যাল মিডিয়া', labelEn: 'Social Media' },
  ];

  const filteredItems = items.filter((item) => {
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.claim.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const getVerdictBadge = (type: VerdictType, text: string) => {
    switch (type) {
      case 'fake':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
            <XCircle className="h-3.5 w-3.5" />
            {text}
          </span>
        );
      case 'true':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
            <CheckCircle className="h-3.5 w-3.5" />
            {text}
          </span>
        );
      case 'misleading':
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            {text}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl border border-rose-200/80 bg-gradient-to-r from-rose-50 via-red-50 to-orange-50 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-md shadow-rose-500/20">
              <Radio className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                  {isBn ? 'লাইভ গুজব রাডার (Live Rumor Radar)' : 'Live Rumor Radar'}
                </h3>
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white uppercase tracking-wider animate-pulse">
                  Live
                </span>
              </div>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                {isBn
                  ? 'সোশ্যাল মিডিয়া ও ইন্টারনেটে দ্রুত ছড়িয়ে পড়া আলোচিত গুজব ও ভুল তথ্যের রিয়েল-টাইম তালিকা'
                  : 'Real-time monitoring of viral misinformation, deceptive narratives, and verified debunks'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-white/80 px-3 py-2 rounded-xl border border-rose-200 self-start sm:self-auto">
            <Flame className="h-4 w-4 text-rose-600 animate-bounce" />
            <span>{isBn ? 'টপ ৫টি সক্রিয় ভাইরাল ইস্যু' : 'Top 5 Viral Issues Monitored'}</span>
          </div>
        </div>

        {/* Filter bar & Search */}
        <div className="mt-5 flex flex-col sm:flex-row items-center gap-3 pt-3 border-t border-rose-200/60">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isBn ? 'কীওয়ার্ড দিয়ে খুঁজুন...' : 'Search rumors...'}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs sm:text-sm text-slate-900 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-400/20"
            />
          </div>

          {/* Categories */}
          <div className="flex w-full overflow-x-auto gap-1.5 pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-rose-100/50 hover:text-slate-900 border border-slate-200'
                }`}
              >
                {isBn ? cat.labelBn : cat.labelEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Rumor List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-400 hover:shadow-lg hover:shadow-slate-100 transition"
          >
            <div>
              {/* Category & Status */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {isBn ? item.categoryLabelBn : item.categoryLabelEn}
                </span>
                {getVerdictBadge(item.verdictType, item.verdict)}
              </div>

              {/* Title & Claim */}
              <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition">
                {item.title}
              </h4>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                "{item.claim}"
              </p>

              {/* Debunk Snippet */}
              <div className="mt-3">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  {isBn ? 'ফ্যাক্টচেক এআই সারসংক্ষেপ:' : 'Debunk Findings:'}
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {isBn ? item.debunkSnippetBn : item.debunkSnippetEn}
                </p>
              </div>
            </div>

            {/* Bottom Meta & Action */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {item.date}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  {item.views}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectClaim(item.claim)}
                className="flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                <span>{isBn ? 'বিশদ যাচাই দেখুন' : 'Verify Details'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
