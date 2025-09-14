// src/styles/theme.ts
import { MD3LightTheme } from 'react-native-paper';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#3b82f6',
    primaryContainer: '#eff6ff',
    secondary: '#6b7280',
    secondaryContainer: '#f3f4f6',
    surface: '#ffffff',
    surfaceVariant: '#f9fafb',
    background: '#f9fafb',
    error: '#ef4444',
    errorContainer: '#fef2f2',
    onPrimary: '#ffffff',
    onSecondary: '#ffffff',
    onSurface: '#111827',
    onSurfaceVariant: '#6b7280',
    onBackground: '#111827',
    onError: '#ffffff',
  },
};