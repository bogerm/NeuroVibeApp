export interface CognitiveProfile {
  name: string;
  learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'reading/writing';
  strengths: string[];
  weaknesses: string[];
  bio: string;
}

export interface MemoryStation {
  id: number;
  location: string;
  imagery: string;
  association: string;
  imageUrl?: string;
}

export interface MemoryPalace {
  id: string;
  topic: string;
  stations: MemoryStation[];
  createdAt: number;
}

export interface DrillQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface ReadingDrill {
  id: string;
  textSnippet: string;
  questions: DrillQuestion[];
  score?: number;
  createdAt: number;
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

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}
