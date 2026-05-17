import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { usePendingInstitutions, useApproveInstitution, useRejectInstitution } from '@/hooks/useInstitutions'
import { useAuth } from '@/hooks/useAuth'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

const ORG_TYPE_LABELS: Record<string, string> = {
  mosque: 'Mosquée', association: 'Association',
  school: 'École', center: 'Centre', other: 'Autre',
}

export default function SuperadminScreen() {
  const { t }       = useTranslation()
  const router      = useRouter()
  const { signOut } = useAuth()
  const pending     = usePendingInstitutions()
  const approveMut  = useApproveInstitution()
  const rejectMut   = useRejectInstitution()

  const handleApprove = (id: string, name: string) => {
    Alert.alert(t('superadmin.approve'), `${name}\n\n${t('superadmin.approveConfirm')}`, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('superadmin.approve'), style: 'default',
        onPress: () => approveMut.mutate(id),
      },
    ])
  }

  const handleReject = (id: string, name: string) => {
    Alert.alert(t('superadmin.reject'), `${name}\n\n${t('superadmin.rejectConfirm')}`, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('superadmin.reject'), style: 'destructive',
        onPress: () => rejectMut.mutate(id),
      },
    ])
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Ionicons name="shield-checkmark" size={24} color={COLORS.primary} />
        <Text style={styles.headerTitle}>{t('superadmin.title')}</Text>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={async () => { await signOut(); router.replace('/') }}
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.refused.text} />
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>{t('superadmin.pending')} ({pending.length})</Text>

      {pending.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="checkmark-circle-outline" size={48} color={COLORS.primary} />
          <Text style={styles.emptyText}>{t('superadmin.noPending')}</Text>
        </View>
      ) : pending.map((inst) => (
        <View key={inst.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.typeBadge}>
              <Text style={styles.typeText}>{ORG_TYPE_LABELS[inst.type] ?? inst.type}</Text>
            </View>
          </View>

          <Text style={styles.instName}>{inst.name}</Text>

          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={13} color={COLORS.textHint} />
            <Text style={styles.metaText}>{inst.address}</Text>
          </View>

          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={13} color={COLORS.textHint} />
            <Text style={styles.metaText}>
              {t('superadmin.createdAt')}: {new Date(inst.createdAt).toLocaleDateString('fr-FR')}
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.btnApprove]}
              onPress={() => handleApprove(inst.id, inst.name)}
              disabled={approveMut.isPending || rejectMut.isPending}
            >
              {approveMut.isPending
                ? <ActivityIndicator size="small" color={COLORS.validated.text} />
                : <>
                    <Ionicons name="checkmark" size={16} color={COLORS.validated.text} />
                    <Text style={[styles.btnText, { color: COLORS.validated.text }]}>{t('superadmin.approve')}</Text>
                  </>
              }
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.btnReject]}
              onPress={() => handleReject(inst.id, inst.name)}
              disabled={approveMut.isPending || rejectMut.isPending}
            >
              {rejectMut.isPending
                ? <ActivityIndicator size="small" color={COLORS.refused.text} />
                : <>
                    <Ionicons name="close" size={16} color={COLORS.refused.text} />
                    <Text style={[styles.btnText, { color: COLORS.refused.text }]}>{t('superadmin.reject')}</Text>
                  </>
              }
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },

  header:      { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.xl },
  headerTitle: { flex: 1, fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text },
  logoutBtn:   { padding: SPACING.sm },

  sectionTitle: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text, marginBottom: SPACING.md },

  empty:     { alignItems: 'center', paddingVertical: SPACING.xxl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textHint },

  card:       { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.md },
  cardHeader: { flexDirection: 'row', marginBottom: SPACING.sm },
  typeBadge:  { backgroundColor: COLORS.primaryLight, paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.full },
  typeText:   { fontSize: FONTS.sizes.xs, color: COLORS.primaryDark, fontWeight: FONTS.weights.medium },
  instName:   { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.semibold, color: COLORS.text, marginBottom: SPACING.sm },
  metaRow:    { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 4 },
  metaText:   { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, flex: 1 },

  actions:    { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  btn:        { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SPACING.sm, borderRadius: RADIUS.md, gap: 4 },
  btnText:    { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold },
  btnApprove: { backgroundColor: COLORS.validated.bg, borderWidth: 0.5, borderColor: COLORS.validated.border },
  btnReject:  { backgroundColor: COLORS.refused.bg, borderWidth: 0.5, borderColor: COLORS.refused.border },
})
