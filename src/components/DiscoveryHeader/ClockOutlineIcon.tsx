import { Circle, Line, Svg } from 'react-native-svg'

export interface ClockOutlineIconProps {
  size?: number
  color?: string
}

export function ClockOutlineIcon({ size = 16, color = '#FF6B57' }: ClockOutlineIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 128 128" fill="none">
      <Circle cx={64} cy={64} r={46} stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <Line x1={64} y1={18} x2={64} y2={25} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <Line x1={64} y1={103} x2={64} y2={110} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <Line x1={18} y1={64} x2={25} y2={64} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <Line x1={103} y1={64} x2={110} y2={64} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <Circle cx={64} cy={64} r={5} stroke={color} strokeWidth={9} />
      <Line x1={64} y1={64} x2={64} y2={34} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <Line x1={64} y1={64} x2={84} y2={84} stroke={color} strokeWidth={9} strokeLinecap="round" />
    </Svg>
  )
}
