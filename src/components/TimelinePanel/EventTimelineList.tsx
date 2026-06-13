import { FlatList, StyleSheet, type StyleProp, type ViewStyle } from 'react-native'
import type { ReactElement } from 'react'
import type { RefreshControlProps } from 'react-native'

import { EventTimelineCard } from '@/components/EventTimelineCard/EventTimelineCard'
import type { EventTimelineSection, TimelineEventEntry } from '@/hooks/useEventTimeline'
import { spacing } from '@/theme/tokens'

export interface EventTimelineListProps {
  sections: EventTimelineSection[]
  selectedEventId: string | null
  onSelectEvent: (eventId: string, venueId: string) => void
  style?: StyleProp<ViewStyle>
  contentContainerStyle?: StyleProp<ViewStyle>
  refreshControl?: ReactElement<RefreshControlProps>
}

export function EventTimelineList({
  sections,
  selectedEventId,
  onSelectEvent,
  style,
  contentContainerStyle,
  refreshControl,
}: EventTimelineListProps) {
  const entries = sections.flatMap((section) => section.entries)

  return (
    <FlatList
      style={style}
      contentContainerStyle={contentContainerStyle}
      data={entries}
      keyExtractor={(entry) => entry.event.id}
      renderItem={({ item }: { item: TimelineEventEntry }) => (
        <EventTimelineCard
          entry={item}
          selected={selectedEventId === item.event.id}
          onSelect={() => onSelectEvent(item.event.id, item.event.venue.id)}
          style={styles.cardSpacing}
        />
      )}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
    />
  )
}

const styles = StyleSheet.create({
  cardSpacing: {
    marginBottom: spacing.md,
  },
})
