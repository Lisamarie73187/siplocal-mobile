import { useEffect, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'

import { CalendarOutlineIcon } from '@/components/DiscoveryHeader/CalendarOutlineIcon'
import { ClockOutlineIcon } from '@/components/DiscoveryHeader/ClockOutlineIcon'
import { DiscoveryFilterButton } from '@/components/DiscoveryHeader/DiscoveryFilterButton'
import {
  TIME_FILTER_MIN_MINUTES,
  type DiscoveryFiltersState,
  type ViewDayFilter,
} from '@/hooks/useDiscoveryFilters'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { getTimeFilterButtonLabel } from '@/utils/discoveryFilters'
import {
  getViewDayButtonLabel,
  isViewDayOptionActive,
  WEEKDAY_PICKER_OPTIONS,
} from '@/utils/viewDayPicker'

import { TimePointSlider } from './TimePointSlider'

export interface DayTimeControlsProps {
  applied: Pick<DiscoveryFiltersState, 'viewDay' | 'timeAtMinutes'>
  setAppliedViewDay: (viewDay: ViewDayFilter) => void
  setAppliedTimeAt: (minutes: number | null) => void
  clearAppliedTime: () => void
  layout?: 'popover' | 'inline'
}

const DAY_OPTIONS: { id: ViewDayFilter; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'any', label: 'Any day' },
  ...WEEKDAY_PICKER_OPTIONS,
]

function getDayFilterLabel(viewDay: ViewDayFilter): string {
  return getViewDayButtonLabel(viewDay)
}

export function DayTimeControls({
  applied,
  setAppliedViewDay,
  setAppliedTimeAt,
  clearAppliedTime,
  layout = 'popover',
}: DayTimeControlsProps) {
  const [dayPopoverOpen, setDayPopoverOpen] = useState(false)
  const [timePopoverOpen, setTimePopoverOpen] = useState(false)
  const [draftTimeAtMinutes, setDraftTimeAtMinutes] = useState(TIME_FILTER_MIN_MINUTES)

  useEffect(() => {
    if (timePopoverOpen) {
      setDraftTimeAtMinutes(applied.timeAtMinutes ?? TIME_FILTER_MIN_MINUTES)
    }
  }, [timePopoverOpen, applied.timeAtMinutes])

  const dayLabel = getDayFilterLabel(applied.viewDay)
  const timeLabel = getTimeFilterButtonLabel(applied.timeAtMinutes)
  const dayActive = applied.viewDay !== 'any'
  const timeActive = applied.timeAtMinutes !== null

  const selectViewDay = (viewDay: ViewDayFilter): void => {
    setAppliedViewDay(viewDay)
    setDayPopoverOpen(false)
  }

  const openTimePopover = (): void => {
    setDayPopoverOpen(false)
    setDraftTimeAtMinutes(applied.timeAtMinutes ?? TIME_FILTER_MIN_MINUTES)
    setTimePopoverOpen(true)
  }

  if (layout === 'inline') {
    return (
      <View style={styles.inlineContainer}>
        <View style={styles.inlineGroup}>
          <Text style={styles.inlineLabel}>DAY</Text>
          <View style={styles.dayChipRow}>
            {DAY_OPTIONS.map((option) => {
              const active = isViewDayOptionActive(applied.viewDay, option.id)
              return (
                <Pressable
                  key={String(option.id)}
                  style={[styles.dayChip, active && styles.dayChipActive]}
                  onPress={() => setAppliedViewDay(option.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
                    {option.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>

        <View style={styles.inlineGroup}>
          <Text style={styles.inlineLabel}>TIME</Text>
          <TimePointSlider
            value={applied.timeAtMinutes ?? TIME_FILTER_MIN_MINUTES}
            onChange={(minutes) => setAppliedTimeAt(minutes)}
          />
          {timeActive ? (
            <Pressable style={styles.clearTimeButton} onPress={clearAppliedTime}>
              <Text style={styles.clearTimeText}>Any time</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    )
  }

  return (
    <>
      <DiscoveryFilterButton
        label={dayLabel}
        customIcon={<CalendarOutlineIcon size={16} color={dayActive ? colors.primary : colors.dark} />}
        tone="soft"
        active={dayActive}
        showChevron
        onPress={() => {
          setTimePopoverOpen(false)
          setDayPopoverOpen(true)
        }}
        style={styles.dayButton}
      />

      <DiscoveryFilterButton
        label={timeLabel}
        customIcon={<ClockOutlineIcon size={18} color={timeActive ? colors.primary : colors.dark} />}
        tone="soft"
        showChevron
        active={timeActive}
        onPress={openTimePopover}
        style={styles.timeButton}
      />

      <Modal visible={dayPopoverOpen} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setDayPopoverOpen(false)}>
          <View style={styles.popover}>
            {DAY_OPTIONS.map((option) => (
              <Pressable
                key={String(option.id)}
                style={[
                  styles.popoverItem,
                  isViewDayOptionActive(applied.viewDay, option.id) && styles.popoverItemActive,
                ]}
                onPress={() => selectViewDay(option.id)}
              >
                <Text style={styles.popoverText}>{option.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={timePopoverOpen} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setTimePopoverOpen(false)}>
          <View style={styles.timePopover}>
            <TimePointSlider
              value={draftTimeAtMinutes}
              onChange={(minutes) => {
                setDraftTimeAtMinutes(minutes)
                setAppliedTimeAt(minutes)
              }}
            />
            {timeActive ? (
              <Pressable
                style={styles.clearTimeButton}
                onPress={() => {
                  clearAppliedTime()
                  setTimePopoverOpen(false)
                }}
              >
                <Text style={styles.clearTimeText}>Any time</Text>
              </Pressable>
            ) : null}
          </View>
        </Pressable>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  dayButton: {
    flex: 1.1,
  },
  timeButton: {
    flex: 1.2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  popover: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: 4,
  },
  popoverItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  popoverItemActive: {
    backgroundColor: `${colors.primary}18`,
  },
  popoverText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
  },
  timePopover: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  clearTimeButton: {
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  clearTimeText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  inlineContainer: {
    gap: spacing.lg,
  },
  inlineGroup: {
    gap: spacing.sm,
  },
  inlineLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.mutedForeground,
  },
  dayChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dayChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    minHeight: 40,
    justifyContent: 'center',
  },
  dayChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayChipText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark,
  },
  dayChipTextActive: {
    color: '#FFFFFF',
  },
})
