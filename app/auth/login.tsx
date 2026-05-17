import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, StyleSheet, ActivityIndicator, Image,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import * as WebBrowser from 'expo-web-browser'
import { useAuth } from '@/hooks/useAuth'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

WebBrowser.maybeCompleteAuthSession()

export default function LoginScreen() {
  const { t }    = useTranslation()
  const router   = useRouter()
  const { signIn, signInWithGoogle, signInWithApple } = useAuth()

  const [email,        setEmail]        = useState('')
  const [password,     setPassword]     = useState('')
  const [loading,      setLoading]      = useState(false)
  const [oauthLoading, setOauthLoading] = useState<'google' | 'apple' | null>(null)
  const [error,        setError]        = useState<string | null>(null)
  const [showPass,     setShowPass]     = useState(false)

  const handleLogin = async () => {
    setError(null)
    if (!email.trim() || !password) return
    setLoading(true)
    try {
      await signIn(email.trim().toLowerCase(), password)
      router.replace('/')
    } catch (e: any) {
      setError(t('auth.loginError'))
    } finally {
      setLoading(false)
    }
  }

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setError(null)
    setOauthLoading(provider)
    try {
      if (provider === 'google') await signInWithGoogle()
      else                       await signInWithApple()
      router.replace('/')
    } catch (e: any) {
      if (e?.code !== 'ERR_REQUEST_CANCELED') {
        setError(e?.message ?? t('common.error'))
      }
    } finally {
      setOauthLoading(null)
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View style={styles.logoBox}>
            <Ionicons name="business" size={36} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>{t('auth.loginTitle')}</Text>
          <Text style={styles.sub}>{t('auth.loginSub')}</Text>
        </View>

        <View style={styles.form}>
          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={COLORS.refused.text} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>{t('auth.email')}</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={t('auth.emailPh')}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
              placeholderTextColor={COLORS.textHint}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>{t('auth.password')}</Text>
            <View style={styles.passRow}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder={t('auth.passwordPh')}
                secureTextEntry={!showPass}
                style={[styles.input, styles.passInput]}
                placeholderTextColor={COLORS.textHint}
              />
              <TouchableOpacity onPress={() => setShowPass((v) => !v)} style={styles.eyeBtn}>
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textHint} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading || !email.trim() || !password}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>{t('auth.loginBtn')}</Text>
            }
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>{t('auth.noAccount')}</Text>
            <TouchableOpacity onPress={() => router.push('/auth/register')}>
              <Text style={styles.switchLink}>{t('auth.createAccount')}</Text>
            </TouchableOpacity>
          </View>

          {/* Séparateur */}
          <View style={styles.separator}>
            <View style={styles.sepLine} />
            <Text style={styles.sepText}>{t('auth.orContinueWith')}</Text>
            <View style={styles.sepLine} />
          </View>

          {/* Google */}
          <TouchableOpacity
            style={styles.oauthBtn}
            onPress={() => handleOAuth('google')}
            disabled={!!oauthLoading}
          >
            {oauthLoading === 'google'
              ? <ActivityIndicator size="small" color={COLORS.text} />
              : <Ionicons name="logo-google" size={20} color="#EA4335" />
            }
            <Text style={styles.oauthText}>{t('auth.continueGoogle')}</Text>
          </TouchableOpacity>

          {/* Apple — iOS uniquement */}
          {Platform.OS === 'ios' && (
            <TouchableOpacity
              style={[styles.oauthBtn, styles.oauthApple]}
              onPress={() => handleOAuth('apple')}
              disabled={!!oauthLoading}
            >
              {oauthLoading === 'apple'
                ? <ActivityIndicator size="small" color="#fff" />
                : <Ionicons name="logo-apple" size={22} color="#fff" />
              }
              <Text style={[styles.oauthText, { color: '#fff' }]}>{t('auth.continueApple')}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: SPACING.lg, backgroundColor: COLORS.background },

  hero:    { alignItems: 'center', marginBottom: SPACING.xxl },
  logoBox: { width: 72, height: 72, borderRadius: RADIUS.xl, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
  title:   { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: 6 },
  sub:     { fontSize: FONTS.sizes.sm, color: COLORS.textMuted },

  form:      { gap: SPACING.sm },
  errorBox:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.refused.bg, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 0.5, borderColor: COLORS.refused.border },
  errorText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.refused.text },

  field: { gap: 6 },
  label: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  input: {
    backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONTS.sizes.sm, color: COLORS.text,
  },
  passRow:  { flexDirection: 'row', alignItems: 'center' },
  passInput:{ flex: 1, borderTopRightRadius: 0, borderBottomRightRadius: 0 },
  eyeBtn:   { padding: SPACING.md, backgroundColor: COLORS.surface, borderWidth: 0.5, borderLeftWidth: 0, borderColor: COLORS.borderStrong, borderTopRightRadius: RADIUS.md, borderBottomRightRadius: RADIUS.md },

  btn:         { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', marginTop: SPACING.sm },
  btnDisabled: { opacity: 0.6 },
  btnText:     { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },

  switchRow:  { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: SPACING.sm },
  switchLabel:{ fontSize: FONTS.sizes.sm, color: COLORS.textMuted },
  switchLink: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: FONTS.weights.semibold },

  separator: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.md },
  sepLine:   { flex: 1, height: 0.5, backgroundColor: COLORS.border },
  sepText:   { fontSize: FONTS.sizes.xs, color: COLORS.textHint },

  oauthBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, borderWidth: 0.5, borderColor: COLORS.borderStrong, borderRadius: RADIUS.lg, padding: SPACING.md, backgroundColor: COLORS.surface, marginTop: SPACING.sm },
  oauthApple: { backgroundColor: '#000', borderColor: '#000' },
  oauthText:  { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium, color: COLORS.text },
})
