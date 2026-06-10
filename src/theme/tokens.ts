export const colors = {
  primary: '#FF6B57',
  secondary: '#FF8A3D',
  goldenPeach: '#FFB26B',
  dustyMauve: '#7C5C87',
  softSkyBlue: '#A7D8F5',
  background: '#FFF8F3',
  dark: '#2E2A35',
  openGreen: '#22C55E',
  deepPlum: '#4B3B59',
  mutedForeground: '#6B6560',
  border: '#E8E0DA',
  card: '#FFFFFF',
  muted: '#F5EDE8',
  danger: '#B91C1C',
  overlay: 'rgba(0,0,0,0.45)',
  mapHappeningNow: '#FF6B57',
  mapStartingSoon: '#FFB26B',
  mapLaterTonight: '#7C5C87',
  mapQuiet: '#9CA3AF',
  mapSelected: '#A7D8F5',
  userLocation: '#4285F4',
} as const

export const fonts = {
  heading: 'Poppins',
  body: 'Inter',
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999,
} as const

export const pinColors: Record<string, string> = {
  happening_now: colors.mapHappeningNow,
  starting_soon: colors.mapStartingSoon,
  later_tonight: colors.mapLaterTonight,
  quiet: colors.mapQuiet,
  other_day: colors.dustyMauve,
  selected: colors.mapSelected,
  none: colors.mapQuiet,
}
