import '@/global.css';

import { Platform } from 'react-native';

export const Brand = {
  blue: '#004D91',
  blueDark: '#033D7C',
  blueSoft: '#EBF2F8',
  green: '#1EA652',
  greenDark: '#15803D',
  greenSoft: '#EAF7EF',
  danger: '#D92D20',
  dangerSoft: '#FEF3F2',
  warning: '#B54708',
  warningSoft: '#FFFAEB',
} as const;

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    background: '#FFFFFF',
    backgroundElement: '#F7F9FC',
    backgroundSelected: '#EBF2F8',
    border: '#E5EAF0',
    card: '#FFFFFF',
    primary: Brand.blue,
    accent: Brand.green,
    danger: Brand.danger,
  },
  dark: {
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    background: '#0B1117',
    backgroundElement: '#131B24',
    backgroundSelected: '#1B2A3A',
    border: '#243242',
    card: '#131B24',
    primary: '#3B82C4',
    accent: '#22C55E',
    danger: '#F97066',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 64 }) ?? 0;
export const MaxContentWidth = 860;
