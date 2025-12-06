import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { AppState, CognitiveProfile, MemoryPalace, ReadingDrill } from './types';

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [profile, setProfileState] = useState<CognitiveProfile | null>(null);
  const [palaces, setPalaces] = useState<MemoryPalace[]>([]);
  const [drills, setDrills] = useState<ReadingDrill[]>([]);

  const loadProfile = () => {
    const savedProfile = localStorage.getItem('neurovibe_profile');
    if (savedProfile) {
      try {
        setProfileState(JSON.parse(savedProfile));
      } catch (e) {
        console.error("Failed to parse profile from localStorage", e);
      }
    }
  };

  // Load profile from localStorage on mount
  useEffect(() => {
    if (!profile) {
      loadProfile();
    }
  }, []);

  const setProfile = (newProfile: CognitiveProfile) => {
    setProfileState(newProfile);
  };

  const addPalace = (palace: MemoryPalace) => {
    setPalaces((prev) => [palace, ...prev]);
  };

  const updateStationImage = (palaceId: string, stationId: number, imageUrl: string) => {
    setPalaces((prev) => prev.map(palace => {
      if (palace.id !== palaceId) return palace;
      return {
        ...palace,
        stations: palace.stations.map(station => 
          station.id === stationId ? { ...station, imageUrl } : station
        )
      };
    }));
  };

  const addDrill = (drill: ReadingDrill) => {
    setDrills((prev) => [drill, ...prev]);
  };

  return (
    <AppContext.Provider value={{ profile, palaces, drills, setProfile, addPalace, updateStationImage, addDrill, loadProfile }}>
      {children}
    </AppContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useStore must be used within an AppProvider');
  }
  return context;
};