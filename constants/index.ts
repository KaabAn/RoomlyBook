import type { BookingStatus } from '@/types'

export const COLORS = {
  primary: '#0E7A5F',
  primaryDark: '#064734',
  primaryLight: '#E8F6F1',
  primaryMuted: '#A7DCCB',
  emerald: '#10A36D',
  gold: '#E7A72F',

  surface: '#FFFFFF',
  surfaceAlt: '#F7F9F7',
  background: '#F4F7F5',
  backgroundSoft: '#EEF7F2',

  text: '#0B1F1A',
  textMuted: '#5F6F6A',
  textHint: '#98A5A1',

  border: 'rgba(10, 60, 45, 0.08)',
  borderStrong: 'rgba(10, 60, 45, 0.16)',
  shadow: 'rgba(7, 43, 33, 0.16)',

  pending: { bg: '#FFF5DF', text: '#81530A', border: '#F0B84B' },
  inProgress: { bg: '#E8F1FF', text: '#1451A3', border: '#7EAAFF' },
  validated: { bg: '#E9F8EF', text: '#0D6A41', border: '#9BD7B5' },
  refused: { bg: '#FDECEC', text: '#A92828', border: '#F0A0A0' },

  roomColors: ['#0E7A5F', '#1C8B7B', '#2F80ED', '#6C63FF', '#D97706', '#DC2626', '#64748B'],
} as const

export const STATUS_CONFIG: Record<BookingStatus, { bg: string; text: string; border: string; labelKey: string; icon: string }> = {
  pending: { ...COLORS.pending, labelKey: 'status.pending', icon: 'time' },
  inProgress: { ...COLORS.inProgress, labelKey: 'status.inProgress', icon: 'hourglass' },
  validated: { ...COLORS.validated, labelKey: 'status.validated', icon: 'checkmark' },
  refused: { ...COLORS.refused, labelKey: 'status.refused', icon: 'close' },
}

export const FONTS = {
  sizes: { xs: 11, sm: 13, md: 15, lg: 18, xl: 22, xxl: 26, h1: 31 },
  weights: { regular: '400' as const, medium: '500' as const, semibold: '600' as const, bold: '800' as const },
}

export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 }
export const RADIUS = { sm: 8, md: 12, lg: 18, xl: 24, xxl: 30, full: 999 }

export const SHADOW = {
  card: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 22,
    elevation: 4,
  },
  soft: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 2,
  },
}

export const DEMO_INSTITUTION_ID = 'inst_alrahman'
