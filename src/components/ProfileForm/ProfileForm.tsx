import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'

import { VisitorTypePicker } from '@/components/VisitorTypePicker'
import { useTheme } from '@/hooks/useTheme'
import {
  getUserProfile,
  updateUserProfile,
  type ProfileGender,
  type ProfileVisitorType,
  type UserProfileData,
} from '@/lib/profileApi'
import { fonts, radius, spacing } from '@/theme/tokens'
import { PROFILE_GENDER_OPTIONS } from '@/utils/profileGender/profileGender'

interface ProfileFormState {
  displayName: string
  preferredCityId: string
  visitorType: ProfileVisitorType | null
  dateOfBirth: string
  gender: ProfileGender | null
  neighborhoodOrZip: string
  notifications: UserProfileData['notifications']
}

function profileToFormState(profile: UserProfileData): ProfileFormState {
  return {
    displayName: profile.displayName,
    preferredCityId: profile.preferredCityId ?? profile.cities[0]?.id ?? '',
    visitorType: profile.visitorType,
    dateOfBirth: profile.dateOfBirth ?? '',
    gender: profile.gender,
    neighborhoodOrZip: profile.neighborhoodOrZip ?? '',
    notifications: { ...profile.notifications },
  }
}

export function ProfileForm({ onSignOut }: { onSignOut: () => void }) {
  const { colors } = useTheme()
  const [form, setForm] = useState<ProfileFormState | null>(null)
  const [cities, setCities] = useState<UserProfileData['cities']>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  useEffect(() => {
    void getUserProfile()
      .then((data) => {
        setCities(data.cities)
        setForm(profileToFormState(data))
        setError(null)
      })
      .catch((loadError) => {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load profile')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (): Promise<void> => {
    if (!form) {
      return
    }

    if (!form.displayName.trim()) {
      setError('Enter a display name.')
      return
    }

    if (!form.preferredCityId) {
      setError('Choose a preferred city.')
      return
    }

    setSaving(true)
    setError(null)
    setFeedback(null)

    try {
      const result = await updateUserProfile({
        displayName: form.displayName.trim(),
        preferredCityId: form.preferredCityId,
        visitorType: form.visitorType,
        dateOfBirth: form.dateOfBirth.trim() || null,
        gender: form.gender,
        neighborhoodOrZip: form.neighborhoodOrZip.trim() || null,
        notifications: form.notifications,
      })
      setFeedback(result.message)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) {
    return (
      <View style={styles.centered}>
        {error ? (
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
        ) : (
          <ActivityIndicator color={colors.primary} />
        )}
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: colors.dark }]}>About you</Text>

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Display name</Text>
      <TextInput
        value={form.displayName}
        onChangeText={(displayName) => setForm({ ...form, displayName })}
        style={[styles.input, { color: colors.dark, backgroundColor: colors.card, borderColor: colors.border }]}
        placeholder="Your name"
        placeholderTextColor={colors.mutedForeground}
      />

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Preferred city</Text>
      <View style={styles.cityRow}>
        {cities.map((city) => {
          const selected = form.preferredCityId === city.id
          return (
            <Pressable
              key={city.id}
              style={[
                styles.cityChip,
                { borderColor: colors.border, backgroundColor: colors.card },
                selected && { borderColor: colors.primary, backgroundColor: `${colors.primary}1A` },
              ]}
              onPress={() => setForm({ ...form, preferredCityId: city.id })}
            >
              <Text
                style={[
                  styles.cityChipText,
                  { color: colors.dark },
                  selected && { color: colors.primary, fontWeight: '600' },
                ]}
              >
                {city.name}, {city.state}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Local or visiting</Text>
      <VisitorTypePicker
        value={form.visitorType}
        onChange={(visitorType) => setForm({ ...form, visitorType })}
      />
      {form.visitorType ? (
        <Pressable onPress={() => setForm({ ...form, visitorType: null })}>
          <Text style={[styles.clearLink, { color: colors.primary }]}>Clear selection</Text>
        </Pressable>
      ) : null}

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Date of birth (optional)</Text>
      <TextInput
        value={form.dateOfBirth}
        onChangeText={(dateOfBirth) => setForm({ ...form, dateOfBirth })}
        style={[styles.input, { color: colors.dark, backgroundColor: colors.card, borderColor: colors.border }]}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={colors.mutedForeground}
        keyboardType="numbers-and-punctuation"
      />

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Gender (optional)</Text>
      <View style={styles.genderRow}>
        <Pressable
          style={[
            styles.genderChip,
            { borderColor: colors.border, backgroundColor: colors.card },
            form.gender == null && { borderColor: colors.primary, backgroundColor: `${colors.primary}1A` },
          ]}
          onPress={() => setForm({ ...form, gender: null })}
        >
          <Text style={[styles.genderChipText, { color: colors.dark }]}>Not set</Text>
        </Pressable>
        {PROFILE_GENDER_OPTIONS.map((option) => {
          const selected = form.gender === option.value
          return (
            <Pressable
              key={option.value}
              style={[
                styles.genderChip,
                { borderColor: colors.border, backgroundColor: colors.card },
                selected && { borderColor: colors.primary, backgroundColor: `${colors.primary}1A` },
              ]}
              onPress={() => setForm({ ...form, gender: option.value })}
            >
              <Text
                style={[
                  styles.genderChipText,
                  { color: colors.dark },
                  selected && { color: colors.primary, fontWeight: '600' },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <Text style={[styles.label, { color: colors.mutedForeground }]}>Neighborhood or ZIP (optional)</Text>
      <TextInput
        value={form.neighborhoodOrZip}
        onChangeText={(neighborhoodOrZip) => setForm({ ...form, neighborhoodOrZip })}
        style={[styles.input, { color: colors.dark, backgroundColor: colors.card, borderColor: colors.border }]}
        placeholder="e.g. Downtown or 97701"
        placeholderTextColor={colors.mutedForeground}
      />

      <Text style={[styles.sectionTitle, styles.sectionSpacing, { color: colors.dark }]}>Notifications</Text>

      <View style={styles.toggleRow}>
        <Text style={[styles.toggleLabel, { color: colors.dark }]}>Favorite venue updates</Text>
        <Switch
          value={form.notifications.favoriteUpdates}
          onValueChange={(favoriteUpdates) =>
            setForm({ ...form, notifications: { ...form.notifications, favoriteUpdates } })
          }
          trackColor={{ true: colors.primary }}
        />
      </View>
      <View style={styles.toggleRow}>
        <Text style={[styles.toggleLabel, { color: colors.dark }]}>Starting soon alerts</Text>
        <Switch
          value={form.notifications.startingSoon}
          onValueChange={(startingSoon) =>
            setForm({ ...form, notifications: { ...form.notifications, startingSoon } })
          }
          trackColor={{ true: colors.primary }}
        />
      </View>
      <View style={styles.toggleRow}>
        <Text style={[styles.toggleLabel, { color: colors.dark }]}>New venues in my city</Text>
        <Switch
          value={form.notifications.newVenuesInCity}
          onValueChange={(newVenuesInCity) =>
            setForm({ ...form, notifications: { ...form.notifications, newVenuesInCity } })
          }
          trackColor={{ true: colors.primary }}
        />
      </View>

      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
      {feedback ? <Text style={[styles.feedback, { color: colors.openGreen }]}>{feedback}</Text> : null}

      <Pressable
        style={[styles.saveButton, { backgroundColor: colors.primary }, saving && styles.buttonDisabled]}
        onPress={() => void handleSave()}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>Save profile</Text>
        )}
      </Pressable>

      <Pressable style={[styles.signOutButton, { borderColor: colors.border }]} onPress={onSignOut}>
        <Text style={[styles.signOutText, { color: colors.dark }]}>Sign out</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  centered: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  sectionSpacing: {
    marginTop: spacing.lg,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  input: {
    fontFamily: fonts.body,
    fontSize: 15,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 44,
  },
  cityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  cityChip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  cityChipText: {
    fontFamily: fonts.body,
    fontSize: 13,
  },
  clearLink: {
    fontFamily: fonts.body,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  genderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  genderChip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  genderChipText: {
    fontFamily: fonts.body,
    fontSize: 13,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  toggleLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    flex: 1,
    paddingRight: spacing.md,
  },
  saveButton: {
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  saveButtonText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  signOutButton: {
    marginTop: spacing.md,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  signOutText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.8,
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: spacing.sm,
  },
  feedback: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: spacing.sm,
  },
})
