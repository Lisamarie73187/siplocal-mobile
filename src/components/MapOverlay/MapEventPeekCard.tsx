import { Clock, X } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { EventDetail } from '@/types/event'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { formatEventDateLabel, formatEventTimeRange } from '@/utils/eventTime'

export interface MapEventPeekCardProps {
  event: EventDetail
  distanceLabel?: string
  onDetails: () => void
  onDismiss: () => void
}

export function MapEventPeekCard({ event, distanceLabel, onDetails, onDismiss }: MapEventPeekCardProps) {
  const dateLabel = formatEventDateLabel(event)
  const timeLabel = formatEventTimeRange(event)

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.name} numberOfLines={1}>
            {event.title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {event.venue.name}
          </Text>
        </View>
        <View style={styles.topRowEnd}>
          {dateLabel ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText} numberOfLines={1}>
                {dateLabel}
              </Text>
            </View>
          ) : null}
          <Pressable
            onPress={onDismiss}
            style={styles.dismissButton}
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            hitSlop={8}
          >
            <X size={18} color={colors.mutedForeground} strokeWidth={2.25} />
          </Pressable>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItemRow}>
          <Clock size={15} color={colors.secondary} strokeWidth={2} />
          <Text style={[styles.metaItem, styles.metaItemTime]} numberOfLines={1}>
            {timeLabel}
          </Text>
        </View>
        {distanceLabel ? (
          <Text style={styles.distanceLabel} numberOfLines={1}>
            Nearby · {distanceLabel}
          </Text>
        ) : null}
      </View>

      <Pressable
        onPress={onDetails}
        style={({ pressed }) => [styles.detailsLink, pressed && styles.detailsLinkPressed]}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${event.title}`}
        hitSlop={8}
      >
        <Text style={styles.detailsLinkText}>View more</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  dismissButton: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.muted,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  topRowEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: -spacing.xs,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  name: {
    fontFamily: fonts.heading,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.dark,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
    lineHeight: 18,
  },
  badge: {
    backgroundColor: colors.muted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 10,
    fontWeight: '700',
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metaRow: {
    gap: 6,
  },
  metaItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaItem: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  metaItemTime: {
    fontSize: 15,
    color: colors.secondary,
    fontWeight: '600',
  },
  distanceLabel: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  detailsLink: {
    alignSelf: 'center',
    paddingVertical: 0,
    paddingHorizontal: spacing.xs,
    minHeight: 18,
    justifyContent: 'center',
  },
  detailsLinkPressed: {
    opacity: 0.6,
  },
  detailsLinkText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
})
