
export type Language = 'ru' | 'en' | 'es';

export interface BibleBook {
  id: string;
  names: Record<Language, string>;
  testament: 'Old' | 'New';
  chapters: number;
}

export interface Verse {
  number: number;
  text: string;
}

export interface ChapterContent {
  bookName: string;
  chapterNumber: number;
  verses: Verse[];
  imageUrl?: string;
}

export interface Artifact {
  name: string;
  description: string;
  location: string;
  type: string;
  imageUrl?: string; // URL for the artifact image
}

export interface LocationData {
  name: string;
  modernName: string;
  description: string;
  coordinates: { lat: number; lng: number }; // For map placement
  regionType: string; // e.g., "Empire", "City", "Wilderness"
}

export interface HistoricalContext {
  summary: string;
  timeline: string;
  worldEvents: { year: string; event: string; region: string }[];
  keyFigures: string[];
  culturalInsights: {
    title: string;
    description: string;
  }[];
  artifacts: Artifact[];
  location?: LocationData;
  archaeologicalNote?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface AppSettings {
  fontSize: 'small' | 'medium' | 'large';
  theme: 'paper' | 'dark' | 'focus';
  fontFamily: 'serif' | 'sans';
  language: Language;
}

export interface CommentaryEras {
  patristic: string; // 4th-5th Century (e.g., Augustine, Chrysostom)
  medieval: string; // Medieval / Reformation (e.g., Aquinas, Luther)
  nineteenth: string; // 19th Century Critical
  modern: string; // Modern Scholarship
}

export interface VerseAnalysis {
  verseNumber: number;
  originalLanguage: string;
  phonetic: string;
  originalWordMeanings: string;
  philologyDetails: string; // Deep dive into grammar/syntax
  commentaries: CommentaryEras;
  crossReferences: string[];
}

export type SubscriptionStatus = 'active' | 'trial' | 'expired';

export interface UserSubscription {
  status: SubscriptionStatus;
  trialStartDate: number;
  isPremium: boolean;
}
