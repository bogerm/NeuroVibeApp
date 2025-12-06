import { useState } from 'react';
import * as GeminiService from '../services/geminiService';
import { CognitiveProfile, MemoryPalace, ReadingDrill } from '../types';

interface UseGeminiReturn {
  isLoading: boolean;
  error: string | null;
  createProfile: (data: { name: string; learningPref: string; hobbies: string }) => Promise<CognitiveProfile | null>;
  createPalace: (topic: string, profile: CognitiveProfile) => Promise<MemoryPalace | null>;
  createDrill: (text: string) => Promise<ReadingDrill | null>;
  createStationImage: (description: string, size: '1K' | '2K' | '4K') => Promise<string | null>;
}

export const useGemini = (): UseGeminiReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProfile = async (data: { name: string; learningPref: string; hobbies: string }) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await GeminiService.generateCognitiveProfile(data);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate profile');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const createPalace = async (topic: string, profile: CognitiveProfile) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await GeminiService.generateMemoryPalace(topic, profile);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate memory palace');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const createDrill = async (text: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await GeminiService.generateReadingDrill(text);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate drill');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const createStationImage = async (description: string, size: '1K' | '2K' | '4K') => {
    // Note: We don't set global isLoading here to allow partial UI updates
    // The component should handle its own loading state for the specific card
    setError(null);
    try {
      const result = await GeminiService.generateStationImage(description, size);
      return result;
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Failed to generate image');
      return null;
    }
  };

  return {
    isLoading,
    error,
    createProfile,
    createPalace,
    createDrill,
    createStationImage
  };
};