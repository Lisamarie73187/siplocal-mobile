import { Circle, Line, Path, Svg } from 'react-native-svg'

export interface SunsetIconProps {
  size?: number
  color?: string
}

export function SunsetIcon({ size = 24, color = '#FF6B57' }: SunsetIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1080 1080" fill="none">
      {/* Horizon line */}
      <Line x1={120} y1={620} x2={960} y2={620} stroke={color} strokeWidth={60} strokeLinecap="round" />
      {/* Lower horizon lines */}
      <Line x1={240} y1={720} x2={840} y2={720} stroke={color} strokeWidth={60} strokeLinecap="round" />
      <Line x1={360} y1={820} x2={720} y2={820} stroke={color} strokeWidth={60} strokeLinecap="round" />
      {/* Sun semicircle */}
      <Path
        d="M300 620 A240 240 0 0 1 780 620"
        stroke={color}
        strokeWidth={60}
        strokeLinecap="round"
        fill="none"
      />
      {/* Top ray */}
      <Line x1={540} y1={180} x2={540} y2={280} stroke={color} strokeWidth={60} strokeLinecap="round" />
      {/* Upper-left ray */}
      <Line x1={290} y1={270} x2={350} y2={330} stroke={color} strokeWidth={60} strokeLinecap="round" />
      {/* Upper-right ray */}
      <Line x1={790} y1={270} x2={730} y2={330} stroke={color} strokeWidth={60} strokeLinecap="round" />
      {/* Left ray */}
      <Line x1={155} y1={490} x2={235} y2={490} stroke={color} strokeWidth={60} strokeLinecap="round" />
      {/* Right ray */}
      <Line x1={925} y1={490} x2={845} y2={490} stroke={color} strokeWidth={60} strokeLinecap="round" />
    </Svg>
  )
}
