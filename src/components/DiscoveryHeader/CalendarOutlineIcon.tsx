import { Path, Rect, Svg } from 'react-native-svg'

export interface CalendarOutlineIconProps {
  size?: number
  color?: string
}

export function CalendarOutlineIcon({ size = 16, color = '#FF6B57' }: CalendarOutlineIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={5} width={16} height={15} rx={3} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M4 9H20" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M8 3V7" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M16 3V7" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  )
}
