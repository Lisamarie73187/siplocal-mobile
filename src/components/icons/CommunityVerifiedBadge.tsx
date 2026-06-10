import { Path, Svg } from 'react-native-svg'

import { useTheme } from '@/hooks/useTheme'

export interface CommunityVerifiedBadgeProps {
  size?: number
}

export function CommunityVerifiedBadge({ size = 64 }: CommunityVerifiedBadgeProps) {
  const { colors } = useTheme()

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Shield */}
      <Path
        d="M32 14L16 21V35C16 45 23 53.5 32 56C41 53.5 48 45 48 35V21L32 14Z"
        fill="none"
        stroke={colors.primary}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Checkmark */}
      <Path
        d="M24 33L29.5 38.5L40 27"
        stroke={colors.primary}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}
