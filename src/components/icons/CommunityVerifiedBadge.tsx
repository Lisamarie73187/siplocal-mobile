import { Circle, Path, Svg } from 'react-native-svg'

export interface CommunityVerifiedBadgeProps {
  size?: number
}

export function CommunityVerifiedBadge({ size = 64 }: CommunityVerifiedBadgeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Soft peach circle background */}
      <Circle cx="32" cy="32" r="30" fill="#FFEDE8" />
      {/* Shield */}
      <Path
        d="M32 14L16 21V35C16 45 23 53.5 32 56C41 53.5 48 45 48 35V21L32 14Z"
        fill="none"
        stroke="#E8521A"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Checkmark */}
      <Path
        d="M24 33L29.5 38.5L40 27"
        stroke="#E8521A"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}
