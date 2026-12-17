import React, { useState } from 'react';
import { 
  X, 
  Send, 
  Bot, 
  CheckCheck, 
  ExternalLink, 
  Copy, 
  Check, 
  ShieldCheck, 
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { Language } from '../types';

interface TelegramBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const TelegramBotModal: React.FC<TelegramBotModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const isBn = language === 'bn';
  const [copiedToken, setCopiedToken] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: isBn 
        ? '👋 স্বাগতম! আমি FactCheck AI বট। যেকোনো খবর, ফেসবুক পোস্ট বা মেসেজ আমাকে ফরোয়ার্ড করুন; আমি ১ মিনিটের মধ্যে সত্যতা যাচাই করে সোর্স লিংকসহ রিপোর্ট দেব।'
        : '👋 Welcome to FactCheck AI Bot! Forward any news headline, screenshot, or rumor to verify its truth score in real-time.',
      time: '12:00 PM'
    },
    {
      sender: 'user',
      text: 'বাংলাদেশে আগামী রবিবার থেকে ১০ দিনের সরকারি ছুটি ঘোষণা করা হয়েছে?',
      time: '12:01 PM'
    },
    {
      sender: 'bot',
      text: `🚨 [ফ্যাক্টচেক এআই রিপোর্ট]
━━━━━━━━━━━━━━━━
📌 দাবি: আগামী রবিবার থেকে ১০ দিনের সরকারি ছুটি
⚖️ রায়: ❌ মিথ্যা (Fake)
📊 ট্রাস্ট স্কোর: ৯৮% নিশ্চিত ভুয়া
━━━━━━━━━━━━━━━━
🔍 বিস্তারিত:
জনপ্রশাসন মন্ত্রণালয় ও সরকারি গেজেটে এমন কোনো আদেশের অস্তিত্ব নেই।

🔗 প্রমাণ সূত্র:
• জনপ্রশাসন মন্ত্রণালয় গেজেট পোর্টাল
• প্রথম আলো ফ্যাক্ট-চেক ডেস্ক`,
      time: '12:01 PM'
    }
  ]);

  const [inputVal, setInputVal] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  if (!isOpen) return null;

  const botToken = '8857893823:AAHI7VCusVIsA8vBRMtYl9KqUUxandjYGJgS';

  const handleCopyToken = () => {
    navigator.clipboard.writeText(botToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  const handleSend = () => {
    if (!inputVal.trim() || isReplying) return;

    const userText = inputVal.trim();
    setInputVal('');
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: userText, time: 'Now' }
    ]);

    setIsReplying(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: isBn
            ? `🔍 [FactCheck AI বট রেসপন্স]:\n"${userText}"\n\n⚖️ ফলাফল: এআই ইঞ্জিন লাইভ ডেটাবেজ ও গেজেটে তথ্যটি ক্রস-চেক করছে। ওয়েব অ্যাপে সম্পূর্ণ বিস্তারিত রিপোর্ট দেখতে 'ফ্যাক্ট চেক' ট্যাবে যাচাই বাটনে ক্লিক করুন।`
            : `🔍 [FactCheck AI Response]:\n"${userText}"\n\n⚖️ Verdict: Processing real-time ground truth. Visit the main dashboard to see full source citations.`,
          time: 'Now'
        }
      ]);
      setIsReplying(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-white">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">@FactCheckAIBot (MVP)</h3>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
              <p className="text-xs text-slate-300">
                {isBn ? 'টেলিগ্রাম ও হোয়াটসঅ্যাপ বট ইন্টিগ্রেশন' : 'Telegram & Community Messenger Integration'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-4">
          {/* Token config box */}
          <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3.5 text-xs text-slate-700">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sky-900">
                {isBn ? 'বট এপিআই টোকেন (Telegram Bot Token):' : 'Telegram Bot Token:'}
              </span>
              <button
                onClick={handleCopyToken}
                className="flex items-center gap-1 font-bold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                {copiedToken ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedToken ? (isBn ? 'কপি হয়েছে' : 'Copied') : (isBn ? 'কপি' : 'Copy')}</span>
              </button>
            </div>
            <code className="mt-1 block font-mono text-slate-600 truncate bg-white p-1.5 rounded-md border border-sky-200/60">
              {botToken}
            </code>
            <p className="mt-1.5 text-slate-500">
              {isBn
                ? 'বটটি টেলিগ্রামের মেসেজ সরাসরি আমাদের FastAPI/Express ব্যাকএন্ডের `/api/verify-fact` রুটে পাঠায়।'
                : 'Bot connects via webhook to our /api/verify-fact backend route.'}
            </p>
          </div>

          {/* Simulated Telegram Chat Window */}
          <div className="rounded-xl border border-slate-200 bg-[#eef2f5] p-4 h-72 overflow-y-auto space-y-3">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-[#effdde] text-slate-800 rounded-br-none'
                      : 'bg-white text-slate-800 rounded-bl-none'
                  }`}
                >
                  <pre className="font-sans whitespace-pre-wrap">{msg.text}</pre>
                  <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                    <span>{msg.time}</span>
                    {msg.sender === 'user' && <CheckCheck className="h-3 w-3 text-sky-500" />}
                  </div>
                </div>
              </div>
            ))}

            {isReplying && (
              <div className="flex justify-start">
                <div className="rounded-xl bg-white px-4 py-2 text-xs text-slate-500 italic shadow-xs">
                  {isBn ? 'বট যাচাই করছে...' : 'FactCheck AI Bot is typing...'}
                </div>
              </div>
            )}
          </div>

          {/* Interactive send input */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isBn ? 'বটে একটি প্রশ্ন লিখে পাঠান...' : 'Type a test message to the bot...'}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
            <button
              onClick={handleSend}
              disabled={isReplying || !inputVal.trim()}
              className="flex items-center justify-center rounded-xl bg-sky-600 px-4 py-2.5 text-white hover:bg-sky-700 disabled:opacity-50 transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
