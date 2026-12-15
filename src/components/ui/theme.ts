export const colors = {
  indigo: {
    50: '#EEF2FF',
    100: '#E0E7FF',
    200: '#C7D2FE',
    300: '#A5B4FC',
    400: '#818CF8',
    500: '#6366F1',
    600: '#4F46E5',
    700: '#4338CA',
  },
  green: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
  },
  orange: {
    50: '#FFF7ED',
    100: '#FED7AA',
    200: '#FDBA74',
    300: '#FDBA74',
    400: '#F97316',
    500: '#F97316',
    600: '#EA580C',
    700: '#C2410C',
    800: '#92400E',
    900: '#78350F',
  },
  red: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#2F3545',
    900: '#111827',
  },
  white: '#FFFFFF',
  amber: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },
  blue: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },
  purple: {
    50: '#F5F3FF',
    100: '#EDE9FE',
    200: '#DDD6FE',
    300: '#C4B5FD',
    400: '#A78BFA',
    500: '#8B5CF6',
    600: '#7C3AED',
    700: '#6D28D9',
    800: '#5B21B6',
    900: '#4C1D95',
  },
};

/** Semantic tokens — prefer these over raw palette values in components. */
export const semantic = {
  bg: colors.gray[50],
  surface: colors.white,
  border: '#EEF0F5',
  divider: colors.gray[100],
  brand: colors.indigo[600],
  text: {
    primary: colors.gray[900],
    secondary: colors.gray[600],
    /** Lightest color allowed for readable text on white (AA). */
    muted: colors.gray[500],
    inverse: colors.white,
  },
  success: colors.green[600],
  danger: colors.red[500],
};

export type MetricKey =
  | 'sales'
  | 'profit'
  | 'netProfit'
  | 'actualProfit'
  | 'collected'
  | 'returned'
  | 'marketing'
  | 'due';

/** Single source of truth for how each business metric is colored / iconed. */
export const metricColors: Record<
  MetricKey,
  { color: string; bg: string; icon: 'shopping-cart' | 'dollar-sign' | 'trending-up' | 'check-square' | 'download' | 'rotate-ccw' | 'radio' | 'file-text' }
> = {
  sales: { color: colors.gray[900], bg: colors.gray[100], icon: 'shopping-cart' },
  profit: { color: colors.indigo[600], bg: colors.indigo[50], icon: 'dollar-sign' },
  netProfit: { color: colors.green[600], bg: colors.green[50], icon: 'trending-up' },
  actualProfit: { color: colors.blue[600], bg: colors.blue[50], icon: 'check-square' },
  collected: { color: colors.green[600], bg: colors.green[50], icon: 'download' },
  returned: { color: colors.orange[600], bg: colors.orange[50], icon: 'rotate-ccw' },
  marketing: { color: colors.purple[500], bg: colors.purple[50], icon: 'radio' },
  due: { color: colors.red[500], bg: colors.red[50], icon: 'file-text' },
};

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 } as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
} as const;
