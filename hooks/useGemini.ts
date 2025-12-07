import { useState } from 'react';
import * as GeminiService from '../services/geminiService';
import { CognitiveProfile, MemoryPalace, ReadingDrill } from '../types';

interface UseGeminiReturn {
  isLoading: boolean;
  error: string | null;
  createProfile: (data: { 
    name: string; 
    readingAnswers: string; 
    selfExplanation: string; 
    preferences: string 
  }) => Promise<CognitiveProfile | null>;
  createPalace: (topic: string, profile: CognitiveProfile) => Promise<MemoryPalace | null>;
  createDrill: (text: string, profile: CognitiveProfile) => Promise<ReadingDrill | null>;
  createPracticeText: (difficulty: string, interests: string) => Promise<string | null>;
  createStationImage: (description: string) => Promise<string | null>;
}

export const useGemini = (): UseGeminiReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProfile = async (data: { 
    name: string; 
    readingAnswers: string; 
    selfExplanation: string; 
    preferences: string 
  }) => {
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

  const createDrill = async (text: string, profile: CognitiveProfile) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await GeminiService.generateReadingDrill(text, profile);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate drill');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const createPracticeText = async (difficulty: string, interests: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await GeminiService.generatePracticeText(difficulty, interests);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate practice text');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const createStationImage = async (description: string) => {
    setError(null);
    try {
      const result = await GeminiService.generateStationImage(description);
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
    createPracticeText,
    createStationImage
  };
};