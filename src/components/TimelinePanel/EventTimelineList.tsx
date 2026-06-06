import { StyleSheet, View } from 'react-native'

import { EventTimelineCard } from '@/components/EventTimelineCard/EventTimelineCard'
import type { EventTimelineSection } from '@/hooks/useEventTimeline'
import { spacing } from '@/theme/tokens'

export interface EventTimelineListProps {
  sections: EventTimelineSection[]
  selectedEventId: string | null
  onSelectEvent: (eventId: string, venueId: string) => void
}

export function EventTimelineList({
  sections,
  selectedEventId,
  onSelectEvent,
}: EventTimelineListProps) {
  const entries = sections.flatMap((section) => section.entries)

  return (
    <View style={styles.list}>
      {entries.map((entry) => (
        <EventTimelineCard
          key={entry.event.id}
          entry={entry}
          selected={selectedEventId === entry.event.id}
          onSelect={() => onSelectEvent(entry.event.id, entry.event.venue.id)}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
    width: '100%',
  },
})
