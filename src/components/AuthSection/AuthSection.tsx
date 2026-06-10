import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import type { AuthFormMode } from '@/hooks/useAuthActions'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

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
  const { colors } = useTheme()

  return (
    <View style={styles.container}>
      <View style={styles.modeRow}>
        <Pressable
          style={[
            styles.modeButton,
            { borderColor: colors.border, backgroundColor: colors.card },
            authMode === 'sign-in' && { borderColor: colors.primary, backgroundColor: `${colors.primary}1A` },
          ]}
          onPress={() => onChangeAuthMode('sign-in')}
        >
          <Text
            style={[
              styles.modeText,
              { color: colors.mutedForeground },
              authMode === 'sign-in' && { color: colors.primary },
            ]}
          >
            Sign in
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.modeButton,
            { borderColor: colors.border, backgroundColor: colors.card },
            authMode === 'sign-up' && { borderColor: colors.primary, backgroundColor: `${colors.primary}1A` },
          ]}
          onPress={() => onChangeAuthMode('sign-up')}
        >
          <Text
            style={[
              styles.modeText,
              { color: colors.mutedForeground },
              authMode === 'sign-up' && { color: colors.primary },
            ]}
          >
            Sign up
          </Text>
        </Pressable>
      </View>

      <TextInput
        value={email}
        onChangeText={onChangeEmail}
        placeholder="Email"
        placeholderTextColor={colors.mutedForeground}
        style={[styles.input, { color: colors.dark, backgroundColor: colors.card, borderColor: colors.border }]}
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
        style={[styles.input, { color: colors.dark, backgroundColor: colors.card, borderColor: colors.border }]}
        secureTextEntry
        textContentType={authMode === 'sign-up' ? 'newPassword' : 'password'}
        editable={!busy}
      />

      <Pressable
        style={[styles.primaryButton, { backgroundColor: colors.primary }, busy && styles.buttonDisabled]}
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
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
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

          <Text style={[styles.simulatorNote, { color: colors.mutedForeground }]}>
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
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  modeText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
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
  primaryButton: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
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
  },
  dividerText: {
    fontFamily: fonts.body,
    fontSize: 13,
  },
  appleButton: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: '#000000',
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
    lineHeight: 17,
    marginTop: spacing.sm,
  },
})
