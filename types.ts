export enum SourceType {
  RSS = 'RSS',
  YOUTUBE = 'YOUTUBE'
}

export interface Source {
  id: string;
  name: string;
  url: string;
  type: SourceType;
  enabled: boolean;
}

export interface RawArticle {
  title: string;
  link: string;
  content: string; // Snippet or full text
  pubDate: string;
  sourceId: string;
  sourceName: string;
}

export interface AnalysisResult {
  isAiBusiness: boolean;
  score: number;
  chineseSummary: string;
  oneSentenceSummary: string;
  keyInsights: string[];
  goldenQuote: string;
  category: 'Business' | 'Trend' | 'Deep Dive' | 'Other';
}

export interface ProcessedArticle extends RawArticle {
  analysis?: AnalysisResult;
  processedAt: string;
  imageUrl?: string;
}

export interface DailyReport {
  id: string;
  date: string;
  articles: ProcessedArticle[]; // Only score > 7
  totalScanned: number;
  totalKept: number;
}

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'success' | 'warning' | 'error';
  message: string;
}