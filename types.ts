export interface CognitiveProfile {
  name: string;
  // Legacy fields for compatibility
  learningStyle: string;
  strengths: string[];
  weaknesses: string[];
  bio: string;

  // New detailed schema
  processing_style: 'context-first' | 'detail-first' | 'topic-jumper' | 'linear';
  detail_tolerance: 'low' | 'medium' | 'high';
  prefers: string[];
  reading_behavior: {
    summary_length: 'short' | 'medium' | 'long';
    jumping_behavior: 'none' | 'mild' | 'frequent';
    compression_quality: number;
  };
  recommended_strategies: string[];
}

export interface MemoryStation {
  id: number;
  location: string;
  imagery: string;
  association: string;
  imageUrl?: string;
  storyLink?: string;
}

export interface MemoryPalace {
  id: string;
  topic: string;
  stations: MemoryStation[];
  createdAt: number;
}

export interface DrillQuestion {
  id?: number;
  type?: 'open' | 'multiple_choice';
  question: string;
  options?: string[];
  correctAnswerIndex?: number;
}

export interface ReadingDrill {
  id: string;
  textSnippet: string;
  questions: DrillQuestion[];
  score?: number;
  createdAt: number;
  
  // New fields from personalized generation
  recommendedWpm?: number;
  presentationMode?: 'rsvp' | 'chunked' | 'paragraph';
  chunks?: { id: number; text: string }[];
}

export interface AppState {
  profile: CognitiveProfile | null;
  palaces: MemoryPalace[];
  drills: ReadingDrill[];
  setProfile: (profile: CognitiveProfile) => void;
  addPalace: (palace: MemoryPalace) => void;
  updateStationImage: (palaceId: string, stationId: number, imageUrl: string) => void;
  addDrill: (drill: ReadingDrill) => void;
  loadProfile: () => void;
}