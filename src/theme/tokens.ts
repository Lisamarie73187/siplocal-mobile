export const colors = {
  primary: '#FF6B57',
  secondary: '#FF8A3D',
  goldenPeach: '#FFB26B',
  dustyMauve: '#7C5C87',
  softSkyBlue: '#A7D8F5',
  background: '#FFF8F3',
  backgroundLighter: '#fff6f1',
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

export const darkColors = {
  primary: '#fe8994',
  secondary: '#e79bb2',
  goldenPeach: '#e8a87c',
  dustyMauve: '#725a7a',
  softSkyBlue: '#5b7a99',
  background: '#121823',
  backgroundLighter: '#18202f',
  dark: '#f5f0f3',
  openGreen: '#4ade80',
  deepPlum: '#7a9ebe',
  mutedForeground: '#a9aebd',
  border: '#3a4357',
  card: '#1f283b',
  muted: '#323d57',
  danger: '#f87171',
  overlay: 'rgba(0,0,0,0.6)',
  mapHappeningNow: '#ff7582',
  mapStartingSoon: '#e8a87c',
  mapLaterTonight: '#4e3f76',
  mapQuiet: '#6b7280',
  mapSelected: '#5b7a99',
  userLocation: '#4285F4',
} as const

export const darkPinColors: Record<string, string> = {
  happening_now: darkColors.mapHappeningNow,
  starting_soon: darkColors.mapStartingSoon,
  later_tonight: darkColors.mapLaterTonight,
  quiet: darkColors.mapQuiet,
  other_day: darkColors.dustyMauve,
  selected: darkColors.mapSelected,
  none: darkColors.mapQuiet,
}

export type ColorPalette = { [K in keyof typeof colors]: string }

export interface Theme {
  colors: ColorPalette
  pinColors: Record<string, string>
}

export const lightTheme: Theme = { colors, pinColors }
export const darkTheme: Theme = { colors: darkColors, pinColors: darkPinColors }
