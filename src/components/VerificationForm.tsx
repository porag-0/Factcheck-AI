import React, { useState, useRef } from 'react';
import { 
  Search, 
  UploadCloud, 
  X, 
  Image as ImageIcon, 
  Sparkles, 
  AlertCircle, 
  Loader2, 
  FileText,
  HelpCircle
} from 'lucide-react';
import { Language } from '../types';
import { SAMPLE_CLAIMS } from '../data/mockRumors';

interface VerificationFormProps {
  language: Language;
  onVerify: (claim: string, imageBase64?: string) => Promise<void>;
  isLoading: boolean;
  currentStepIndex: number;
}

export const VerificationForm: React.FC<VerificationFormProps> = ({
  language,
  onVerify,
  isLoading,
  currentStepIndex,
}) => {
  const isBn = language === 'bn';
  const [claimText, setClaimText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stepsBn = [
    'দাবি ও মূল বক্তব্য চিহ্নিত করা হচ্ছে...',
    'রিয়েল-টাইম ওয়েব সার্চ ও অফিসিয়াল গেজেট স্ক্যান চলছে...',
    'সোর্সের বিশ্বাসযোগ্যতা ও ট্রাস্ট স্কোর যাচাইকরণ...',
    'প্রমাণসহ নিরপেক্ষ ফ্যাক্ট-চেক রিপোর্ট তৈরি হচ্ছে...'
  ];

  const stepsEn = [
    'Deconstructing core claim & key assertions...',
    'Scanning live web news & official gazettes...',
    'Cross-referencing source credibility & trust score...',
    'Compiling grounded evidence report...'
  ];

  const steps = isBn ? stepsBn : stepsEn;

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage(isBn ? 'অনুগ্রহ করে শুধুমাত্র ছবি বা স্ক্রিনশট আপলোড করুন।' : 'Please upload an image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage(isBn ? 'ছবির সাইজ ১০ মেগাবাইটের কম হতে হবে।' : 'Image size must be under 10MB.');
      return;
    }

    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    if (e.clipboardData.files && e.clipboardData.files[0]) {
      const file = e.clipboardData.files[0];
      if (file.type.startsWith('image/')) {
        handleImageUpload(file);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimText.trim() && !imagePreview) {
      setErrorMessage(
        isBn
          ? 'যাচাই করতে কোনো দাবি লিখুন অথবা একটি খবরের স্ক্রিনশট আপলোড করুন।'
          : 'Please enter a statement or upload a screenshot to verify.'
      );
      return;
    }
    setErrorMessage(null);
    onVerify(claimText.trim(), imagePreview || undefined);
  };

  const handleSelectSample = (sample: string) => {
    setClaimText(sample);
    setErrorMessage(null);
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-lg shadow-slate-100/80">
      {/* Title & Badge */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {isBn ? 'খবর বা গুজবের সত্যতা যাচাই করুন' : 'Instant Claim & Rumor Verification'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isBn
              ? 'যেকোনো সোশ্যাল মিডিয়া পোস্ট, নিউজ হেডলাইন বা মেসেজের টেক্সট দিন অথবা স্ক্রিনশট আপলোড করুন।'
              : 'Paste any news headline, WhatsApp message, viral post text, or drop a screenshot.'}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
          <span>{isBn ? 'Google সার্চ গ্রাউন্ডিং সক্রিয়' : 'Live Search Grounding Active'}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} onPaste={handlePaste} className="space-y-4">
        {/* Text Input Area */}
        <div className="relative">
          <textarea
            id="claim-input"
            rows={4}
            value={claimText}
            onChange={(e) => {
              setClaimText(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder={
              isBn
                ? 'উদাহরণ: "আগামী রবিবার থেকে ১০ দিনের সরকারি ছুটি ঘোষণা করা হয়েছে" অথবা যেকোনো পোস্ট পেস্ট করুন...'
                : 'e.g., "Drinking boiled garlic water completely cures viral infections" or paste social media post...'
            }
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition"
            disabled={isLoading}
          />

          {claimText && !isLoading && (
            <button
              type="button"
              id="clear-claim-btn"
              onClick={() => setClaimText('')}
              className="absolute right-3 top-3 rounded-md p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
              title="Clear text"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <div className="mt-1 flex items-center justify-between text-xs text-slate-400 px-1">
            <span>{isBn ? 'টিপস: আপনি সরাসরি ছবিও পেস্ট (Ctrl+V) করতে পারেন' : 'Tip: You can also paste screenshots directly (Ctrl+V)'}</span>
            <span>{claimText.length} {isBn ? 'অক্ষর' : 'chars'}</span>
          </div>
        </div>

        {/* Screenshot / Image Dropzone or Preview */}
        {!imagePreview ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="group cursor-pointer rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-4 text-center hover:border-blue-400 hover:bg-blue-50/30 transition"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleImageUpload(e.target.files[0]);
                }
              }}
            />
            <div className="flex flex-col items-center justify-center gap-1.5">
              <div className="rounded-full bg-white p-2.5 shadow-xs text-slate-500 group-hover:text-blue-600 transition">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                {isBn ? 'স্ক্রিনশট বা খবরের ছবি আপলোড করুন' : 'Upload or Drag Screenshot / News Photo'}
              </p>
              <p className="text-xs text-slate-400">
                {isBn ? 'PNG, JPG বা WebP (সর্বোচ্চ ১০MB) — এআই স্বয়ংক্রিয়ভাবে টেক্সট স্ক্যান করবে' : 'PNG, JPG, or WebP (max 10MB) — AI reads text automatically'}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative flex items-center gap-4 rounded-xl border border-blue-200 bg-blue-50/60 p-3">
            <div className="relative h-16 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-blue-200 bg-white">
              <img
                src={imagePreview}
                alt="Uploaded screenshot"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-blue-600" />
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {isBn ? 'স্ক্রিনশট সংযুক্ত করা হয়েছে' : 'Screenshot Attached'}
                </p>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {isBn 
                  ? 'ছবিটির টেক্সট ও সামাজিক প্রেক্ষাপট ফ্যাক্ট-চেক ইঞ্জিনে বিশ্লেষণ করা হবে।'
                  : 'Image text & context will be scanned and verified by the AI engine.'}
              </p>
            </div>
            <button
              type="button"
              id="remove-image-btn"
              onClick={() => setImagePreview(null)}
              className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-rose-600 hover:shadow-xs transition"
              title="Remove image"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Error notification */}
        {errorMessage && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 border border-rose-200">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Preset Sample Claims */}
        <div className="pt-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
            <HelpCircle className="h-3.5 w-3.5 text-blue-500" />
            <span>{isBn ? 'সাম্প্রতিক ভাইরাল গুজব দিয়ে দ্রুত টেস্ট করুন:' : 'Quick test with viral trending rumors:'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {(SAMPLE_CLAIMS[language] || SAMPLE_CLAIMS.bn).map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSample(sample)}
                disabled={isLoading}
                className="rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition text-left cursor-pointer disabled:opacity-50"
              >
                "{sample.slice(0, 48)}..."
              </button>
            ))}
          </div>
        </div>

        {/* Action Button & Multi-step loading */}
        <div className="pt-2">
          {!isLoading ? (
            <button
              type="submit"
              id="submit-verify-btn"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99] transition cursor-pointer"
            >
              <Search className="h-5 w-5" />
              <span>{isBn ? 'তাৎক্ষণিক সত্যতা যাচাই করুন' : 'Verify Claim in Real-Time'}</span>
            </button>
          ) : (
            <div className="rounded-xl border border-blue-200 bg-gradient-to-b from-blue-50/80 to-indigo-50/40 p-4 text-center">
              <div className="flex items-center justify-center gap-2 text-blue-700 font-semibold text-sm mb-3">
                <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                <span>{steps[currentStepIndex] || (isBn ? 'যাচাই চলছে...' : 'Verifying...')}</span>
              </div>

              {/* Progress bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-blue-100">
                <div
                  className="h-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
                />
              </div>

              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>{isBn ? 'ধাপ ' + (currentStepIndex + 1) + ' / ৪' : `Step ${currentStepIndex + 1} of 4`}</span>
                <span>{isBn ? 'ওয়েব ও ফ্যাক্ট-চেক ডেটাবেজ ক্রস-চেক হচ্ছে' : 'Grounding with official sources'}</span>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
