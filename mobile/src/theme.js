export const lightColors = {
  primary: '#6366F1',
  primaryLight: '#A5B4FC',
  primaryDark: '#4338CA',
  secondary: '#8B5CF6',
  accent: '#06B6D4',
  background: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  cardBorder: 'rgba(0,0,0,0.04)',
  overlay: 'rgba(15, 23, 42, 0.5)',
  text: {
    primary: '#0F172A',
    secondary: '#475569',
    muted: '#94A3B8',
    inverse: '#FFFFFF',
    link: '#6366F1',
  },
  status: {
    success: '#10B981',
    successBg: '#ECFDF5',
    successText: '#065F46',
    error: '#EF4444',
    errorBg: '#FEF2F2',
    errorText: '#991B1B',
    warning: '#F59E0B',
    warningBg: '#FFFBEB',
    warningText: '#92400E',
    info: '#3B82F6',
    infoBg: '#EFF6FF',
    infoText: '#1E40AF',
  },
  ipk: {
    high: '#10B981',
    highBg: '#ECFDF5',
    medium: '#3B82F6',
    mediumBg: '#EFF6FF',
    low: '#F59E0B',
    lowBg: '#FFFBEB',
    veryLow: '#EF4444',
    veryLowBg: '#FEF2F2',
  },
  input: {
    border: '#E2E8F0',
    borderFocus: '#6366F1',
    bg: '#F8FAFC',
    bgFocus: '#FFFFFF',
    label: '#64748B',
  },
  divider: '#F1F5F9',
  shadow: '#000000',
  chart: ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4'],
  headerBg: '#6366F1',
  skeleton: '#E2E8F0',
};

export const darkColors = {
  primary: '#818CF8',
  primaryLight: '#A5B4FC',
  primaryDark: '#6366F1',
  secondary: '#A78BFA',
  accent: '#22D3EE',
  background: '#0F172A',
  surface: '#1E293B',
  surfaceElevated: '#334155',
  cardBorder: 'rgba(255,255,255,0.05)',
  overlay: 'rgba(0, 0, 0, 0.7)',
  text: {
    primary: '#F1F5F9',
    secondary: '#94A3B8',
    muted: '#64748B',
    inverse: '#0F172A',
    link: '#818CF8',
  },
  status: {
    success: '#34D399',
    successBg: '#064E3B',
    successText: '#A7F3D0',
    error: '#F87171',
    errorBg: '#450A0A',
    errorText: '#FECACA',
    warning: '#FBBF24',
    warningBg: '#451A03',
    warningText: '#FDE68A',
    info: '#60A5FA',
    infoBg: '#1E3A5F',
    infoText: '#BFDBFE',
  },
  ipk: {
    high: '#34D399',
    highBg: '#064E3B',
    medium: '#60A5FA',
    mediumBg: '#1E3A5F',
    low: '#FBBF24',
    lowBg: '#451A03',
    veryLow: '#F87171',
    veryLowBg: '#450A0A',
  },
  input: {
    border: '#334155',
    borderFocus: '#818CF8',
    bg: '#1E293B',
    bgFocus: '#334155',
    label: '#94A3B8',
  },
  divider: '#1E293B',
  shadow: '#000000',
  chart: ['#818CF8', '#A78BFA', '#F472B6', '#FBBF24', '#34D399', '#22D3EE'],
  headerBg: '#1E293B',
  skeleton: '#334155',
};

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, xxxxl: 40,
};

export const borderRadius = {
  xs: 6, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, full: 9999,
};

export const typography = {
  h1: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  h2: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3 },
  h3: { fontSize: 20, fontWeight: '700' },
  h4: { fontSize: 17, fontWeight: '700' },
  body: { fontSize: 15, fontWeight: '400', lineHeight: 22 },
  bodyBold: { fontSize: 15, fontWeight: '600' },
  caption: { fontSize: 13, fontWeight: '400' },
  captionBold: { fontSize: 13, fontWeight: '600' },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
  small: { fontSize: 11, fontWeight: '500' },
};

export const shadows = {
  xs: { shadowColor: '#000000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 2, elevation: 0.5 },
  sm: { shadowColor: '#000000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  md: { shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  lg: { shadowColor: '#6366F1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 6 },
  xl: { shadowColor: '#4338CA', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.18, shadowRadius: 16, elevation: 8 },
};

export const gradients = {
  primary: ['#6366F1', '#8B5CF6'],
  success: ['#10B981', '#059669'],
  danger: ['#EF4444', '#DC2626'],
  warning: ['#F59E0B', '#D97706'],
  info: ['#3B82F6', '#2563EB'],
  accent: ['#06B6D4', '#0891B2'],
};

export const animation = {
  spring: { damping: 14, stiffness: 160 },
  springGentle: { damping: 18, stiffness: 120 },
  springSnappy: { damping: 12, stiffness: 200 },
  timing: { duration: 300 },
  timingFast: { duration: 180 },
  stagger: 60,
};
