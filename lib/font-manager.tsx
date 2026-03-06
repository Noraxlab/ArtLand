import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Font from 'expo-font';

const STORAGE_KEY = '@artland_downloaded_fonts';

export interface FontInfo {
  id: string;
  name: string;
  family: string;
  sampleText: string;
  isBuiltIn: boolean;
  status: 'available' | 'downloading' | 'downloaded' | 'error';
  language: 'all' | 'bn' | 'hi';
}

export interface FontManagerContextValue {
  allFonts: FontInfo[];
  builtInFonts: FontInfo[];
  downloadableFonts: FontInfo[];
  downloadFont: (fontId: string) => Promise<void>;
  isDownloaded: (fontId: string) => boolean;
}

const FONT_URLS: Record<string, string> = {
  'Roboto_400Regular': 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf',
  'Montserrat_400Regular': 'https://fonts.gstatic.com/s/montserrat/v26/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCtr6Hw5aXo.ttf',
  'Lato_400Regular': 'https://fonts.gstatic.com/s/lato/v24/S6uyw4BMUTPHjx4wXg.ttf',
  'Raleway_400Regular': 'https://fonts.gstatic.com/s/raleway/v29/1Ptxg8zYS_SKggPN4iEgvnHyvveLxVvaorCIPrE.ttf',
  'OpenSans_400Regular': 'https://fonts.gstatic.com/s/opensans/v36/memSYaGs126MiZpBA-UvWbX2vVnXBbObj2OVZyOOSr4dVJWUgsjZ0B4gaVc.ttf',
};

const BUILT_IN_FONTS: FontInfo[] = [
  { id: 'inter', name: 'Inter', family: 'Inter_400Regular', sampleText: 'The quick brown fox', isBuiltIn: true, status: 'downloaded', language: 'all' },
  { id: 'poppins', name: 'Poppins', family: 'Poppins_400Regular', sampleText: 'Design is thinking made visual', isBuiltIn: true, status: 'downloaded', language: 'all' },
  { id: 'playfair', name: 'Playfair Display', family: 'PlayfairDisplay_400Regular', sampleText: 'Elegance in every letter', isBuiltIn: true, status: 'downloaded', language: 'all' },
  { id: 'dancing', name: 'Dancing Script', family: 'DancingScript_400Regular', sampleText: 'Beautiful handwriting', isBuiltIn: true, status: 'downloaded', language: 'all' },
  { id: 'oswald', name: 'Oswald', family: 'Oswald_400Regular', sampleText: 'BOLD AND STRONG', isBuiltIn: true, status: 'downloaded', language: 'all' },
  { id: 'noto-bn', name: 'Noto Sans Bengali', family: 'NotoSansBengali_400Regular', sampleText: 'বাংলা ফন্ট প্রিভিউ', isBuiltIn: true, status: 'downloaded', language: 'bn' },
  { id: 'noto-hi', name: 'Noto Sans Devanagari', family: 'NotoSansDevanagari_400Regular', sampleText: 'हिंदी फ़ॉन्ट प्रीव्यू', isBuiltIn: true, status: 'downloaded', language: 'hi' },
];

const INITIAL_DOWNLOADABLE_FONTS: FontInfo[] = [
  { id: 'roboto', name: 'Roboto', family: 'Roboto_400Regular', sampleText: 'Clean and modern', isBuiltIn: false, status: 'available', language: 'all' },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat_400Regular', sampleText: 'Geometric elegance', isBuiltIn: false, status: 'available', language: 'all' },
  { id: 'lato', name: 'Lato', family: 'Lato_400Regular', sampleText: 'Warm and stable', isBuiltIn: false, status: 'available', language: 'all' },
  { id: 'raleway', name: 'Raleway', family: 'Raleway_400Regular', sampleText: 'Thin and elegant', isBuiltIn: false, status: 'available', language: 'all' },
  { id: 'opensans', name: 'Open Sans', family: 'OpenSans_400Regular', sampleText: 'Friendly and open', isBuiltIn: false, status: 'available', language: 'all' },
];

const FontManagerContext = createContext<FontManagerContextValue | null>(null);

export function FontManagerProvider({ children }: { children: ReactNode }) {
  const [downloadableFonts, setDownloadableFonts] = useState<FontInfo[]>(INITIAL_DOWNLOADABLE_FONTS);

  useEffect(() => {
    loadPersistedFonts();
  }, []);

  const loadPersistedFonts = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (!stored) return;

      const downloadedIds: string[] = JSON.parse(stored);
      if (!Array.isArray(downloadedIds) || downloadedIds.length === 0) return;

      const results = await Promise.allSettled(
        downloadedIds.map(async (fontId) => {
          const font = INITIAL_DOWNLOADABLE_FONTS.find((f) => f.id === fontId);
          if (!font) return null;

          const url = FONT_URLS[font.family];
          if (!url) return null;

          await Font.loadAsync({ [font.family]: url });
          return fontId;
        })
      );

      const successfulIds = results
        .filter((r): r is PromiseFulfilledResult<string | null> => r.status === 'fulfilled' && r.value !== null)
        .map((r) => r.value as string);

      if (successfulIds.length > 0) {
        setDownloadableFonts((prev) =>
          prev.map((f) =>
            successfulIds.includes(f.id) ? { ...f, status: 'downloaded' as const } : f
          )
        );

        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(successfulIds));
      }
    } catch {}
  };

  const downloadFont = useCallback(async (fontId: string) => {
    const font = INITIAL_DOWNLOADABLE_FONTS.find((f) => f.id === fontId);
    if (!font) return;

    const url = FONT_URLS[font.family];
    if (!url) return;

    setDownloadableFonts((prev) =>
      prev.map((f) => (f.id === fontId ? { ...f, status: 'downloading' as const } : f))
    );

    try {
      await Font.loadAsync({ [font.family]: url });

      setDownloadableFonts((prev) => {
        const updated = prev.map((f) =>
          f.id === fontId ? { ...f, status: 'downloaded' as const } : f
        );

        const downloadedIds = updated.filter((f) => f.status === 'downloaded').map((f) => f.id);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(downloadedIds)).catch(() => {});

        return updated;
      });
    } catch {
      setDownloadableFonts((prev) =>
        prev.map((f) => (f.id === fontId ? { ...f, status: 'error' as const } : f))
      );
    }
  }, []);

  const isDownloaded = useCallback(
    (fontId: string) => {
      const builtIn = BUILT_IN_FONTS.find((f) => f.id === fontId);
      if (builtIn) return true;

      const downloadable = downloadableFonts.find((f) => f.id === fontId);
      return downloadable?.status === 'downloaded';
    },
    [downloadableFonts]
  );

  const allFonts = useMemo(
    () => [...BUILT_IN_FONTS, ...downloadableFonts],
    [downloadableFonts]
  );

  const value = useMemo<FontManagerContextValue>(
    () => ({
      allFonts,
      builtInFonts: BUILT_IN_FONTS,
      downloadableFonts,
      downloadFont,
      isDownloaded,
    }),
    [allFonts, downloadableFonts, downloadFont, isDownloaded]
  );

  return (
    <FontManagerContext.Provider value={value}>
      {children}
    </FontManagerContext.Provider>
  );
}

export function useFontManager() {
  const context = useContext(FontManagerContext);
  if (!context) {
    throw new Error('useFontManager must be used within a FontManagerProvider');
  }
  return context;
}
