import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { AuthSection } from '@/components/AuthSection'
import { ProfileForm } from '@/components/ProfileForm'
import { ProfileScreenHeader } from '@/components/ProfileScreenHeader'
import { ThemeModeToggle } from '@/components/ThemeModeToggle/ThemeModeToggle'
import { useAuth } from '@/hooks/useAuth'
import { useAuthForm } from '@/hooks/useAuthForm'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

export function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const { user, loading, signOut } = useAuth()
  const theme = useTheme()
  const { colors, mode, setMode } = theme
  const {
    authMode,
    email,
    password,
    busy,
    submitting,
    appleSigningIn,
    statusMessage,
    statusTone,
    setAuthMode,
    setEmail,
    setPassword,
    submitEmailAuth,
    signInWithApple,
  } = useAuthForm()

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top, backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}
        keyboardShouldPersistTaps="handled"
      >
        <ProfileScreenHeader />

        {user ? (
          <ProfileForm onSignOut={signOut} />
        ) : (
          <AuthSection
            authMode={authMode}
            email={email}
            password={password}
            busy={busy}
            submitting={submitting}
            appleSigningIn={appleSigningIn}
            onChangeAuthMode={setAuthMode}
            onChangeEmail={setEmail}
            onChangePassword={setPassword}
            onSubmitEmail={() => void submitEmailAuth()}
            onSignInWithApple={() => void signInWithApple()}
          />
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.dark }]}>Display</Text>
          <ThemeModeToggle value={mode} onChange={setMode} theme={theme} />
        </View>

        {statusMessage && (
          <View
            style={[
              styles.statusCard,
              statusTone === 'info' && styles.statusCardInfo,
              statusTone !== 'info' && styles.statusCardError,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                statusTone === 'info' && styles.statusTextInfo,
                statusTone !== 'info' && { color: colors.danger },
              ]}
            >
              {statusMessage}
            </Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: 14,
    fontWeight: '600',
  },
  statusCard: {
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  statusCardError: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  statusCardInfo: {
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
  },
  statusText: {
    fontFamily: 'System',
    fontSize: 14,
    lineHeight: 20,
  },
  statusTextInfo: {
    color: '#1D4ED8',
  },
})
