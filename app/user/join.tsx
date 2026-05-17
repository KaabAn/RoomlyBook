import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useJoinByCode } from '@/hooks/useInstitutions'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function JoinScreen() {
  const { t }    = useTranslation()
  const router   = useRouter()
  const joinMut  = useJoinByCode()

  const [code,  setCode]  = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleJoin = async () => {
    setError(null)
    if (!code.trim()) { setError(t('join.codeRequired')); return }

    try {
      const result = await joinMut.mutateAsync(code.trim().toUpperCase())
      // loadUserData is called in onSuccess, which triggers re-routing via index.tsx
      router.replace('/')
    } catch (e: any) {
      if (e.message === 'invalid_code') {
        setError(t('join.invalidCode'))
      } else if (e.message === 'already_member') {
        setError(t('join.alreadyMember'))
      } else {
        setError(t('common.error'))
      }
    }
  }

  return (
    <View style={styles.screen}>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
        <Text style={styles.backText}>{t('common.back')}</Text>
      </TouchableOpacity>

      <View style={styles.hero}>
        <View style={styles.iconBox}>
          <Ionicons name="key" size={32} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>{t('join.title')}</Text>
        <Text style={styles.sub}>{t('join.sub')}</Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={16} color={COLORS.refused.text} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <TextInput
        value={code}
        onChangeText={(v) => setCode(v.toUpperCase())}
        placeholder={t('join.codePlaceholder')}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={8}
        style={styles.codeInput}
        placeholderTextColor={COLORS.textHint}
      />

      <TouchableOpacity
        style={[styles.btn, (!code.trim() || joinMut.isPending) && styles.btnDisabled]}
        onPress={handleJoin}
        disabled={!code.trim() || joinMut.isPending}
      >
        {joinMut.isPending
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnText}>{t('join.joinBtn')}</Text>
        }
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  screen:   { flex: 1, backgroundColor: COLORS.background, padding: SPACING.lg },
  backBtn:  { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: SPACING.xl },
  backText: { fontSize: FONTS.sizes.sm, color: COLORS.primary },

  hero:    { alignItems: 'center', marginBottom: SPACING.xl, gap: SPACING.sm },
  iconBox: { width: 72, height: 72, borderRadius: RADIUS.xl, backgroundColor: '#E6F1FB', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  title:   { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text },
  sub:     { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, textAlign: 'center' },

  errorBox:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.refused.bg, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 0.5, borderColor: COLORS.refused.border },
  errorText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.refused.text },

  codeInput: {
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.lg, padding: SPACING.lg,
    fontSize: 28, fontWeight: FONTS.weights.bold,
    color: COLORS.text, textAlign: 'center',
    letterSpacing: 6, marginBottom: SPACING.md,
  },

  btn:         { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center' },
  btnDisabled: { opacity: 0.5 },
  btnText:     { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },
})
