import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/hooks/useAuth'
import { useCurrentInstitution } from '@/hooks/useInstitutions'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function UserProfileScreen() {
  const { t }                          = useTranslation()
  const router                         = useRouter()
  const { signOut, profile, deleteAccount } = useAuth()
  const institution                    = useCurrentInstitution()

  const handleLogout = async () => {
    await signOut()
    router.replace('/')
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

  return (
    <View style={styles.screen}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={36} color={COLORS.primary} />
      </View>
      <Text style={styles.name}>{profile?.full_name ?? t('profile.noName')}</Text>

      {institution && (
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>{t('profile.orgSelected')}</Text>
          <Text style={styles.infoValue}>{institution.name}</Text>
        </View>
      )}

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.row}
          onPress={() => router.push('/user/join')}
        >
          <View style={[styles.rowIcon, { backgroundColor: '#E6F1FB' }]}>
            <Ionicons name="key-outline" size={20} color="#378ADD" />
          </View>
          <Text style={styles.rowLabel}>{t('landing.joinOrg')}</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textHint} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.row}
          onPress={() => router.push('/onboarding/new-org')}
        >
          <View style={[styles.rowIcon, { backgroundColor: COLORS.surfaceAlt }]}>
            <Ionicons name="add-circle-outline" size={20} color={COLORS.textMuted} />
          </View>
          <Text style={styles.rowLabel}>{t('profile.createOrg')}</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textHint} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.row} onPress={handleLogout}>
          <View style={[styles.rowIcon, { backgroundColor: COLORS.refused.bg }]}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.refused.text} />
          </View>
          <Text style={[styles.rowLabel, { color: COLORS.refused.text }]}>{t('profile.logout')}</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textHint} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.row, styles.rowLast]} onPress={handleDeleteAccount}>
          <View style={[styles.rowIcon, { backgroundColor: '#FEE2E2' }]}>
            <Ionicons name="trash-outline" size={20} color="#DC2626" />
          </View>
          <Text style={[styles.rowLabel, { color: '#DC2626' }]}>{t('profile.deleteAccount')}</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textHint} />
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>{t('profile.version')}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background, padding: SPACING.lg, alignItems: 'center' },
  avatar:  { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginTop: SPACING.xl, marginBottom: SPACING.md },
  name:    { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: SPACING.xl },

  infoCard:  { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, width: '100%', marginBottom: SPACING.md },
  infoLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: 2 },
  infoValue: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.text },

  section: { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: COLORS.border, width: '100%', overflow: 'hidden' },
  row: {
    flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md,
    borderBottomWidth: 0.5, borderBottomColor: COLORS.border,
  },
  rowLast:  { borderBottomWidth: 0 },
  rowIcon:  { width: 36, height: 36, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.text },
  version:  { fontSize: FONTS.sizes.xs, color: COLORS.textHint, marginTop: SPACING.xl },
})
