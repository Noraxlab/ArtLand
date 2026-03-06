import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

const CUSTOM_FONTS_KEY = '@artland_custom_fonts';
const CUSTOM_BACKGROUNDS_KEY = '@artland_custom_backgrounds';

export interface CustomFont {
  id: string;
  name: string;
  uri: string;
  addedAt: number;
}

export interface CustomBackground {
  id: string;
  name: string;
  uri: string;
  addedAt: number;
}

interface CustomLibraryContextValue {
  customFonts: CustomFont[];
  customBackgrounds: CustomBackground[];
  addCustomFont: (font: Omit<CustomFont, 'id' | 'addedAt'>) => void;
  removeCustomFont: (id: string) => void;
  addCustomBackground: (bg: Omit<CustomBackground, 'id' | 'addedAt'>) => void;
  removeCustomBackground: (id: string) => void;
}

const CustomLibraryContext = createContext<CustomLibraryContextValue | null>(null);

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function CustomLibraryProvider({ children }: { children: ReactNode }) {
  const [customFonts, setCustomFonts] = useState<CustomFont[]>([]);
  const [customBackgrounds, setCustomBackgrounds] = useState<CustomBackground[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(CUSTOM_FONTS_KEY),
      AsyncStorage.getItem(CUSTOM_BACKGROUNDS_KEY),
    ]).then(([fonts, backgrounds]) => {
      if (fonts) {
        try { setCustomFonts(JSON.parse(fonts)); } catch {}
      }
      if (backgrounds) {
        try { setCustomBackgrounds(JSON.parse(backgrounds)); } catch {}
      }
      setLoaded(true);
    });
  }, []);

  const addCustomFont = useCallback((font: Omit<CustomFont, 'id' | 'addedAt'>) => {
    setCustomFonts(prev => {
      const newFont: CustomFont = {
        ...font,
        id: generateId(),
        addedAt: Date.now(),
      };
      const updated = [...prev, newFont];
      AsyncStorage.setItem(CUSTOM_FONTS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeCustomFont = useCallback((id: string) => {
    setCustomFonts(prev => {
      const updated = prev.filter(f => f.id !== id);
      AsyncStorage.setItem(CUSTOM_FONTS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addCustomBackground = useCallback((bg: Omit<CustomBackground, 'id' | 'addedAt'>) => {
    setCustomBackgrounds(prev => {
      const newBg: CustomBackground = {
        ...bg,
        id: generateId(),
        addedAt: Date.now(),
      };
      const updated = [...prev, newBg];
      AsyncStorage.setItem(CUSTOM_BACKGROUNDS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeCustomBackground = useCallback((id: string) => {
    setCustomBackgrounds(prev => {
      const updated = prev.filter(b => b.id !== id);
      AsyncStorage.setItem(CUSTOM_BACKGROUNDS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = useMemo(() => ({
    customFonts,
    customBackgrounds,
    addCustomFont,
    removeCustomFont,
    addCustomBackground,
    removeCustomBackground,
  }), [customFonts, customBackgrounds, addCustomFont, removeCustomFont, addCustomBackground, removeCustomBackground]);

  if (!loaded) return null;

  return (
    <CustomLibraryContext.Provider value={value}>
      {children}
    </CustomLibraryContext.Provider>
  );
}

export function useCustomLibrary() {
  const context = useContext(CustomLibraryContext);
  if (!context) {
    throw new Error('useCustomLibrary must be used within a CustomLibraryProvider');
  }
  return context;
}
