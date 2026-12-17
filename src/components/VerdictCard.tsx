import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  HelpCircle, 
  ExternalLink, 
  Share2, 
  Copy, 
  Check, 
  ShieldAlert, 
  BookOpen, 
  Layers, 
  Clock,
  Sparkles,
  Download
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { FactCheckResult, Language, VerdictType } from '../types';

interface VerdictCardProps {
  result: FactCheckResult;
  language: Language;
}

export const VerdictCard: React.FC<VerdictCardProps> = ({ result, language }) => {
  const isBn = language === 'bn';
  const [isCopied, setIsCopied] = useState(false);

  const getVerdictStyle = (type: VerdictType) => {
    switch (type) {
      case 'fake':
        return {
          bg: 'bg-rose-50 border-rose-200',
          badgeBg: 'bg-rose-600 text-white',
          textColor: 'text-rose-700',
          icon: <XCircle className="h-7 w-7 text-rose-600" />,
          titleBn: 'মিথ্যা ও বিভ্রান্তিকর গুজব',
          titleEn: 'False / Fabricated Claim',
          gradient: 'from-rose-500 to-red-600',
          meterBg: 'text-rose-600',
        };
      case 'true':
        return {
          bg: 'bg-emerald-50 border-emerald-200',
          badgeBg: 'bg-emerald-600 text-white',
          textColor: 'text-emerald-700',
          icon: <CheckCircle2 className="h-7 w-7 text-emerald-600" />,
          titleBn: 'সত্য ও প্রমাণিত তথ্য',
          titleEn: 'Verified True Fact',
          gradient: 'from-emerald-500 to-teal-600',
          meterBg: 'text-emerald-600',
        };
      case 'misleading':
        return {
          bg: 'bg-amber-50 border-amber-200',
          badgeBg: 'bg-amber-600 text-white',
          textColor: 'text-amber-700',
          icon: <AlertTriangle className="h-7 w-7 text-amber-600" />,
          titleBn: 'বিভ্রান্তিকর / আংশিক সত্য',
          titleEn: 'Misleading / Out of Context',
          gradient: 'from-amber-500 to-orange-600',
          meterBg: 'text-amber-600',
        };
      case 'unverified':
      default:
        return {
          bg: 'bg-slate-50 border-slate-200',
          badgeBg: 'bg-slate-700 text-white',
          textColor: 'text-slate-700',
          icon: <HelpCircle className="h-7 w-7 text-slate-600" />,
          titleBn: 'অনির্ধারিত / তথ্যের অভাব',
          titleEn: 'Unverified / Inconclusive',
          gradient: 'from-slate-600 to-indigo-600',
          meterBg: 'text-slate-600',
        };
    }
  };

  const style = getVerdictStyle(result.verdictType);

  const handleCopyAlert = () => {
    const alertText = result.shareableText || `🚨 [FactCheck AI Report]:
Claim: "${result.claim}"
Verdict: ${result.verdict} (Trust Score: ${result.trustScore}%)
Summary: ${result.summary}
Sources: ${result.sources.map(s => s.url).join(', ')}`;

    navigator.clipboard.writeText(alertText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-100/90">
      {/* Top Verdict Banner */}
      <div className={`p-6 sm:p-7 border-b ${style.bg} transition-colors`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-white p-3 shadow-md shadow-slate-200/50 flex-shrink-0">
              {style.icon}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center rounded-lg px-3 py-1 text-sm font-bold tracking-wide uppercase shadow-xs ${style.badgeBg}`}>
                  {result.verdict}
                </span>
                <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {result.timestamp}
                </span>
              </div>
              <h3 className={`mt-2 text-xl sm:text-2xl font-black tracking-tight ${style.textColor}`}>
                {isBn ? style.titleBn : style.titleEn}
              </h3>
            </div>
          </div>

          {/* Trust Score Radial Meter */}
          <div className="flex items-center gap-3 rounded-2xl bg-white/90 p-3 px-4 shadow-sm border border-slate-200/60 self-start sm:self-auto">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={style.meterBg}
                  strokeDasharray={`${result.trustScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-sm font-extrabold text-slate-800">
                  {result.trustScore}%
                </span>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {isBn ? 'ট্রাস্ট স্কোর' : 'Trust Score'}
              </p>
              <p className="text-xs font-bold text-slate-700">
                {result.trustScore >= 80 
                  ? (isBn ? 'উচ্চ নিশ্চিততা' : 'High Confidence')
                  : (isBn ? 'মাঝারি নিশ্চিততা' : 'Moderate Evidence')}
              </p>
            </div>
          </div>
        </div>

        {/* Claim Recap Box */}
        <div className="mt-5 rounded-xl border border-slate-200/80 bg-white/90 p-4 backdrop-blur-xs">
          <p className="text-xs font-bold tracking-wide uppercase text-slate-400 mb-1">
            {isBn ? 'যাচাইকৃত মূল দাবি' : 'Original Claim Examined'}
          </p>
          <p className="text-base sm:text-lg font-semibold text-slate-800 italic">
            "{result.claim}"
          </p>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-6 sm:p-7 space-y-6">
        {/* Executive Summary */}
        {result.summary && (
          <div className="rounded-xl bg-blue-50/60 p-4 border border-blue-100">
            <h4 className="text-xs font-bold tracking-wide uppercase text-blue-700 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" />
              {isBn ? 'সারসংক্ষেপ' : 'Executive Verdict Summary'}
            </h4>
            <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
              {result.summary}
            </p>
          </div>
        )}

        {/* Detailed Explanation */}
        <div>
          <h4 className="text-sm font-bold tracking-wide uppercase text-slate-500 mb-2.5 flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-blue-600" />
            {isBn ? 'বিশদ প্রামাণ্য বিশ্লেষণ ও প্রেক্ষাপট' : 'Detailed Fact-Checking Analysis'}
          </h4>
          <div className="prose prose-slate max-w-none text-sm sm:text-base text-slate-700 leading-relaxed space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
            <ReactMarkdown>{result.explanation}</ReactMarkdown>
          </div>
        </div>

        {/* Sub-Claims Breakdown */}
        {result.claimBreakdown && result.claimBreakdown.length > 0 && (
          <div>
            <h4 className="text-sm font-bold tracking-wide uppercase text-slate-500 mb-2.5 flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-indigo-600" />
              {isBn ? 'দাবির খণ্ডাংশ বিশ্লেষণ (Claim Decomposition)' : 'Individual Claim Elements Breakdown'}
            </h4>
            <div className="space-y-2">
              {result.claimBreakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
                >
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {item.subClaim}
                    </p>
                    {item.note && (
                      <p className="text-xs text-slate-500 mt-0.5">{item.note}</p>
                    )}
                  </div>
                  <span
                    className={`self-start sm:self-center rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${
                      item.status === 'fake'
                        ? 'bg-rose-100 text-rose-700'
                        : item.status === 'true'
                        ? 'bg-emerald-100 text-emerald-700'
                        : item.status === 'misleading'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-700'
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
          <h4 className="text-sm font-bold tracking-wide uppercase text-slate-500 mb-2.5 flex items-center gap-1.5">
            <ExternalLink className="h-4 w-4 text-emerald-600" />
            {isBn ? 'প্রমাণের রেফারেন্স ও যাচাইকৃত সোর্স লিংক' : 'Verified Evidence & Grounding Sources'}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {result.sources && result.sources.length > 0 ? (
              result.sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 hover:border-blue-400 hover:bg-blue-50/30 transition shadow-xs"
                >
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-blue-600 group-hover:text-white transition">
                    <ExternalLink className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate group-hover:text-blue-700 transition">
                      {source.title || source.domain || 'Verified Reference'}
                    </p>
                    <p className="text-xs text-blue-600 font-mono truncate mt-0.5">
                      {source.domain || source.url}
                    </p>
                  </div>
                </a>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">
                {isBn ? 'কোনো সরাসরি ওয়েব লিংক পাওয়া যায়নি।' : 'No direct web URLs retrieved.'}
              </p>
            )}
          </div>
        </div>

        {/* Safety Advisory */}
        {result.safetyAdvisory && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h5 className="text-xs font-bold tracking-wide uppercase text-amber-800">
                  {isBn ? 'জনসচেতনতামূলক পরামর্শ' : 'Public Awareness Advisory'}
                </h5>
                <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                  {result.safetyAdvisory}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions: Copy Debunk Message & Share */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div className="flex items-center gap-2">
            <button
              id="copy-debunk-btn"
              onClick={handleCopyAlert}
              className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 transition cursor-pointer shadow-xs"
            >
              {isCopied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>{isBn ? 'কপি সম্পন্ন!' : 'Copied Alert!'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>{isBn ? 'গুজব খণ্ডন মেসেজ কপি করুন (WhatsApp/FB)' : 'Copy Debunk Text (WhatsApp/FB)'}</span>
                </>
              )}
            </button>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>{isBn ? 'ফ্যাক্টচেক এআই দ্বারা স্বয়ংক্রিয়ভাবে যাচাইকৃত' : 'Independently verified by FactCheck AI'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
