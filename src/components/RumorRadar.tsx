import React, { useState } from 'react';
import {
  Radio,
  Search,
  ExternalLink,
  Clock,
  ArrowRight,
  AlertTriangle,
  CheckCircle,
  XCircle,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import type { RumorRadarItem, Language, VerdictType } from '../types';
import { formatDateTime, formatRelativeTime, isSafeHttpUrl } from '../utils/helpers';

interface RumorRadarProps {
  items: RumorRadarItem[];
  language: Language;
  updatedAt: string | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSelectClaim: (claim: string) => void;
}

export const RumorRadar: React.FC<RumorRadarProps> = ({
  items,
  language,
  updatedAt,
  isLoading,
  error,
  onRefresh,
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
    { id: 'politics', labelBn: 'জাতীয় ও অর্থনীতি', labelEn: 'National & Economy' },
    { id: 'social', labelBn: 'সোশ্যাল মিডিয়া', labelEn: 'Social Media' },
  ];

  const query = searchQuery.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.claim.toLowerCase().includes(query) ||
      item.sourceName.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  const getVerdictBadge = (type: VerdictType, text: string) => {
    switch (type) {
      case 'fake':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 dark:bg-rose-950/70 px-2 py-0.5 text-xs font-semibold text-rose-800 dark:text-rose-300">
            <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
            {text}
          </span>
        );
      case 'true':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
            {text}
          </span>
        );
      case 'misleading':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 dark:bg-amber-950/70 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />
            {text}
          </span>
        );
      case 'unverified':
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
            {text}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shrink-0">
              <Radio className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                {isBn ? 'লাইভ গুজব রাডার' : 'Live Rumor Radar'}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                {isBn
                  ? 'বর্তমান সংবাদ ও ফ্যাক্ট-চেকিং ফিড থেকে নিয়মিত আপডেট হওয়া সাম্প্রতিক দাবি ও গুজব'
                  : 'Continuously updated from present-day news and fact-checking feeds'}
              </p>
              {updatedAt && (
                <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {isBn
                    ? `সর্বশেষ আপডেট: ${formatDateTime(updatedAt, language)}`
                    : `Last updated: ${formatDateTime(updatedAt, language)}`}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
            <span className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap">
              {isBn ? `মোট ${items.length}টি ইস্যু` : `${items.length} Live Issues`}
            </span>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 disabled:opacity-50 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
              <span>{isBn ? 'আপডেট' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Filter bar & Search */}
        <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="relative w-full sm:w-72 shrink-0">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 dark:text-slate-400" strokeWidth={1.75} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isBn ? 'কীওয়ার্ড বা উৎস দিয়ে খুঁজুন...' : 'Search rumors or source...'}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-2 pl-9 pr-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors duration-150"
            />
          </div>

          <div className="flex w-full overflow-x-auto gap-1.5 pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300'
                }`}
              >
                {isBn ? cat.labelBn : cat.labelEn}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Error Notice */}
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-900 dark:text-amber-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="text-xs font-semibold underline underline-offset-2 cursor-pointer shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {isBn ? 'আবার চেষ্টা' : 'Retry'}
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {isLoading && items.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-52 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <div className="h-4 w-1/3 rounded bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-5 w-4/5 rounded bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-14 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-4 w-2/3 rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          ))}
        </div>
      ) : (
        /* Rumor List */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-400 dark:hover:border-blue-500 transition-colors duration-150"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {isBn ? item.categoryLabelBn : item.categoryLabelEn}
                  </span>
                  {getVerdictBadge(item.verdictType, item.verdict)}
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-150">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200/80 dark:border-slate-800 leading-relaxed">
                  "{item.claim}"
                </p>

                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {isBn ? 'সংক্ষিপ্ত তথ্য' : 'Report summary'}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {isBn ? item.debunkSnippetBn : item.debunkSnippetEn}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex items-center gap-1 shrink-0 font-mono tabular-nums">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {formatRelativeTime(item.publishedAt, language)}
                  </span>
                  {isSafeHttpUrl(item.sourceUrl) ? (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 truncate"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                      <span className="truncate">{item.sourceName}</span>
                    </a>
                  ) : (
                    <span className="truncate">{item.sourceName}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectClaim(item.claim)}
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span>{isBn ? 'বিশদ যাচাই করুন' : 'Verify details'}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!isLoading && filteredItems.length === 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-12 text-center text-slate-600 dark:text-slate-400">
          <p className="text-sm font-medium">
            {isBn ? 'এই অনুসন্ধানে কোনো গুজব পাওয়া যায়নি।' : 'No rumors matched your search or filter.'}
          </p>
        </div>
      )}
    </div>
  );
};
