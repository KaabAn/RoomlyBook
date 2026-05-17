import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, StyleSheet, ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import * as WebBrowser from 'expo-web-browser'
import { useAuth } from '@/hooks/useAuth'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

WebBrowser.maybeCompleteAuthSession()

export default function RegisterScreen() {
  const { t }    = useTranslation()
  const router   = useRouter()
  const { signUp, signInWithGoogle, signInWithApple } = useAuth()

  const [fullName,     setFullName]     = useState('')
  const [email,        setEmail]        = useState('')
  const [password,     setPassword]     = useState('')
  const [confirm,      setConfirm]      = useState('')
  const [loading,      setLoading]      = useState(false)
  const [oauthLoading, setOauthLoading] = useState<'google' | 'apple' | null>(null)
  const [error,        setError]        = useState<string | null>(null)
  const [success,      setSuccess]      = useState(false)
  const [showPass,     setShowPass]     = useState(false)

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

  const handleRegister = async () => {
    setError(null)
    if (password.length < 6) { setError(t('auth.weakPassword')); return }
    if (password !== confirm)  { setError(t('auth.passwordMismatch')); return }
    setLoading(true)
    try {
      await signUp(email.trim().toLowerCase(), password, fullName.trim())
      setSuccess(true)
    } catch (e: any) {
      setError(e.message ?? t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <View style={styles.successScreen}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle" size={48} color={COLORS.primary} />
        </View>
        <Text style={styles.successTitle}>{t('appName')}</Text>
        <Text style={styles.successMsg}>{t('auth.registerSuccess')}</Text>
        <TouchableOpacity style={styles.btn} onPress={() => router.replace('/auth/login')}>
          <Text style={styles.btnText}>{t('auth.loginLink')}</Text>
        </TouchableOpacity>
      </View>
    )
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
            <Ionicons name="person-add" size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>{t('auth.registerTitle')}</Text>
          <Text style={styles.sub}>{t('auth.registerSub')}</Text>
        </View>

        <View style={styles.form}>
          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={COLORS.refused.text} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {[
            { label: t('auth.fullName'),  value: fullName,  set: setFullName,  ph: t('auth.fullNamePh'),  kb: 'default',       cap: 'words' as const },
            { label: t('auth.email'),     value: email,     set: setEmail,     ph: t('auth.emailPh'),     kb: 'email-address', cap: 'none' as const  },
          ].map((f) => (
            <View key={f.label} style={styles.field}>
              <Text style={styles.label}>{f.label}</Text>
              <TextInput
                value={f.value}
                onChangeText={f.set}
                placeholder={f.ph}
                keyboardType={f.kb as any}
                autoCapitalize={f.cap}
                autoCorrect={false}
                style={styles.input}
                placeholderTextColor={COLORS.textHint}
              />
            </View>
          ))}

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

          <View style={styles.field}>
            <Text style={styles.label}>{t('auth.confirmPassword')}</Text>
            <TextInput
              value={confirm}
              onChangeText={setConfirm}
              placeholder={t('auth.passwordPh')}
              secureTextEntry={!showPass}
              style={styles.input}
              placeholderTextColor={COLORS.textHint}
            />
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={loading || !email.trim() || !password || !fullName.trim()}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>{t('auth.registerBtn')}</Text>
            }
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>{t('auth.alreadyAccount')}</Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={styles.switchLink}>{t('auth.loginLink')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.separator}>
            <View style={styles.sepLine} />
            <Text style={styles.sepText}>{t('auth.orContinueWith')}</Text>
            <View style={styles.sepLine} />
          </View>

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
  container:    { flexGrow: 1, justifyContent: 'center', padding: SPACING.lg, backgroundColor: COLORS.background },
  successScreen:{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, backgroundColor: COLORS.background },
  successIcon:  { marginBottom: SPACING.lg },
  successTitle: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: SPACING.sm },
  successMsg:   { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, textAlign: 'center', marginBottom: SPACING.xl },

  hero:    { alignItems: 'center', marginBottom: SPACING.xl },
  logoBox: { width: 72, height: 72, borderRadius: RADIUS.xl, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
  title:   { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: 6 },
  sub:     { fontSize: FONTS.sizes.sm, color: COLORS.textMuted },

  form:      { gap: SPACING.sm },
  errorBox:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.refused.bg, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 0.5, borderColor: COLORS.refused.border },
  errorText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.refused.text },

  field:    { gap: 6 },
  label:    { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  input:    { backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.borderStrong, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONTS.sizes.sm, color: COLORS.text },
  passRow:  { flexDirection: 'row', alignItems: 'center' },
  passInput:{ flex: 1, borderTopRightRadius: 0, borderBottomRightRadius: 0 },
  eyeBtn:   { padding: SPACING.md, backgroundColor: COLORS.surface, borderWidth: 0.5, borderLeftWidth: 0, borderColor: COLORS.borderStrong, borderTopRightRadius: RADIUS.md, borderBottomRightRadius: RADIUS.md },

  btn:         { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', marginTop: SPACING.sm },
  btnDisabled: { opacity: 0.6 },
  btnText:     { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },

  switchRow:  { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: SPACING.sm },
  switchLabel:{ fontSize: FONTS.sizes.sm, color: COLORS.textMuted },
  switchLink: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: FONTS.weights.semibold },

  separator:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.md },
  sepLine:    { flex: 1, height: 0.5, backgroundColor: COLORS.border },
  sepText:    { fontSize: FONTS.sizes.xs, color: COLORS.textHint },

  oauthBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, borderWidth: 0.5, borderColor: COLORS.borderStrong, borderRadius: RADIUS.lg, padding: SPACING.md, backgroundColor: COLORS.surface, marginTop: SPACING.sm },
  oauthApple: { backgroundColor: '#000', borderColor: '#000' },
  oauthText:  { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium, color: COLORS.text },
})
