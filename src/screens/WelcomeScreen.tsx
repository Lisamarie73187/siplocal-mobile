import { useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { VisitorTypePicker } from '@/components/VisitorTypePicker'
import { useProfileOnboarding } from '@/hooks/useProfileOnboarding'
import { completeProfileOnboarding, type ProfileVisitorType } from '@/lib/profileApi'
import { colors, fonts, radius, spacing } from '@/theme/tokens'

export function WelcomeScreen() {
  const insets = useSafeAreaInsets()
  const { refetch } = useProfileOnboarding()
  const [visitorType, setVisitorType] = useState<ProfileVisitorType | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleContinue = async (): Promise<void> => {
    if (!visitorType) {
      setError('Choose local or tourist to continue.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      await completeProfileOnboarding(visitorType)
      await refetch()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save your choice.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingTop: insets.top + spacing.xl }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.logo}>SipLocal</Text>
      <Text style={styles.title}>Are you local or visiting?</Text>
      <Text style={styles.subtitle}>
        This helps us tailor happy hour discovery. You can change it anytime in Profile.
      </Text>

      <VisitorTypePicker value={visitorType} onChange={setVisitorType} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={[styles.button, submitting && styles.buttonDisabled]}
        onPress={() => void handleContinue()}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Continue</Text>
        )}
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  logo: {
    fontFamily: fonts.heading,
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 22,
    fontWeight: '700',
    color: colors.dark,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.mutedForeground,
    lineHeight: 22,
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.danger,
  },
  button: {
    marginTop: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.8,
  },
  buttonText: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
})
