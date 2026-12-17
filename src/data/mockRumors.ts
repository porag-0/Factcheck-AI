import { RumorRadarItem } from '../types';

export const INITIAL_RUMOR_RADAR: RumorRadarItem[] = [
  {
    id: 'rumor-1',
    title: 'বাংলাদেশে ১০ দিনের টানা সরকারি ছুটি সংক্রান্ত ভাইরাল পোস্ট',
    claim: 'আগামী রবিবার থেকে সারা দেশে টানা ১০ দিনের বিশেষ সরকারি ছুটি ঘোষণা করা হয়েছে।',
    category: 'holidays',
    categoryLabelBn: 'ছুটি ও প্রশাসন',
    categoryLabelEn: 'Holidays & Govt',
    verdict: 'মিথ্যা (Fake)',
    verdictType: 'fake',
    trustScore: 98,
    date: '১ ঘণ্টা আগে',
    views: '১২.৫ হাজার',
    sourcesCount: 4,
    debunkSnippetBn: 'জনপ্রশাসন মন্ত্রণালয় ও সরকারি গেজেটে এই ধরণের কোনো ছুটির আদেশ জারি হয়নি। এটি পুরানো বিভ্রান্তিকর পোস্টের রি-পোস্ট।',
    debunkSnippetEn: 'No such holiday has been announced by the Ministry of Public Administration or official gazette.'
  },
  {
    id: 'rumor-2',
    title: 'লবণ-পানি খেলে ভাইরাস ও ইনফেকশন সম্পূর্ণ নিরাময় হয়',
    claim: 'প্রতিদিন সকালে গরম লবণ-পানি দিয়ে গার্গল করলে ফুসফুস ও গলার সব ভাইরাস সম্পূর্ণ ধ্বংস হয়ে যায়।',
    category: 'health',
    categoryLabelBn: 'স্বাস্থ্য ও চিকিৎসা',
    categoryLabelEn: 'Health & Medicine',
    verdict: 'বিভ্রান্তিকর (Misleading)',
    verdictType: 'misleading',
    trustScore: 88,
    date: '৩ ঘণ্টা আগে',
    views: '৮.৪ হাজার',
    sourcesCount: 5,
    debunkSnippetBn: 'লবণ-পানি গলার খুসখুস উপশম করে, কিন্তু এটি ভাইরাস প্রতিরোধ বা নিরাময়ের কোনো স্বীকৃত ক্লিনিক্যাল চিকিৎসা নয়।',
    debunkSnippetEn: 'Saltwater gargling soothes sore throat symptoms but does not kill or cure respiratory viruses.'
  },
  {
    id: 'rumor-3',
    title: 'নাসার মহাকাশ দূরবীন দুটি কৃত্রিম চাঁদের সন্ধান পেয়েছে',
    claim: 'নাসার জেমস ওয়েব টেলিস্কোপ পৃথিবীর কক্ষপথে দুটি কৃত্রিম ধাতব চাঁদের সন্ধান পেয়েছে বলে সোশ্যাল মিডিয়ায় দাবি।',
    category: 'tech',
    categoryLabelBn: 'বিজ্ঞান ও প্রযুক্তি',
    categoryLabelEn: 'Tech & Space',
    verdict: 'মিথ্যা (Fake)',
    verdictType: 'fake',
    trustScore: 99,
    date: '৫ ঘণ্টা আগে',
    views: '১৫.১ হাজার',
    sourcesCount: 3,
    debunkSnippetBn: 'নাসার অফিসিয়াল জার্নাল বা ওয়েবসাইটে এমন কোনো গবেষণা নেই; টিকটক ও ইউটিউবের এআই-জেনারেটেড ফ্যান্টাসি ভিডিও থেকে ছড়ানো।',
    debunkSnippetEn: 'Completely fabricated rumor based on synthetic clickbait videos with zero NASA documentation.'
  },
  {
    id: 'rumor-4',
    title: 'বিশ্বব্যাংক বাংলাদেশের জন্য নতুন জলবায়ু অভিযোজন তহবিল অনুমোদন করেছে',
    claim: 'উপকূলীয় বাঁধ ও জলবায়ু সহনশীল অবকাঠামো উন্নয়নে বিশ্বব্যাংক ১০০ কোটি ডলার অনুদান ও ঋণ অনুমোদন করেছে।',
    category: 'politics',
    categoryLabelBn: 'অর্থনীতি ও জাতীয়',
    categoryLabelEn: 'Economy & National',
    verdict: 'সত্য (True)',
    verdictType: 'true',
    trustScore: 95,
    date: '৭ ঘণ্টা আগে',
    views: '৬.২ হাজার',
    sourcesCount: 6,
    debunkSnippetBn: 'বিশ্বব্যাংকের অফিসিয়াল প্রেস বিজ্ঞপ্তি এবং ইআরডি (অর্থ মন্ত্রণালয়) বৈঠকের যৌথ বিবৃতিতে এর সত্যতা নিশ্চিত করা হয়েছে।',
    debunkSnippetEn: 'Confirmed by official World Bank press releases and Ministry of Finance ERD statements.'
  },
  {
    id: 'rumor-5',
    title: 'মোবাইলে নির্দিষ্ট নম্বরে কল রিসিভ করলে ব্যালেন্স উধাও ও ফোন বিস্ফোরণ',
    claim: '+৯২ বা +৩৭৫ কোড থেকে কল রিসিভ করলেই ফোনের সিম ক্লোন হয়ে ব্যাংক থেকে টাকা কেটে নেওয়া হবে।',
    category: 'social',
    categoryLabelBn: 'সোশ্যাল গুজব',
    categoryLabelEn: 'Social Media',
    verdict: 'বিভ্রান্তিকর (Misleading)',
    verdictType: 'misleading',
    trustScore: 92,
    date: '১ দিন আগে',
    views: '২৫.৩ হাজার',
    sourcesCount: 5,
    debunkSnippetBn: 'কল রিসিভ করে শুধু কথা বললে ব্যাংক ব্যালেন্স কাটার কোনো প্রযুক্তিগত সুযোগ নেই। তবে ওটিপি বা গোপন পিন দিলে প্রতারণা সম্ভব।',
    debunkSnippetEn: 'Answering an incoming call cannot clone a SIM or wipe bank accounts unless secret OTP/PIN is shared.'
  }
];

export const SAMPLE_CLAIMS = {
  bn: [
    'বাংলাদেশে আগামী রবিবার থেকে ১০ দিনের সরকারি ছুটি ঘোষণা করা হয়েছে।',
    'গরম পানিতে লেবু ও বেকিং সোডা মিশিয়ে খেলে যে কোনো ক্যান্সার সেরে যায়।',
    '৫জি মোবাইল টাওয়ারের কারণে পাখির দল মারা যাচ্ছে ও পরিবেশ ধ্বংস হচ্ছে।',
    'জাতীয় নির্বাচন উপলক্ষে সকল নাগরিককে বিনা মূল্যে ৫০০ টাকা মোবাইল রিচার্জ দেওয়া হচ্ছে।'
  ],
  en: [
    'Government announced 10 days of unexpected national public holidays from Sunday.',
    'Lemon juice mixed with baking soda completely eliminates cancer cells.',
    '5G cellular towers are causing mass bird deaths and severe radiation illness.',
    'Government is distributing free $50 mobile balance to all citizen SIM cards.'
  ]
};
