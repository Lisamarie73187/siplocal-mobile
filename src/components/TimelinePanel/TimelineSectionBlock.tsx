import { StyleSheet, Text, View } from 'react-native'

import { VenueTimelineCard } from '@/components/VenueTimelineCard/VenueTimelineCard'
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

function formatSectionHeading(section: TimelineSection, nowLabel: string | null): string {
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

export interface TimelineSectionBlockProps {
  section: TimelineSection
  nowLabel: string | null
  isLiveDay: boolean
  selectedVenueId: string | null
  hasUserLocation: boolean
  onSelectVenue: (venueId: string) => void
}

export function TimelineSectionBlock({
  section,
  nowLabel,
  isLiveDay,
  selectedVenueId,
  hasUserLocation,
  onSelectVenue,
}: TimelineSectionBlockProps) {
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
      <View style={styles.entries}>
        {section.entries.map((entry) => (
          <VenueTimelineCard
            key={entry.venue.id}
            entry={entry}
            isLiveDay={isLiveDay}
            hasUserLocation={hasUserLocation}
            selected={selectedVenueId === entry.venue.id}
            onSelect={() => onSelectVenue(entry.venue.id)}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.md,
    marginBottom: spacing.lg,
    width: '100%',
  },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  entries: {
    gap: spacing.md,
    width: '100%',
  },
})
