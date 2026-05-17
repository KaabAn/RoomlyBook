import { ActivityIndicator, View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { Redirect, useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useAppStore } from '@/store'
import { useAuth } from '@/hooks/useAuth'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function IndexScreen() {
  const { t }                          = useTranslation()
  const router                         = useRouter()
  const authLoading                    = useAppStore((s) => s.authLoading)
  const session                        = useAppStore((s) => s.session)
  const profile                        = useAppStore((s) => s.profile)
  const memberRole                     = useAppStore((s) => s.memberRole)
  const { signOut, deleteAccount }     = useAuth()

  if (authLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    )
  }

  if (!session) return <Redirect href="/auth/login" />

  if (profile?.is_superadmin) return <Redirect href="/superadmin" />

  if (memberRole === 'admin')  return <Redirect href="/admin/tabs" />
  if (memberRole === 'member') return <Redirect href="/user/tabs" />

  const handleLogout = async () => {
    await signOut()
    router.replace('/auth/login')
  }

  const handleDeleteAccount = () => {
    Alert.alert(
      t('profile.deleteAccountTitle'),
      t('profile.deleteAccountMsg'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('profile.deleteAccount'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount()
              router.replace('/auth/login')
            } catch (e: any) {
              Alert.alert(t('common.error'), e?.message ?? String(e))
            }
          },
        },
      ]
    )
  }

  // Authenticated but no membership yet
  return (
    <View style={styles.screen}>
      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="business" size={40} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>{t('landing.title')}</Text>
        <Text style={styles.sub}>{t('landing.noMembership')}</Text>
      </View>

      {/* Actions principales */}
      <View style={styles.cards}>
        <TouchableOpacity style={styles.card} onPress={() => router.push('/user/join')}>
          <View style={[styles.cardIcon, { backgroundColor: '#E6F1FB' }]}>
            <Ionicons name="key" size={26} color="#378ADD" />
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.cardTitle}>{t('landing.joinOrg')}</Text>
            <Text style={styles.cardSub}>{t('landing.joinSub')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textHint} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.card, styles.cardMuted]} onPress={() => router.push('/onboarding/new-org')}>
          <View style={[styles.cardIcon, { backgroundColor: COLORS.surfaceAlt }]}>
            <Ionicons name="add-circle-outline" size={26} color={COLORS.textMuted} />
          </View>
          <View style={styles.cardBody}>
            <Text style={[styles.cardTitle, { color: COLORS.textMuted }]}>{t('landing.newOrg')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textHint} />
        </TouchableOpacity>
      </View>

      {/* Compte — déconnexion + suppression */}
      <View style={styles.accountSection}>
        <TouchableOpacity style={styles.accountRow} onPress={handleLogout}>
          <View style={[styles.accountIcon, { backgroundColor: COLORS.refused.bg }]}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.refused.text} />
          </View>
          <Text style={[styles.accountLabel, { color: COLORS.refused.text }]}>{t('profile.logout')}</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textHint} />
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.accountRow} onPress={handleDeleteAccount}>
          <View style={[styles.accountIcon, { backgroundColor: '#FEE2E2' }]}>
            <Ionicons name="trash-outline" size={20} color="#DC2626" />
          </View>
          <Text style={[styles.accountLabel, { color: '#DC2626' }]}>{t('profile.deleteAccount')}</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textHint} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  screen: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.lg, justifyContent: 'center' },

  hero:     { alignItems: 'center', marginBottom: SPACING.xxl, gap: SPACING.sm },
  heroIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  title:    { fontSize: FONTS.sizes.h1, fontWeight: FONTS.weights.bold, color: COLORS.text, textAlign: 'center' },
  sub:      { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, textAlign: 'center' },

  cards:    { gap: SPACING.sm, marginBottom: SPACING.xl },
  card:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md },
  cardMuted:{ backgroundColor: 'transparent' },
  cardIcon: { width: 52, height: 52, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1 },
  cardTitle:{ fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  cardSub:  { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: 2 },

  accountSection: { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: COLORS.border, overflow: 'hidden' },
  accountRow:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.md },
  accountIcon:    { width: 36, height: 36, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  accountLabel:   { flex: 1, fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium },
  divider:        { height: 0.5, backgroundColor: COLORS.border, marginHorizontal: SPACING.md },
})
