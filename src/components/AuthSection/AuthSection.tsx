import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import type { AuthFormMode } from '@/hooks/useAuthActions'
import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface AuthSectionProps {
  authMode: AuthFormMode
  email: string
  password: string
  busy: boolean
  submitting: boolean
  appleSigningIn: boolean
  onChangeAuthMode: (mode: AuthFormMode) => void
  onChangeEmail: (email: string) => void
  onChangePassword: (password: string) => void
  onSubmitEmail: () => void
  onSignInWithApple: () => void
}

export function AuthSection({
  authMode,
  email,
  password,
  busy,
  submitting,
  appleSigningIn,
  onChangeAuthMode,
  onChangeEmail,
  onChangePassword,
  onSubmitEmail,
  onSignInWithApple,
}: AuthSectionProps) {
  return (
    <View style={styles.container}>
      <View style={styles.modeRow}>
        <Pressable
          style={[styles.modeButton, authMode === 'sign-in' && styles.modeButtonActive]}
          onPress={() => onChangeAuthMode('sign-in')}
        >
          <Text style={[styles.modeText, authMode === 'sign-in' && styles.modeTextActive]}>
            Sign in
          </Text>
        </Pressable>
        <Pressable
          style={[styles.modeButton, authMode === 'sign-up' && styles.modeButtonActive]}
          onPress={() => onChangeAuthMode('sign-up')}
        >
          <Text style={[styles.modeText, authMode === 'sign-up' && styles.modeTextActive]}>
            Sign up
          </Text>
        </Pressable>
      </View>

      <TextInput
        value={email}
        onChangeText={onChangeEmail}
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
        onChangeText={onChangePassword}
        placeholder="Password"
        placeholderTextColor={colors.mutedForeground}
        style={styles.input}
        secureTextEntry
        textContentType={authMode === 'sign-up' ? 'newPassword' : 'password'}
        editable={!busy}
      />

      <Pressable
        style={[styles.primaryButton, busy && styles.buttonDisabled]}
        onPress={onSubmitEmail}
        disabled={busy}
        accessibilityRole="button"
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
            style={[styles.appleButton, busy && styles.buttonDisabled]}
            onPress={onSignInWithApple}
            disabled={busy}
            accessibilityRole="button"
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
  )
}

const styles = StyleSheet.create({
  container: {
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
  appleButton: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: colors.dark,
  },
  appleText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonDisabled: {
    opacity: 0.8,
  },
  simulatorNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 17,
    marginTop: spacing.sm,
  },
})
