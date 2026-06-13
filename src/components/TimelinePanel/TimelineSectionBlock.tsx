import { StyleSheet, Text, View } from 'react-native'

import type { TimelineSection } from '@/hooks/useHappyHourTimeline'
import { useTheme } from '@/hooks/useTheme'
import { fonts, spacing } from '@/theme/tokens'

export type TimelineSectionDotTone = 'now' | 'soon' | 'later' | 'time'

export function getTimelineSectionDotTone(sectionId: string): TimelineSectionDotTone {
  if (sectionId === 'happening_now') {
    return 'now'
  }
  if (sectionId === 'starting_soon') {
    return 'soon'
  }
  if (sectionId === 'later_tonight') {
    return 'later'
  }
  return 'time'
}

export function formatSectionHeading(section: TimelineSection, nowLabel: string | null): string {
  if (section.id === 'happening_now' && nowLabel) {
    return `NOW · ${nowLabel}`
  }
  if (section.id === 'starting_soon') {
    return 'STARTING SOON'
  }
  if (section.id === 'later_tonight') {
    return 'LATER TONIGHT'
  }
  return section.title.toUpperCase()
}

export interface TimelineSectionHeaderProps {
  section: TimelineSection
  nowLabel: string | null
}

export function TimelineSectionHeader({ section, nowLabel }: TimelineSectionHeaderProps) {
  const { colors } = useTheme()
  const dotTone = getTimelineSectionDotTone(section.id)
  const heading = formatSectionHeading(section, nowLabel)

  const headingColor =
    dotTone === 'now'
      ? colors.mapHappeningNow
      : dotTone === 'later'
        ? colors.mapLaterTonight
        : colors.dark

  return (
    <View style={styles.block}>
      <Text style={[styles.heading, { color: headingColor }]}>{heading}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  block: {
    width: '100%',
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
})
