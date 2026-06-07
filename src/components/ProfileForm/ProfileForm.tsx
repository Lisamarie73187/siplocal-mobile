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
import {
  getUserProfile,
  updateUserProfile,
  type ProfileGender,
  type ProfileVisitorType,
  type UserProfileData,
} from '@/lib/profileApi'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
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
        {error ? <Text style={styles.error}>{error}</Text> : <ActivityIndicator color={colors.primary} />}
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>About you</Text>

      <Text style={styles.label}>Display name</Text>
      <TextInput
        value={form.displayName}
        onChangeText={(displayName) => setForm({ ...form, displayName })}
        style={styles.input}
        placeholder="Your name"
        placeholderTextColor={colors.mutedForeground}
      />

      <Text style={styles.label}>Preferred city</Text>
      <View style={styles.cityRow}>
        {cities.map((city) => {
          const selected = form.preferredCityId === city.id
          return (
            <Pressable
              key={city.id}
              style={[styles.cityChip, selected && styles.cityChipSelected]}
              onPress={() => setForm({ ...form, preferredCityId: city.id })}
            >
              <Text style={[styles.cityChipText, selected && styles.cityChipTextSelected]}>
                {city.name}, {city.state}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <Text style={styles.label}>Local or visiting</Text>
      <VisitorTypePicker
        value={form.visitorType}
        onChange={(visitorType) => setForm({ ...form, visitorType })}
      />
      {form.visitorType ? (
        <Pressable onPress={() => setForm({ ...form, visitorType: null })}>
          <Text style={styles.clearLink}>Clear selection</Text>
        </Pressable>
      ) : null}

      <Text style={styles.label}>Date of birth (optional)</Text>
      <TextInput
        value={form.dateOfBirth}
        onChangeText={(dateOfBirth) => setForm({ ...form, dateOfBirth })}
        style={styles.input}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={colors.mutedForeground}
        keyboardType="numbers-and-punctuation"
      />

      <Text style={styles.label}>Gender (optional)</Text>
      <View style={styles.genderRow}>
        <Pressable
          style={[styles.genderChip, form.gender == null && styles.genderChipSelected]}
          onPress={() => setForm({ ...form, gender: null })}
        >
          <Text style={styles.genderChipText}>Not set</Text>
        </Pressable>
        {PROFILE_GENDER_OPTIONS.map((option) => {
          const selected = form.gender === option.value
          return (
            <Pressable
              key={option.value}
              style={[styles.genderChip, selected && styles.genderChipSelected]}
              onPress={() => setForm({ ...form, gender: option.value })}
            >
              <Text style={[styles.genderChipText, selected && styles.genderChipTextSelected]}>
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <Text style={styles.label}>Neighborhood or ZIP (optional)</Text>
      <TextInput
        value={form.neighborhoodOrZip}
        onChangeText={(neighborhoodOrZip) => setForm({ ...form, neighborhoodOrZip })}
        style={styles.input}
        placeholder="e.g. Downtown or 97701"
        placeholderTextColor={colors.mutedForeground}
      />

      <Text style={[styles.sectionTitle, styles.sectionSpacing]}>Notifications</Text>

      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>Favorite venue updates</Text>
        <Switch
          value={form.notifications.favoriteUpdates}
          onValueChange={(favoriteUpdates) =>
            setForm({ ...form, notifications: { ...form.notifications, favoriteUpdates } })
          }
          trackColor={{ true: colors.primary }}
        />
      </View>
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>Starting soon alerts</Text>
        <Switch
          value={form.notifications.startingSoon}
          onValueChange={(startingSoon) =>
            setForm({ ...form, notifications: { ...form.notifications, startingSoon } })
          }
          trackColor={{ true: colors.primary }}
        />
      </View>
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>New venues in my city</Text>
        <Switch
          value={form.notifications.newVenuesInCity}
          onValueChange={(newVenuesInCity) =>
            setForm({ ...form, notifications: { ...form.notifications, newVenuesInCity } })
          }
          trackColor={{ true: colors.primary }}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

      <Pressable
        style={[styles.saveButton, saving && styles.buttonDisabled]}
        onPress={() => void handleSave()}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>Save profile</Text>
        )}
      </Pressable>

      <Pressable style={styles.signOutButton} onPress={onSignOut}>
        <Text style={styles.signOutText}>Sign out</Text>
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
    color: colors.dark,
    marginTop: spacing.sm,
  },
  sectionSpacing: {
    marginTop: spacing.lg,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.mutedForeground,
    marginTop: spacing.sm,
  },
  input: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.dark,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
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
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
  },
  cityChipSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FFF1EE',
  },
  cityChipText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.dark,
  },
  cityChipTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  clearLink: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  genderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  genderChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
  },
  genderChipSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FFF1EE',
  },
  genderChipText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.dark,
  },
  genderChipTextSelected: {
    color: colors.primary,
    fontWeight: '600',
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
    color: colors.dark,
    flex: 1,
    paddingRight: spacing.md,
  },
  saveButton: {
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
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
    borderColor: colors.border,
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
    color: colors.dark,
  },
  buttonDisabled: {
    opacity: 0.8,
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.danger,
    marginTop: spacing.sm,
  },
  feedback: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.openGreen,
    marginTop: spacing.sm,
  },
})
