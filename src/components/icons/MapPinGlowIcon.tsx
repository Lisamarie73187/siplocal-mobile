import { Circle, Path, Svg } from 'react-native-svg'

export interface MapPinGlowIconProps {
  size?: number
}

export function MapPinGlowIcon({ size = 64 }: MapPinGlowIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Circle background */}
      <Circle cx={32} cy={32} r={28} fill="#FFEDE8" />
      {/* Shine lines */}
      <Path d="M32 8V12" stroke="#FF6B57" strokeWidth={2} strokeLinecap="round" />
      <Path d="M22 11L24 14.5" stroke="#FF6B57" strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M42 11L40 14.5" stroke="#FF6B57" strokeWidth={1.8} strokeLinecap="round" />
      {/* Pin */}
      <Path
        d="M32 18C26.477 18 22 22.477 22 28C22 35 32 46 32 46C32 46 42 35 42 28C42 22.477 37.523 18 32 18Z"
        stroke="#FF6B57"
        strokeWidth={2}
        strokeLinejoin="round"
        fill="none"
      />
      {/* Pin inner circle */}
      <Circle cx={32} cy={28} r={4} stroke="#FF6B57" strokeWidth={2} />
    </Svg>
  )
}
