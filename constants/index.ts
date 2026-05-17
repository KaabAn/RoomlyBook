import type { BookingStatus } from '@/types'

// ─── Palette principale ───────────────────────────────────────────────────────
export const COLORS = {
  primary:        '#1D9E75',
  primaryDark:    '#0F6E56',
  primaryLight:   '#E1F5EE',
  primaryMuted:   '#9FE1CB',

  surface:        '#FFFFFF',
  surfaceAlt:     '#F4F4F0',
  background:     '#EBEBEB',

  text:           '#1A1A1A',
  textMuted:      '#666666',
  textHint:       '#AAAAAA',

  border:         'rgba(0,0,0,0.10)',
  borderStrong:   'rgba(0,0,0,0.20)',

  // Statuts
  pending:        { bg: '#FAEEDA', text: '#633806', border: '#EF9F27' },
  inProgress:     { bg: '#E6F1FB', text: '#0C447C', border: '#378ADD' },
  validated:      { bg: '#EAF3DE', text: '#27500A', border: '#639922' },
  refused:        { bg: '#FCEBEB', text: '#791F1F', border: '#E24B4A' },

  // Salles
  roomColors: [
    '#1D9E75', '#378ADD', '#7F77DD',
    '#D4537E', '#BA7517', '#E24B4A',
    '#888780',
  ],
} as const

export const STATUS_CONFIG: Record<BookingStatus, {
  bg: string; text: string; border: string; labelKey: string; icon: string
}> = {
  pending:    { ...COLORS.pending,    labelKey: 'status.pending',    icon: 'clock' },
  inProgress: { ...COLORS.inProgress, labelKey: 'status.inProgress', icon: 'loader' },
  validated:  { ...COLORS.validated,  labelKey: 'status.validated',  icon: 'check' },
  refused:    { ...COLORS.refused,    labelKey: 'status.refused',    icon: 'x' },
}

// ─── Typographie ──────────────────────────────────────────────────────────────
export const FONTS = {
  sizes: {
    xs:   11,
    sm:   13,
    md:   15,
    lg:   17,
    xl:   20,
    xxl:  24,
    h1:   28,
  },
  weights: {
    regular: '400' as const,
    medium:  '500' as const,
    semibold:'600' as const,
    bold:    '700' as const,
  },
}

// ─── Espacements ──────────────────────────────────────────────────────────────
export const SPACING = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  24,
  xxl: 32,
}

export const RADIUS = {
  sm:   6,
  md:   10,
  lg:   14,
  xl:   20,
  full: 999,
}

// ─── Données de démo ──────────────────────────────────────────────────────────
export const DEMO_INSTITUTION_ID = 'inst_alrahman'
