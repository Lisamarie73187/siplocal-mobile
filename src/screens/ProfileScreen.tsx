import { useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { ProfileForm } from '@/components/ProfileForm'
import { useAuth } from '@/hooks/useAuth'
import { useAuthActions, type AuthFormMode } from '@/hooks/useAuthActions'
import { runAppleSignIn } from '@/lib/appleAuth'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { logger } from '@/utils/logger'

export function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const { user, loading, signOut, refreshSession } = useAuth()
  const { submitAuth, submitting } = useAuthActions()
  const [authMode, setAuthMode] = useState<AuthFormMode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [appleSigningIn, setAppleSigningIn] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [statusTone, setStatusTone] = useState<'error' | 'info'>('error')

  const busy = submitting || appleSigningIn

  const setStatus = (message: string | null, tone: 'error' | 'info' = 'error'): void => {
    setStatusMessage(message)
    setStatusTone(tone)
  }

  const submitEmailAuth = async (): Promise<void> => {
    if (!email.trim() || !password) {
      setStatus('Enter your email and password.')
      return
    }

    setStatus(null)

    const result = await submitAuth(authMode, { email, password })

    if (!result.ok) {
      setStatus(result.message ?? 'Sign in failed.')
      return
    }

    if (result.session) {
      await refreshSession(result.session)
      setPassword('')
      return
    }

    setStatus(
      result.message ?? 'Check your email to confirm your account, then sign in.',
      'info',
    )
  }

  const signInWithApple = async (): Promise<void> => {
    if (Platform.OS !== 'ios') {
      return
    }

    setAppleSigningIn(true)
    setStatus(null)

    try {
      const result = await runAppleSignIn()

      if (result.status === 'cancelled') {
        setStatus('Sign in was cancelled.')
        return
      }

      if (result.status === 'error') {
        setStatus(result.error)
        return
      }

      await refreshSession(result.session)

      if (!result.session.user) {
        setStatus('Signed in, but Supabase did not return a user profile. Try again.')
      }
    } catch (caught) {
      logger.error('Apple sign-in failed', caught)
      setStatus(caught instanceof Error ? caught.message : 'Apple sign-in failed')
    } finally {
      setAppleSigningIn(false)
    }
  }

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
        <Text style={styles.logo}>SipLocal</Text>
        <Text style={styles.tagline}>Find your happy hour in Bend, OR</Text>

        {user ? (
          <ProfileForm onSignOut={() => void signOut()} />
        ) : (
          <View style={styles.authSection}>
            <View style={styles.modeRow}>
              <Pressable
                style={[styles.modeButton, authMode === 'sign-in' && styles.modeButtonActive]}
                onPress={() => {
                  setAuthMode('sign-in')
                  setStatus(null)
                }}
              >
                <Text style={[styles.modeText, authMode === 'sign-in' && styles.modeTextActive]}>
                  Sign in
                </Text>
              </Pressable>
              <Pressable
                style={[styles.modeButton, authMode === 'sign-up' && styles.modeButtonActive]}
                onPress={() => {
                  setAuthMode('sign-up')
                  setStatus(null)
                }}
              >
                <Text style={[styles.modeText, authMode === 'sign-up' && styles.modeTextActive]}>
                  Sign up
                </Text>
              </Pressable>
            </View>

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor={colors.mutedForeground}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              editable={!busy}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={colors.mutedForeground}
              style={styles.input}
              secureTextEntry
              textContentType={authMode === 'sign-up' ? 'newPassword' : 'password'}
              editable={!busy}
            />

            <Pressable
              style={[styles.primaryButton, busy && styles.buttonDisabled]}
              onPress={() => void submitEmailAuth()}
              disabled={busy}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {authMode === 'sign-in' ? 'Sign in with email' : 'Create account'}
                </Text>
              )}
            </Pressable>

            {Platform.OS === 'ios' ? (
              <>
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                <Pressable
                  style={[styles.authButton, styles.appleButton, busy && styles.buttonDisabled]}
                  onPress={() => void signInWithApple()}
                  disabled={busy}
                >
                  {appleSigningIn ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.appleText}>Sign in with Apple</Text>
                  )}
                </Pressable>

                <Text style={styles.simulatorNote}>
                  Apple Sign In on the simulator can be unreliable. Sign into an Apple ID in
                  Settings → Apple Account, or use email above.
                </Text>
              </>
            ) : null}
          </View>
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
  logo: {
    fontFamily: fonts.heading,
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
  },
  tagline: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.mutedForeground,
    marginTop: spacing.sm,
    marginBottom: spacing.xxl,
  },
  authSection: {
    gap: spacing.md,
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  modeButton: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  modeButtonActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF1EE',
  },
  modeText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.mutedForeground,
  },
  modeTextActive: {
    color: colors.primary,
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
  primaryButton: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: colors.primary,
    marginTop: spacing.xs,
  },
  primaryButtonText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  signedIn: {
    gap: spacing.sm,
  },
  welcome: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  email: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
  },
  signOutButton: {
    marginTop: spacing.lg,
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
  authButton: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.8,
  },
  appleButton: {
    backgroundColor: colors.dark,
  },
  appleText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  simulatorNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 17,
    marginTop: spacing.sm,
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
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.danger,
    lineHeight: 20,
  },
  statusTextInfo: {
    color: '#1D4ED8',
  },
})
