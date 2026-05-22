import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { ThemeColors, DARK_COLORS, LIGHT_COLORS } from './theme';
import { getSettings } from './storage';

interface ThemeContextType {
  colors: ThemeColors;
  isDark: boolean;
  themePreference: 'system' | 'light' | 'dark';
  refreshTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: DARK_COLORS,
  isDark: true,
  themePreference: 'system',
  refreshTheme: async () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [themePreference, setThemePreference] = useState<'system' | 'light' | 'dark'>('system');

  const refreshTheme = async () => {
    const s = await getSettings();
    setThemePreference(s.themePreference || 'system');
  };

  useEffect(() => {
    refreshTheme();
  }, []);

  const isDark =
    themePreference === 'dark' || (themePreference === 'system' && systemColorScheme === 'dark');

  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  return (
    <ThemeContext.Provider value={{ colors, isDark, themePreference, refreshTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
