import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function PendingApprovalScreen() {
  const { t }    = useTranslation()
  const router   = useRouter()

  return (
    <View style={styles.screen}>
      <View style={styles.iconBox}>
        <Ionicons name="time" size={48} color={COLORS.primary} />
      </View>
      <Text style={styles.title}>{t('onboarding.pendingTitle')}</Text>
      <Text style={styles.sub}>{t('onboarding.pendingSub')}</Text>
      <TouchableOpacity style={styles.btn} onPress={() => router.replace('/')}>
        <Text style={styles.btnText}>{t('onboarding.backHome')}</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl },
  iconBox: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xl },
  title:   { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text, textAlign: 'center', marginBottom: SPACING.md },
  sub:     { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.xxl },
  btn:     { backgroundColor: COLORS.primaryLight, borderWidth: 0.5, borderColor: COLORS.primary, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  btnText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark },
})
