import React, { useEffect } from 'react';
import {
  History,
  Trash2,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  X,
} from 'lucide-react';
import type { FactCheckResult, Language, VerdictType } from '../types';
import { formatDateTime } from '../utils/helpers';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: FactCheckResult[];
  onSelectResult: (result: FactCheckResult) => void;
  onDeleteItem: (id: string) => void;
  onClearHistory: () => void;
  language: Language;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectResult,
  onDeleteItem,
  onClearHistory,
  language,
}) => {
  const isBn = language === 'bn';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getVerdictIcon = (type: VerdictType) => {
    switch (type) {
      case 'fake':
        return <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" strokeWidth={1.75} />;
      case 'true':
        return <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.75} />;
      case 'misleading':
        return <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={1.75} />;
      case 'unverified':
      default:
        return <HelpCircle className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" strokeWidth={1.75} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 dark:bg-black/65"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isBn ? 'পূর্ববর্তী যাচাই ইতিহাস' : 'Fact check history'}
        className="relative flex h-full w-full max-w-md flex-col bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-blue-600 dark:text-blue-400" strokeWidth={1.75} />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {isBn ? 'পূর্ববর্তী যাচাই ইতিহাস' : 'Fact Check History'}
            </h3>
            <span className="rounded-md bg-blue-50 dark:bg-blue-950/70 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-blue-700 dark:text-blue-300">
              {history.length}
            </span>
          </div>

          <button
            type="button"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close history drawer'}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <div className="py-16 text-center text-slate-500 dark:text-slate-400 space-y-2">
              <History className="mx-auto h-7 w-7 opacity-50" strokeWidth={1.75} />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isBn ? 'এখনো কোনো ফ্যাক্ট-চেক ইতিহাস সংরক্ষিত নেই।' : 'No saved fact-checks yet.'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn ? 'যেকোনো দাবি যাচাই করলে তা এখানে যুক্ত হবে।' : 'Verified claims will appear here.'}
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 p-3.5 hover:border-blue-400 dark:hover:border-blue-500 transition-colors duration-150"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {getVerdictIcon(item.verdictType)}
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {item.verdict}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" strokeWidth={1.75} />
                      {formatDateTime(item.checkedAt, language, item.timestamp)}
                    </span>
                    <button
                      type="button"
                      aria-label={isBn ? 'মুছুন' : 'Delete history item'}
                      onClick={() => onDeleteItem(item.id)}
                      className="relative z-10 rounded-md p-1 text-slate-400 dark:text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectResult(item);
                    onClose();
                  }}
                  className="block w-full text-left cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-2 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-150">
                    "{item.claim}"
                  </p>

                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      {isBn ? `সত্যতা: ${Math.round(item.trustScore)}%` : `Truth: ${Math.round(item.trustScore)}%`}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400">
                      <span>{isBn ? 'দেখুন' : 'View'}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Bottom Actions */}
        {history.length > 0 && (
          <div className="border-t border-slate-200 dark:border-slate-800 p-4">
            <button
              type="button"
              onClick={onClearHistory}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              <span>{isBn ? 'সব ইতিহাস মুছুন' : 'Clear All History'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
