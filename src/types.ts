export type Language = 'bn' | 'en';

export type VerdictType = 'fake' | 'true' | 'misleading' | 'unverified';

export interface SourceItem {
  title: string;
  url: string;
  snippet?: string;
  domain?: string;
}

export interface ClaimBreakdownItem {
  subClaim: string;
  status: 'fake' | 'true' | 'misleading' | 'unverified';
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
  language: Language;
  searchQueriesUsed?: string[];
  shareableText?: string;
}

export interface RumorRadarItem {
  id: string;
  title: string;
  claim: string;
  category: 'politics' | 'holidays' | 'health' | 'tech' | 'social';
  categoryLabelBn: string;
  categoryLabelEn: string;
  verdict: string;
  verdictType: VerdictType;
  trustScore: number;
  date: string;
  views: string;
  sourcesCount: number;
  debunkSnippetBn: string;
  debunkSnippetEn: string;
}
