import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { AuthSection } from '@/components/AuthSection'
import { ProfileForm } from '@/components/ProfileForm'
import { ProfileScreenHeader } from '@/components/ProfileScreenHeader'
import { useAuth } from '@/hooks/useAuth'
import { useAuthForm } from '@/hooks/useAuthForm'
import { colors, radius, spacing } from '@/theme/tokens'

export function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const { user, loading, signOut } = useAuth()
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
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top }]}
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

        {statusMessage ? (
          <View style={[styles.statusCard, statusTone === 'info' && styles.statusCardInfo]}>
            <Text style={[styles.statusText, statusTone === 'info' && styles.statusTextInfo]}>
              {statusMessage}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCard: {
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    padding: spacing.md,
  },
  statusCardInfo: {
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
  },
  statusText: {
    fontFamily: 'System',
    fontSize: 14,
    color: colors.danger,
    lineHeight: 20,
  },
  statusTextInfo: {
    color: '#1D4ED8',
  },
})
