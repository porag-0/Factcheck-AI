import React from 'react';
import { 
  History, 
  Trash2, 
  ArrowRight, 
  ExternalLink, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  HelpCircle,
  X
} from 'lucide-react';
import { FactCheckResult, Language, VerdictType } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: FactCheckResult[];
  onSelectResult: (result: FactCheckResult) => void;
  onClearHistory: () => void;
  language: Language;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectResult,
  onClearHistory,
  language,
}) => {
  const isBn = language === 'bn';

  if (!isOpen) return null;

  const getVerdictIcon = (type: VerdictType) => {
    switch (type) {
      case 'fake':
        return <XCircle className="h-4 w-4 text-rose-600" />;
      case 'true':
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      case 'misleading':
        return <AlertTriangle className="h-4 w-4 text-amber-600" />;
      case 'unverified':
      default:
        return <HelpCircle className="h-4 w-4 text-slate-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">
              {isBn ? 'পূর্ববর্তী যাচাই ইতিহাস' : 'Fact Check History'}
            </h3>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
              {history.length}
            </span>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <div className="py-16 text-center text-slate-400 space-y-2">
              <History className="mx-auto h-8 w-8 opacity-40" />
              <p className="text-sm font-medium">
                {isBn ? 'এখনো কোনো ফ্যাক্ট-চেক ইতিহাস সংরক্ষিত নেই।' : 'No saved fact-checks yet.'}
              </p>
              <p className="text-xs text-slate-400">
                {isBn ? 'যেকোনো দাবি যাচাই করলে তা স্বয়ংক্রিয়ভাবে এখানে যুক্ত হবে।' : 'Verified claims will appear here.'}
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectResult(item);
                  onClose();
                }}
                className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 hover:border-blue-400 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    {getVerdictIcon(item.verdictType)}
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {item.verdict}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {item.timestamp}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 line-clamp-2 group-hover:text-blue-600 transition">
                  "{item.claim}"
                </p>

                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>{isBn ? `ট্রাস্ট: ${item.trustScore}%` : `Trust: ${item.trustScore}%`}</span>
                  <span className="flex items-center gap-1 font-semibold text-blue-600">
                    <span>{isBn ? 'দেখুন' : 'View'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom Actions */}
        {history.length > 0 && (
          <div className="border-t border-slate-200 p-4">
            <button
              onClick={onClearHistory}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>{isBn ? 'সব ইতিহাস মুছুন' : 'Clear All History'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
