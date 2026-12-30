import React, { useState, useRef } from 'react';
import {
  Search,
  UploadCloud,
  X,
  Image as ImageIcon,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { Language } from '../types';

const PROGRESS_WIDTH_CLASSES = ['w-1/4', 'w-2/4', 'w-3/4', 'w-full'] as const;

interface VerificationFormProps {
  language: Language;
  onVerify: (claim: string, imageBase64?: string) => Promise<void>;
  isLoading: boolean;
  currentStepIndex: number;
  sampleClaims: string[];
  isSamplesLoading: boolean;
}

export const VerificationForm: React.FC<VerificationFormProps> = ({
  language,
  onVerify,
  isLoading,
  currentStepIndex,
  sampleClaims,
  isSamplesLoading,
}) => {
  const isBn = language === 'bn';
  const [claimText, setClaimText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stepsBn = [
    'দাবি ও মূল বক্তব্য চিহ্নিত করা হচ্ছে...',
    'রিয়েল-টাইম ওয়েব সার্চ ও সংবাদ স্ক্যান চলছে...',
    'সোর্সের বিশ্বাসযোগ্যতা ও স্কোর যাচাইকরণ...',
    'প্রমাণসহ রিপোর্ট তৈরি হচ্ছে...',
  ];

  const stepsEn = [
    'Deconstructing core claim & key assertions...',
    'Scanning live web news & official reports...',
    'Cross-referencing source credibility & truth score...',
    'Compiling grounded evidence report...',
  ];

  const steps = isBn ? stepsBn : stepsEn;

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage(
        isBn
          ? 'অনুগ্রহ করে শুধুমাত্র ছবি বা স্ক্রিনশট আপলোড করুন।'
          : 'Please upload an image file (JPG, PNG, WebP).'
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage(
        isBn ? 'ছবির সাইজ ১০ মেগাবাইটের কম হতে হবে।' : 'Image size must be under 10MB.'
      );
      return;
    }

    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.onerror = () => {
      setErrorMessage(
        isBn ? 'ছবি পড়তে সমস্যা হয়েছে। অন্য একটি ছবি চেষ্টা করুন।' : 'Could not read image file. Please try another.'
      );
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragging(false);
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
    void onVerify(claimText.trim(), imagePreview || undefined);
  };

  const handleSelectSample = (sample: string) => {
    setClaimText(sample);
    setErrorMessage(null);
  };

  return (
    <section className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 shadow-sm dark:shadow-none">
      {/* Title & concise status */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {isBn ? 'খবর বা গুজবের সত্যতা যাচাই করুন' : 'Instant Claim & Rumor Verification'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isBn
              ? 'যেকোনো সোশ্যাল মিডিয়া পোস্ট, নিউজ হেডলাইন বা মেসেজের টেক্সট দিন অথবা স্ক্রিনশট আপলোড করুন।'
              : 'Paste any news headline, WhatsApp message, viral post text, or attach a screenshot.'}
          </p>
        </div>

        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
          {isBn ? 'লাইভ সংবাদ উৎস সংযুক্ত' : 'Live news grounding active'}
        </span>
      </div>

      <form onSubmit={handleSubmit} onPaste={handlePaste} className="space-y-4">
        {/* Text Input Area */}
        <div className="relative">
          <label htmlFor="claim-input" className="sr-only">
            {isBn ? 'যাচাই করার দাবি লিখুন' : 'Claim to verify'}
          </label>
          <textarea
            id="claim-input"
            rows={4}
            maxLength={5000}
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
            className="w-full resize-none rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 p-4 pr-11 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 transition-colors duration-150"
            disabled={isLoading}
          />

          {claimText && !isLoading && (
            <button
              type="button"
              id="clear-claim-btn"
              onClick={() => setClaimText('')}
              aria-label={isBn ? 'লেখা মুছে ফেলুন' : 'Clear text'}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              title={isBn ? 'মুছুন' : 'Clear text'}
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}

          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-0.5">
            <span>{isBn ? 'টিপস: সরাসরি স্ক্রিনশট পেস্ট (Ctrl+V) করতে পারেন' : 'Tip: You can paste screenshots directly (Ctrl+V)'}</span>
            <span className="font-mono tabular-nums">{claimText.length} / 5000</span>
          </div>
        </div>

        {/* Screenshot / Image Dropzone or Preview */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleImageUpload(e.target.files[0]);
            }
          }}
        />

        {!imagePreview ? (
          <button
            type="button"
            disabled={isLoading}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`group flex w-full flex-col items-center justify-center gap-1.5 cursor-pointer rounded-xl border border-dashed p-4 text-center transition-colors duration-150 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isDragging
                ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-slate-800/70'
            }`}
          >
            <UploadCloud
              className="h-5 w-5 text-slate-500 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-150"
              strokeWidth={1.75}
            />
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {isBn ? 'স্ক্রিনশট বা খবরের ছবি আপলোড করুন' : 'Upload or drag screenshot / news photo'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'PNG, JPG বা WebP (সর্বোচ্চ ১০MB) — ছবির টেক্সট স্বয়ংক্রিয়ভাবে পড়া হবে'
                : 'PNG, JPG, or WebP (max 10 MB) — text is extracted automatically'}
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-3.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/35 p-3">
            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900">
              <img
                src={imagePreview}
                alt={isBn ? 'আপলোড করা স্ক্রিনশট' : 'Uploaded screenshot'}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <ImageIcon className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" strokeWidth={1.75} />
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {isBn ? 'স্ক্রিনশট সংযুক্ত করা হয়েছে' : 'Screenshot attached'}
                </p>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {isBn
                  ? 'ছবিটির টেক্সট ও প্রেক্ষাপট বিশ্লেষণ করে যাচাই করা হবে।'
                  : 'Image text and context will be scanned during verification.'}
              </p>
            </div>
            <button
              type="button"
              id="remove-image-btn"
              onClick={() => {
                setImagePreview(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
              aria-label={isBn ? 'ছবি সরান' : 'Remove image'}
              className="rounded-lg p-2 text-slate-500 hover:bg-white dark:hover:bg-slate-800 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        )}

        {/* Error notification */}
        {errorMessage && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3 text-sm text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Live Trending Sample Claims */}
        {(isSamplesLoading || sampleClaims.length > 0) && (
          <div className="pt-1">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              {isBn ? 'আজকের লাইভ শিরোনাম দিয়ে পরীক্ষা করুন:' : "Quick test with today's live headlines:"}
            </p>
            {isSamplesLoading && sampleClaims.length === 0 ? (
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="h-8 w-44 rounded-lg bg-slate-100 dark:bg-slate-800" />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {sampleClaims.slice(0, 4).map((sample, idx) => (
                  <button
                    key={`${idx}-${sample.slice(0, 16)}`}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    disabled={isLoading}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/70 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-150 text-left cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    {sample.length > 56 ? `${sample.slice(0, 56)}…` : sample}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Button & Multi-step loading */}
        <div className="pt-2">
          {!isLoading ? (
            <button
              type="submit"
              id="submit-verify-btn"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-blue-700 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
            >
              <Search className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{isBn ? 'তাৎক্ষণিক সত্যতা যাচাই করুন' : 'Verify Claim in Real-Time'}</span>
            </button>
          ) : (
            <div
              className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/35 p-4 text-center"
              aria-live="polite"
            >
              <div className="flex items-center justify-center gap-2 text-blue-800 dark:text-blue-200 font-medium text-sm mb-3">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" strokeWidth={2} />
                <span>{steps[currentStepIndex] || (isBn ? 'যাচাই চলছে...' : 'Verifying...')}</span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-blue-200/80 dark:bg-slate-800">
                <div
                  className={`h-full bg-blue-600 dark:bg-blue-500 transition-[width] duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
                    PROGRESS_WIDTH_CLASSES[Math.min(currentStepIndex, PROGRESS_WIDTH_CLASSES.length - 1)]
                  }`}
                />
              </div>

              <div className="mt-2 flex justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                <span>{isBn ? `ধাপ ${currentStepIndex + 1} / ৪` : `Step ${currentStepIndex + 1} of 4`}</span>
                <span>{isBn ? 'ওয়েব ও সংবাদ উৎস মিলিয়ে দেখা হচ্ছে' : 'Grounding with published sources'}</span>
              </div>
            </div>
          )}
        </div>
      </form>
    </section>
  );
};
