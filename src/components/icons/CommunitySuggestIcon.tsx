import { Circle, Ellipse, Path, Rect, Svg } from 'react-native-svg'

export interface CommunitySuggestIconProps {
  size?: number
}

export function CommunitySuggestIcon({ size = 72 }: CommunitySuggestIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 72 72" fill="none">
      {/* Peach background circle */}
      <Circle cx="36" cy="36" r="34" fill="#FFEDE8" />

      {/* Speech bubble with heart */}
      <Rect x="26" y="12" width="22" height="16" rx="4" fill="#FFFFFF" />
      <Path d="M34 28L36 31L38 28H34Z" fill="#FFFFFF" />
      {/* Heart */}
      <Path
        d="M36 24.5C36 24.5 33 22 33 20.5C33 19.1 34.1 18 35.5 18C35.9 18 36.3 18.1 36.6 18.3C36.9 18.1 37.3 18 37.7 18C39.1 18 40.2 19.1 40.2 20.5C40.2 22 37.2 24.5 36 24.5Z"
        fill="#E8521A"
      />

      {/* Center person (largest) */}
      <Circle cx="36" cy="41" r="4.5" fill="#E8521A" />
      <Ellipse cx="36" cy="52" rx="7" ry="5" fill="#E8521A" />

      {/* Left person */}
      <Circle cx="24" cy="43" r="3.5" fill="#F4956A" />
      <Ellipse cx="24" cy="52.5" rx="5.5" ry="4" fill="#F4956A" />

      {/* Right person */}
      <Circle cx="48" cy="43" r="3.5" fill="#F4956A" />
      <Ellipse cx="48" cy="52.5" rx="5.5" ry="4" fill="#F4956A" />
    </Svg>
  )
}
