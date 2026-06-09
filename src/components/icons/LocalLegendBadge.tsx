import { Path, Svg } from 'react-native-svg'

export interface LocalLegendBadgeProps {
  size?: number
}

export function LocalLegendBadge({ size = 64 }: LocalLegendBadgeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Shine lines above shield */}
      <Path d="M32 2V7" stroke="#FF6B57" strokeWidth={2} strokeLinecap="round" />
      <Path d="M22 5L24.2 9.8" stroke="#FF6B57" strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M42 5L39.8 9.8" stroke="#FF6B57" strokeWidth={1.8} strokeLinecap="round" />
      {/* Shield */}
      <Path
        d="M32 12L11 20V37C11 49 20.5 59.5 32 63C43.5 59.5 53 49 53 37V20L32 12Z"
        fill="#FFEDE8"
        stroke="#FF6B57"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* Star */}
      <Path
        d="M32 26L34.5 33H42L36 37.5L38.5 44.5L32 40L25.5 44.5L28 37.5L22 33H29.5L32 26Z"
        fill="#FFB26B"
        stroke="#FF6B57"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  )
}
