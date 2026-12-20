export type ThemeMode = 'dark' | 'light';

export interface AppTheme {
  mode: ThemeMode;
  colors: {
    background: string;
    surface: string;
    surfaceElevated: string;
    surfaceMuted: string;
    border: string;
    borderStrong: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    gold: string;
    goldSoft: string;
    goldText: string;
    accentBlue: string;
    accentBlueSoft: string;
    positive: string;
    positiveSoft: string;
    negative: string;
    negativeSoft: string;
    neutral: string;
    neutralSoft: string;
    warning: string;
    warningSoft: string;
    tabBarBg: string;
    tabBarBorder: string;
    skeletonBase: string;
    skeletonHighlight: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    pill: number;
  };
}

const commonMetrics = {
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 20,
    xl: 28,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 22,
    pill: 999,
  },
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  ...commonMetrics,
  colors: {
    background: '#080D18',
    surface: '#111827',
    surfaceElevated: '#172235',
    surfaceMuted: '#0D1424',
    border: '#1E2A40',
    borderStrong: '#2D3E5E',
    textPrimary: '#F8FAFC',
    textSecondary: '#A8B5CC',
    textMuted: '#6B7B96',
    gold: '#F5B942',
    goldSoft: 'rgba(245, 185, 66, 0.14)',
    goldText: '#FCD34D',
    accentBlue: '#38BDF8',
    accentBlueSoft: 'rgba(56, 189, 248, 0.14)',
    positive: '#10B981',
    positiveSoft: 'rgba(16, 185, 129, 0.15)',
    negative: '#F43F5E',
    negativeSoft: 'rgba(244, 63, 94, 0.15)',
    neutral: '#94A3B8',
    neutralSoft: 'rgba(148, 163, 184, 0.14)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245, 158, 11, 0.15)',
    tabBarBg: '#0C1322',
    tabBarBorder: '#1C2840',
    skeletonBase: '#152035',
    skeletonHighlight: '#22314F',
  },
};

export const lightTheme: AppTheme = {
  mode: 'light',
  ...commonMetrics,
  colors: {
    background: '#F3F6FB',
    surface: '#FFFFFF',
    surfaceElevated: '#F8FAFC',
    surfaceMuted: '#EDF2F9',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    gold: '#C98A13',
    goldSoft: 'rgba(201, 138, 19, 0.12)',
    goldText: '#9A6700',
    accentBlue: '#0284C7',
    accentBlueSoft: 'rgba(2, 132, 199, 0.12)',
    positive: '#059669',
    positiveSoft: 'rgba(5, 150, 105, 0.12)',
    negative: '#E11D48',
    negativeSoft: 'rgba(225, 29, 72, 0.12)',
    neutral: '#64748B',
    neutralSoft: 'rgba(100, 116, 139, 0.12)',
    warning: '#D97706',
    warningSoft: 'rgba(217, 119, 6, 0.12)',
    tabBarBg: '#FFFFFF',
    tabBarBorder: '#E2E8F0',
    skeletonBase: '#E2E8F0',
    skeletonHighlight: '#F1F5F9',
  },
};
