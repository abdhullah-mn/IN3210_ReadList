import { Platform } from 'react-native';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  accent: string;
  accentSoft: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  dangerSurface: string;
  onDanger: string;
  warning: string;
  warningSurface: string;
  success: string;
  overlay: string;
  shadow: string;
}

export interface AppTheme {
  dark: boolean;
  colors: ThemeColors;
}

export const lightTheme: AppTheme = {
  dark: false,
  colors: {
    background: '#F7F2E7',
    surface: '#FFFDF7',
    surfaceElevated: '#FFFFFF',
    surfaceMuted: '#EDE6D8',
    primary: '#173F35',
    primaryPressed: '#0E2E27',
    onPrimary: '#FFFDF7',
    accent: '#B58A3C',
    accentSoft: '#F0E2BE',
    text: '#17211D',
    textMuted: '#66716C',
    border: '#D9D0C0',
    danger: '#A23A32',
    dangerSurface: '#F8E2DF',
    onDanger: '#FFFFFF',
    warning: '#75520F',
    warningSurface: '#F8EBCB',
    success: '#287052',
    overlay: 'rgba(23, 33, 29, 0.10)',
    shadow: '#10231D',
  },
};

export const darkTheme: AppTheme = {
  dark: true,
  colors: {
    background: '#0E1714',
    surface: '#15211D',
    surfaceElevated: '#1B2A25',
    surfaceMuted: '#22342D',
    primary: '#8DB7A1',
    primaryPressed: '#AAD0BC',
    onPrimary: '#10251E',
    accent: '#D8B66A',
    accentSoft: '#3B321E',
    text: '#F6F1E7',
    textMuted: '#B5C0BA',
    border: '#31443C',
    danger: '#FF9B91',
    dangerSurface: '#432522',
    onDanger: '#17100F',
    warning: '#E8C46E',
    warningSurface: '#3B321E',
    success: '#86C7A8',
    overlay: 'rgba(0, 0, 0, 0.24)',
    shadow: '#000000',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: 36,
  title: 30,
  heading: 22,
  body: 16,
  small: 14,
  caption: 12,
} as const;

export const fontFamilies = {
  display: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'serif',
  }),
} as const;

export const layout = {
  minTouchTarget: 48,
  maxFormWidth: 480,
  maxContentWidth: 960,
  tabletBreakpoint: 700,
} as const;
