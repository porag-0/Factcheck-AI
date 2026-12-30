export type Language = 'bn' | 'en';

export type VerdictType = 'fake' | 'true' | 'misleading' | 'unverified';

export type RumorCategory = 'politics' | 'holidays' | 'health' | 'tech' | 'social';

export interface SourceItem {
  title: string;
  url: string;
  snippet?: string;
  domain?: string;
  publishedAt?: string; // ISO-8601 timestamp when available
  publisher?: string;
}

export interface ClaimBreakdownItem {
  subClaim: string;
  status: VerdictType;
  note: string;
}

export interface FactCheckResult {
  id: string;
  claim: string;
  verdict: string;
  verdictType: VerdictType;
  trustScore: number; // 0 - 100
  summary: string;
  explanation: string;
  claimBreakdown?: ClaimBreakdownItem[];
  sources: SourceItem[];
  safetyAdvisory?: string;
  timestamp: string;
  checkedAt?: string; // ISO-8601 timestamp for language-aware formatting
  language: Language;
  searchQueriesUsed?: string[];
  shareableText?: string;
  modelUsed?: string;
}

export interface RumorRadarItem {
  id: string;
  title: string;
  claim: string;
  category: RumorCategory;
  categoryLabelBn: string;
  categoryLabelEn: string;
  verdict: string;
  verdictType: VerdictType;
  trustScore: number;
  publishedAt: string; // ISO-8601 timestamp from live feed
  sourceName: string;
  sourceUrl: string;
  debunkSnippetBn: string;
  debunkSnippetEn: string;
}

export interface RumorRadarResponse {
  items: RumorRadarItem[];
  sampleClaims: string[];
  updatedAt: string;
  language: Language;
  aiEnhanced: boolean;
  cached?: boolean;
}
