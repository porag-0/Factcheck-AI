import React, { useEffect, useRef, useState } from 'react';
import { X, Send, Bot, CheckCheck, Copy, Check } from 'lucide-react';
import type { FactCheckResult, Language } from '../types';
import { copyTextToClipboard } from '../utils/helpers';

interface TelegramBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

interface BotMessage {
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

const ENV_VAR_EXAMPLE = 'TELEGRAM_BOT_TOKEN=<your-botfather-token>';

function formatCurrentTime(isBn: boolean): string {
  return new Date().toLocaleTimeString(isBn ? 'bn-BD' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildWelcomeMessage(isBn: boolean): BotMessage {
  return {
    sender: 'bot',
    text: isBn
      ? 'স্বাগতম। নিচে যেকোনো খবর বা দাবি লিখে পাঠান; বর্তমান সংবাদের ভিত্তিতে যাচাই করে উৎসসহ রিপোর্ট পাঠানো হবে।'
      : 'Welcome. Send any claim or news headline below to run a live check against current news sources.',
    time: formatCurrentTime(isBn),
  };
}

function formatBotReport(result: FactCheckResult, isBn: boolean): string {
  const sourceLines =
    result.sources.length > 0
      ? result.sources
          .slice(0, 3)
          .map((s) => `- ${s.publisher || s.domain || s.title}`)
          .join('\n')
      : isBn
        ? '- কোনো সরাসরি লাইভ উৎস পাওয়া যায়নি'
        : '- No direct live articles found';

  if (isBn) {
    return `[FactCheck AI Report]
দাবি: ${result.claim}
রায়: ${result.verdict}
সত্যতার স্কোর: ${Math.round(result.trustScore)}%

সারসংক্ষেপ:
${result.summary}

প্রমাণ সূত্র:
${sourceLines}`;
  }

  return `[FactCheck AI Report]
Claim: ${result.claim}
Verdict: ${result.verdict}
Truth score: ${Math.round(result.trustScore)}%

Summary:
${result.summary}

Sources:
${sourceLines}`;
}

export const TelegramBotModal: React.FC<TelegramBotModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const isBn = language === 'bn';
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [messages, setMessages] = useState<BotMessage[]>(() => [buildWelcomeMessage(isBn)]);
  const [inputVal, setInputVal] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages([buildWelcomeMessage(isBn)]);
  }, [isBn]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isReplying]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const handleCopyEnv = async () => {
    const copied = await copyTextToClipboard(ENV_VAR_EXAMPLE);
    if (!copied) return;
    setCopiedEnv(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedEnv(false), 2000);
  };

  const handleSend = async () => {
    const userText = inputVal.trim();
    if (!userText || isReplying) return;

    setInputVal('');
    setMessages((prev) => [...prev, { sender: 'user', text: userText, time: formatCurrentTime(isBn) }]);
    setIsReplying(true);

    try {
      const res = await fetch('/api/verify-fact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim: userText,
          language,
        }),
      });

      if (!res.ok) {
        const errData: { error?: string } = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Verification failed');
      }

      const result: FactCheckResult = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: formatBotReport(result, isBn),
          time: formatCurrentTime(isBn),
        },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: isBn
            ? `যাচাই করতে সমস্যা হয়েছে: ${msg || 'অনুগ্রহ করে আবার চেষ্টা করুন।'}`
            : `Unable to verify right now: ${msg || 'Please try again.'}`,
          time: formatCurrentTime(isBn),
        },
      ]);
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isBn ? 'টেলিগ্রাম বট প্রিভিউ' : 'Telegram bot preview'}
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shrink-0">
              <Bot className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-base font-semibold">@FactCheckAIBot</h3>
              <p className="text-xs text-slate-300">
                {isBn ? 'লাইভ যাচাই প্রিভিউ' : 'Interactive live verification preview'}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close Telegram bot preview'}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'সার্ভার এনভায়রনমেন্ট ভেরিয়েবল' : 'Server environment variable'}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyEnv()}
                className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {copiedEnv ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />}
                <span>{copiedEnv ? (isBn ? 'কপি হয়েছে' : 'Copied') : isBn ? 'কপি' : 'Copy'}</span>
              </button>
            </div>
            <code className="mt-1.5 block font-mono text-slate-700 dark:text-slate-200 truncate bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700">
              {ENV_VAR_EXAMPLE}
            </code>
            <p className="mt-1.5 text-slate-600 dark:text-slate-400">
              {isBn
                ? 'টেলিগ্রাম বট টোকেনটি কেবল সার্ভারের এনভায়রনমেন্টে রাখুন এবং ওয়েবহুকের মাধ্যমে যাচাই রুট কল করুন।'
                : 'Keep your BotFather token server-side only and forward webhook messages to your Express server.'}
            </p>
          </div>

          {/* Interactive Live Chat Window */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4 h-72 overflow-y-auto space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm border ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white border-blue-600 rounded-br-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 rounded-bl-sm'
                  }`}
                >
                  <pre className="font-sans whitespace-pre-wrap leading-relaxed">{msg.text}</pre>
                  <div
                    className={`mt-1 flex items-center justify-end gap-1 font-mono text-[11px] tabular-nums ${
                      msg.sender === 'user' ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span>{msg.time}</span>
                    {msg.sender === 'user' && <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.75} />}
                  </div>
                </div>
              </div>
            ))}

            {isReplying && (
              <div className="flex justify-start">
                <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs text-slate-600 dark:text-slate-300">
                  {isBn ? 'লাইভ সংবাদ যাচাই চলছে...' : 'Checking live news sources...'}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Interactive send input */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  void handleSend();
                }
              }}
              placeholder={isBn ? 'যেকোনো দাবি লিখে পাঠান...' : 'Type any claim to verify live...'}
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="button"
              onClick={() => void handleSend()}
              disabled={isReplying || !inputVal.trim()}
              aria-label={isBn ? 'পাঠান' : 'Send message'}
              className="flex h-10 w-11 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Send className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
