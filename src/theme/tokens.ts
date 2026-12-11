export const colors = {
  background: '#F6F2EA',
  surface: '#FFFFFF',
  surfaceMuted: '#EEE8DD',
  primary: '#315C4C',
  primaryPressed: '#234437',
  text: '#17201D',
  textMuted: '#5D6965',
  border: '#D8D2C7',
  danger: '#B42318',
  dangerSurface: '#FEE4E2',
  warning: '#7A4D0B',
  warningSurface: '#FFF0C2',
  success: '#257A55',
  white: '#FFFFFF',
  overlay: 'rgba(23, 32, 29, 0.08)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  title: 30,
  heading: 22,
  body: 16,
  small: 14,
  caption: 12,
} as const;

export const layout = {
  minTouchTarget: 48,
  maxFormWidth: 480,
  tabletBreakpoint: 700,
} as const;
