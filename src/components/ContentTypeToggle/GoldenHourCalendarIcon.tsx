import { Path, Rect, Svg } from 'react-native-svg'

export interface GoldenHourCalendarIconProps {
  size?: number
  color?: string
}

export function GoldenHourCalendarIcon({ size = 16, color = '#FF6B57' }: GoldenHourCalendarIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024" fill="none">
      <Path
        d="M308 270H716C777.856 270 828 320.144 828 382V710C828 771.856 777.856 822 716 822H308C246.144 822 196 771.856 196 710V382C196 320.144 246.144 270 308 270Z"
        stroke={color}
        strokeWidth={44}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M196 426H828"
        stroke={color}
        strokeWidth={44}
        strokeLinecap="round"
      />
      <Path
        d="M356 202V318"
        stroke={color}
        strokeWidth={58}
        strokeLinecap="round"
      />
      <Path
        d="M668 202V318"
        stroke={color}
        strokeWidth={58}
        strokeLinecap="round"
      />
      <Rect x={322} y={510} width={76} height={76} rx={12} stroke={color} strokeWidth={40} />
      <Rect x={474} y={510} width={76} height={76} rx={12} stroke={color} strokeWidth={40} />
      <Rect x={626} y={510} width={76} height={76} rx={12} stroke={color} strokeWidth={40} />
      <Rect x={322} y={658} width={76} height={76} rx={12} stroke={color} strokeWidth={40} />
      <Rect x={474} y={658} width={76} height={76} rx={12} stroke={color} strokeWidth={40} />
      <Rect x={626} y={658} width={76} height={76} rx={12} stroke={color} strokeWidth={40} />
    </Svg>
  )
}
