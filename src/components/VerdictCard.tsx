import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  Copy,
  Check,
  ShieldAlert,
  BookOpen,
  Layers,
  Clock,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import type { FactCheckResult, Language, VerdictType } from '../types';
import { copyTextToClipboard, formatDateTime, formatRelativeTime, isSafeHttpUrl } from '../utils/helpers';

interface VerdictCardProps {
  result: FactCheckResult;
  language: Language;
}

export const VerdictCard: React.FC<VerdictCardProps> = ({ result, language }) => {
  const isBn = language === 'bn';
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const getVerdictStyle = (type: VerdictType) => {
    switch (type) {
      case 'fake':
        return {
          bg: 'bg-rose-50 border-rose-200 dark:bg-rose-950/35 dark:border-rose-900/70',
          badgeBg: 'bg-rose-700 text-white',
          textColor: 'text-rose-800 dark:text-rose-300',
          icon: <XCircle className="h-6 w-6 text-rose-700 dark:text-rose-400" strokeWidth={1.75} />,
          titleBn: 'মিথ্যা ও বিভ্রান্তিকর গুজব',
          titleEn: 'False / Fabricated Claim',
          meterColor: 'text-rose-600 dark:text-rose-400',
        };
      case 'true':
        return {
          bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/35 dark:border-emerald-900/70',
          badgeBg: 'bg-emerald-700 text-white',
          textColor: 'text-emerald-800 dark:text-emerald-300',
          icon: <CheckCircle2 className="h-6 w-6 text-emerald-700 dark:text-emerald-400" strokeWidth={1.75} />,
          titleBn: 'সত্য ও প্রমাণিত তথ্য',
          titleEn: 'Verified True Fact',
          meterColor: 'text-emerald-600 dark:text-emerald-400',
        };
      case 'misleading':
        return {
          bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/35 dark:border-amber-900/70',
          badgeBg: 'bg-amber-700 text-white',
          textColor: 'text-amber-800 dark:text-amber-300',
          icon: <AlertTriangle className="h-6 w-6 text-amber-700 dark:text-amber-400" strokeWidth={1.75} />,
          titleBn: 'বিভ্রান্তিকর / আংশিক সত্য',
          titleEn: 'Misleading / Out of Context',
          meterColor: 'text-amber-600 dark:text-amber-400',
        };
      case 'unverified':
      default:
        return {
          bg: 'bg-slate-50 border-slate-200 dark:bg-slate-800/70 dark:border-slate-700',
          badgeBg: 'bg-slate-700 dark:bg-slate-600 text-white',
          textColor: 'text-slate-800 dark:text-slate-200',
          icon: <HelpCircle className="h-6 w-6 text-slate-600 dark:text-slate-300" strokeWidth={1.75} />,
          titleBn: 'অনির্ধারিত / তথ্যের অভাব',
          titleEn: 'Unverified / Inconclusive',
          meterColor: 'text-slate-600 dark:text-slate-300',
        };
    }
  };

  const style = getVerdictStyle(result.verdictType);
  const safeScore = Math.max(0, Math.min(100, Math.round(result.trustScore)));
  const safeSources = (result.sources || []).filter((source) => isSafeHttpUrl(source.url));

  const handleCopyAlert = async () => {
    const alertText =
      result.shareableText ||
      `[FactCheck AI Report]
Claim: "${result.claim}"
Verdict: ${result.verdict} (Truth Score: ${safeScore}%)
Summary: ${result.summary}
Sources: ${safeSources.map((s) => s.url).join(', ')}`;

    const copied = await copyTextToClipboard(alertText);
    setCopyStatus(copied ? 'copied' : 'failed');
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2500);
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm dark:shadow-none">
      {/* Top Verdict Banner */}
      <div className={`p-5 sm:p-7 border-b ${style.bg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="rounded-xl bg-white dark:bg-slate-900 p-2.5 border border-slate-200/80 dark:border-slate-700 shrink-0">
              {style.icon}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${style.badgeBg}`}>
                  {result.verdict}
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {formatDateTime(result.checkedAt, language, result.timestamp)}
                </span>
              </div>
              <h3 className={`mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight ${style.textColor}`}>
                {isBn ? style.titleBn : style.titleEn}
              </h3>
            </div>
          </div>

          {/* Truth Score Radial Meter */}
          <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-slate-900 px-4 py-3 border border-slate-200 dark:border-slate-700 self-start sm:self-auto shrink-0">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 36 36">
                <path
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="3.25"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={style.meterColor}
                  strokeDasharray={`${safeScore}, 100`}
                  strokeWidth="3.25"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {safeScore}%
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isBn ? 'সত্যতার স্কোর' : 'Truth score'}
              </p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {safeScore >= 75
                  ? isBn
                    ? 'সম্ভবত সত্য'
                    : 'Likely true'
                  : safeScore >= 30
                    ? isBn
                      ? 'মিশ্র / অনির্ধারিত'
                      : 'Mixed / uncertain'
                    : isBn
                      ? 'সম্ভবত মিথ্যা'
                      : 'Likely false'}
              </p>
            </div>
          </div>
        </div>

        {/* Claim Recap Box */}
        <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            {isBn ? 'যাচাইকৃত মূল দাবি' : 'Original claim examined'}
          </p>
          <p className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
            "{result.claim}"
          </p>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-5 sm:p-7 space-y-6">
        {/* Executive Summary */}
        {result.summary && (
          <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/35 p-4 border border-blue-200/80 dark:border-blue-900/70">
            <h4 className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1.5">
              {isBn ? 'সারসংক্ষেপ' : 'Executive summary'}
            </h4>
            <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
              {result.summary}
            </p>
          </div>
        )}

        {/* Detailed Explanation */}
        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" strokeWidth={1.75} />
            <span>{isBn ? 'বিশদ প্রামাণ্য বিশ্লেষণ ও প্রেক্ষাপট' : 'Detailed fact-checking analysis'}</span>
          </h4>
          <div className="report-prose max-w-none text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50/70 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <ReactMarkdown>{result.explanation}</ReactMarkdown>
          </div>
        </div>

        {/* Sub-Claims Breakdown */}
        {result.claimBreakdown && result.claimBreakdown.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5 flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" strokeWidth={1.75} />
              <span>{isBn ? 'দাবির খণ্ডাংশ বিশ্লেষণ' : 'Claim elements breakdown'}</span>
            </h4>
            <div className="space-y-2">
              {result.claimBreakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 p-3.5"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.subClaim}
                    </p>
                    {item.note && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">{item.note}</p>
                    )}
                  </div>
                  <span
                    className={`self-start sm:self-center rounded-md px-2.5 py-1 text-xs font-semibold shrink-0 ${
                      item.status === 'fake'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                        : item.status === 'true'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : item.status === 'misleading'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sources & Citations */}
        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5 flex items-center gap-2">
            <ExternalLink className="h-4 w-4 text-blue-600 dark:text-blue-400" strokeWidth={1.75} />
            <span>
              {isBn ? 'প্রমাণের রেফারেন্স ও যাচাইকৃত উৎস' : 'Verified evidence & sources'}
            </span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {safeSources.length > 0 ? (
              safeSources.map((source, index) => (
                <a
                  key={`${source.url}-${index}`}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 p-3.5 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-slate-800 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-mono text-xs font-medium tabular-nums group-hover:bg-blue-600 group-hover:text-white transition-colors duration-150">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-150">
                      {source.title || source.publisher || source.domain || 'Verified reference'}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-mono truncate mt-0.5 tabular-nums">
                      {source.publisher || source.domain || source.url}
                      {source.publishedAt ? ` · ${formatRelativeTime(source.publishedAt, language)}` : ''}
                    </p>
                  </div>
                </a>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {isBn ? 'কোনো সরাসরি ওয়েব লিংক পাওয়া যায়নি।' : 'No direct web URLs retrieved.'}
              </p>
            )}
          </div>
        </div>

        {/* Safety Advisory */}
        {result.safetyAdvisory && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/35 p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <h5 className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                  {isBn ? 'জনসচেতনতামূলক পরামর্শ' : 'Public awareness advisory'}
                </h5>
                <p className="text-sm text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {result.safetyAdvisory}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions: Copy Debunk Message & Attribution */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
          <button
            type="button"
            id="copy-debunk-btn"
            onClick={() => void handleCopyAlert()}
            className="flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="h-4 w-4 text-emerald-400 dark:text-emerald-200" strokeWidth={2} />
                <span>{isBn ? 'কপি হয়েছে' : 'Copied'}</span>
              </>
            ) : copyStatus === 'failed' ? (
              <span>{isBn ? 'কপি করা যায়নি' : 'Copy failed'}</span>
            ) : (
              <>
                <Copy className="h-4 w-4" strokeWidth={1.75} />
                <span>{isBn ? 'খণ্ডন মেসেজ কপি করুন (WhatsApp/FB)' : 'Copy debunk text (WhatsApp/FB)'}</span>
              </>
            )}
          </button>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? `${safeSources.length}টি উৎসের সাথে মিলিয়ে প্রস্তুত`
              : `Cross-checked against ${safeSources.length} sources`}
          </p>
        </div>
      </div>
    </article>
  );
};
