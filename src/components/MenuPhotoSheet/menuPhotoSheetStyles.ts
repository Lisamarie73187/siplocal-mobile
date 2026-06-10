import { StyleSheet } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

/** Shared bottom-sheet + form styles for menu-photo submission flows. */
export function useSheetStyles() {
  const { colors } = useTheme()

  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'flex-end',
    },
    backdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      maxHeight: '90%',
    },
    sheetContent: {
      padding: spacing.xl,
      paddingBottom: 48,
      gap: spacing.md,
    },
    title: {
      fontFamily: fonts.heading,
      fontSize: 20,
      fontWeight: '700',
      color: colors.dark,
    },
    hint: {
      fontFamily: fonts.body,
      fontSize: 16,
      color: colors.mutedForeground,
      lineHeight: 22,
    },
    success: {
      fontFamily: fonts.body,
      fontSize: 16,
      color: colors.dark,
      lineHeight: 22,
    },
    preview: {
      width: '100%',
      height: 160,
      borderRadius: radius.lg,
      backgroundColor: colors.background,
    },
    error: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.danger,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.lg,
      paddingVertical: spacing.md,
      alignItems: 'center',
      minHeight: 44,
      justifyContent: 'center',
    },
    primaryButtonText: {
      fontFamily: fonts.body,
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    photoActions: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    secondaryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingVertical: spacing.md,
      minHeight: 44,
    },
    photoActionButton: {
      flex: 1,
    },
    secondaryButtonText: {
      fontFamily: fonts.body,
      fontSize: 16,
      fontWeight: '600',
      color: colors.dark,
    },
    cancelButton: {
      alignItems: 'center',
      paddingVertical: spacing.sm,
    },
    cancelText: {
      fontFamily: fonts.body,
      fontSize: 16,
      color: colors.mutedForeground,
    },
    buttonDisabled: {
      opacity: 0.8,
    },
  })
}
