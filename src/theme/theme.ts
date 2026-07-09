import { MD3LightTheme } from 'react-native-paper';

export const palette = {
  ink: '#17202A',
  muted: '#6B7280',
  border: '#E5E7EB',
  surface: '#FFFFFF',
  canvas: '#F7F8FA',
  coral: '#FF6B5F',
  blue: '#2F80ED',
  green: '#21A67A',
  amber: '#F5A623',
  violet: '#7C5CFC',
  rose: '#D94F70',
};

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.blue,
    secondary: palette.coral,
    tertiary: palette.green,
    background: palette.canvas,
    surface: palette.surface,
    surfaceVariant: '#EEF2F7',
    outline: palette.border,
    error: '#D92D20',
    onSurface: palette.ink,
    onSurfaceVariant: palette.muted,
  },
  roundness: 14,
};

export const goalGradients = [
  ['#2F80ED', '#56CCF2'],
  ['#21A67A', '#7BD88F'],
  ['#FF6B5F', '#F5A623'],
  ['#7C5CFC', '#B86ADF'],
  ['#D94F70', '#FF8A80'],
] as const;
