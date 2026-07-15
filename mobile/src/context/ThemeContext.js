import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { lightColors, darkColors, spacing, borderRadius, typography, shadows, gradients, animation } from '../theme';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState('system');

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const colors = useMemo(() => (isDark ? darkColors : lightColors), [isDark]);

  const toggleMode = useCallback(() => {
    setMode((m) => {
      if (m === 'system') return 'light';
      if (m === 'light') return 'dark';
      return 'system';
    });
  }, []);

  const theme = useMemo(() => ({
    colors,
    isDark,
    mode,
    toggleMode,
    spacing,
    borderRadius,
    typography: Object.fromEntries(
      Object.entries(typography).map(([k, v]) => [k, { ...v, color: v.color || colors.text.primary }])
    ),
    shadows: {
      ...shadows,
      sm: { ...shadows.sm, shadowColor: colors.shadow },
      md: { ...shadows.md, shadowColor: colors.shadow },
      lg: { ...shadows.lg, shadowColor: colors.primary },
      xl: { ...shadows.xl, shadowColor: colors.primaryDark },
    },
    gradients,
    animation,
  }), [colors, isDark, mode, toggleMode]);

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
