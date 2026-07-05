import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Share } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/hooks/useAuth'
import { useAppStore } from '@/store'
import {
  useCurrentInstitution, useRegenerateInviteCode,
  useInstitutionMembers, useSetMemberRole, useRemoveMember,
} from '@/hooks/useInstitutions'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function AdminProfileScreen() {
  const { t }                               = useTranslation()
  const router                              = useRouter()
  const { signOut, profile, deleteAccount } = useAuth()
  const currentUserId                       = useAppStore((s) => s.session?.user.id)
  const institution          = useCurrentInstitution()
  const regenMut             = useRegenerateInviteCode()
  const members              = useInstitutionMembers()
  const setRoleMut           = useSetMemberRole()
  const removeMut            = useRemoveMember()

  const handleLogout = async () => {
    await signOut()
    router.replace('/')
  }

  const handleShareCode = async () => {
    if (!institution?.inviteCode || regenMut.isPending) return
    const newCode = await regenMut.mutateAsync()
    await Share.share({ message: newCode ?? institution.inviteCode })
  }

  const otherAdmins = members.filter((m) => m.userId !== currentUserId && m.role === 'admin')
  const isSoleAdmin = otherAdmins.length === 0

  const handleDeleteAccount = () => {
    const msg = isSoleAdmin
      ? t('profile.deleteAccountAdminMsg')
      : t('profile.deleteAccountMsg')
    Alert.alert(
      t('profile.deleteAccountTitle'),
      msg,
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

  const handleRemoveMember = (userId: string, name: string | null) => {
    Alert.alert(
      t('members.removeTitle'),
      t('members.removeConfirm', { name: name ?? userId }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('members.remove'),
          style: 'destructive',
          onPress: async () => {
            try {
              await removeMut.mutateAsync(userId)
            } catch (e: any) {
              Alert.alert(t('common.error'), e?.message ?? String(e))
            }
          },
        },
      ]
    )
  }

  const handleRoleChange = (userId: string, name: string | null, currentRole: 'admin' | 'member') => {
    const newRole   = currentRole === 'admin' ? 'member' : 'admin'
    const actionKey = newRole === 'admin' ? 'members.promote' : 'members.demote'
    Alert.alert(
      t(actionKey),
      name ?? userId,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              await setRoleMut.mutateAsync({ userId, role: newRole })
            } catch (e: any) {
              Alert.alert(t('common.error'), e?.message ?? String(e))
            }
          },
        },
      ]
    )
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Avatar */}
      <View style={styles.avatar}>
        <Ionicons name="shield-checkmark" size={36} color={COLORS.primary} />
      </View>
      <Text style={styles.role}>{t('landing.admin')}</Text>
      <Text style={styles.name}>{profile?.full_name ?? t('profile.noName')}</Text>

      {/* Organisme */}
      {institution && (
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>{t('profile.orgManaged')}</Text>
          <Text style={styles.infoValue}>{institution.name}</Text>
          <Text style={styles.infoAddr} numberOfLines={2}>{institution.address}</Text>
        </View>
      )}

      {/* Code d'invitation */}
      {institution?.inviteCode && (
        <View style={styles.codeCard}>
          <Text style={styles.codeLabel}>{t('inviteCode.title')}</Text>
          <Text style={styles.codeSub}>{t('inviteCode.sub')}</Text>
          <View style={styles.codeRow}>
            <Text style={styles.codeValue}>{institution.inviteCode}</Text>
            <TouchableOpacity
              onPress={handleShareCode}
              disabled={regenMut.isPending}
              style={styles.copyBtn}
            >
              {regenMut.isPending
                ? <ActivityIndicator size="small" color={COLORS.primary} />
                : <Ionicons name="share-outline" size={18} color={COLORS.primary} />
              }
              <Text style={styles.copyText}>
                {regenMut.isPending ? t('inviteCode.generating') : t('inviteCode.share')}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.singleUseNote}>{t('inviteCode.singleUse')}</Text>
        </View>
      )}

      {/* Membres */}
      {members.length > 0 && (
        <View style={styles.membersCard}>
          <Text style={styles.membersTitle}>{t('members.title')} ({members.length})</Text>
          {members.map((m, i) => (
            <View
              key={m.userId}
              style={[styles.memberRow, i < members.length - 1 && styles.memberBorder]}
            >
              <View style={[styles.memberAvatar, { backgroundColor: m.role === 'admin' ? COLORS.primaryLight : COLORS.surfaceAlt }]}>
                <Ionicons
                  name={m.role === 'admin' ? 'shield-checkmark-outline' : 'person-outline'}
                  size={16}
                  color={m.role === 'admin' ? COLORS.primary : COLORS.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.memberName}>{m.fullName ?? t('profile.noName')}</Text>
                <Text style={[styles.memberRole, { color: m.role === 'admin' ? COLORS.primary : COLORS.textMuted }]}>
                  {t(m.role === 'admin' ? 'members.roleAdmin' : 'members.roleMember')}
                </Text>
              </View>
              {m.userId !== currentUserId && (
                <View style={styles.memberActions}>
                  <TouchableOpacity
                    onPress={() => handleRoleChange(m.userId, m.fullName, m.role)}
                    disabled={setRoleMut.isPending || removeMut.isPending}
                    style={styles.roleBtn}
                  >
                    <Text style={styles.roleBtnText}>
                      {m.role === 'admin' ? t('members.demote') : t('members.promote')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleRemoveMember(m.userId, m.fullName)}
                    disabled={setRoleMut.isPending || removeMut.isPending}
                    style={styles.removeBtn}
                  >
                    <Ionicons name="person-remove-outline" size={15} color={COLORS.refused.text} />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.row} onPress={() => router.push('/onboarding/new-org')}>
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
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl, alignItems: 'center' },

  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginTop: SPACING.xl, marginBottom: SPACING.sm },
  role:   { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.text },
  name:   { fontSize: FONTS.sizes.xs, color: COLORS.textHint, marginBottom: SPACING.xl },

  infoCard:  { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, width: '100%', marginBottom: SPACING.sm },
  infoLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: 2 },
  infoValue: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  infoAddr:  { fontSize: FONTS.sizes.xs, color: COLORS.textHint, marginTop: 2 },

  codeCard:      { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.primary + '44', padding: SPACING.md, width: '100%', marginBottom: SPACING.md },
  codeLabel:     { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark, marginBottom: 2 },
  codeSub:       { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: SPACING.sm },
  codeRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  codeValue:     { fontSize: 24, fontWeight: FONTS.weights.bold, color: COLORS.text, letterSpacing: 4 },
  copyBtn:       { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.surface, borderRadius: RADIUS.md, paddingHorizontal: SPACING.sm, paddingVertical: 6 },
  copyText:      { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: FONTS.weights.medium },
  singleUseNote: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: SPACING.sm, fontStyle: 'italic' },

  membersCard:  { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: COLORS.border, width: '100%', marginBottom: SPACING.md, overflow: 'hidden' },
  membersTitle: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.text, padding: SPACING.md, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  memberRow:    { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.md },
  memberBorder: { borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  memberAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  memberName:   { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium, color: COLORS.text },
  memberRole:   { fontSize: FONTS.sizes.xs, marginTop: 1 },
  memberActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  roleBtn:      { paddingHorizontal: SPACING.sm, paddingVertical: 4, borderRadius: RADIUS.sm, borderWidth: 0.5, borderColor: COLORS.borderStrong },
  roleBtnText:  { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  removeBtn:    { width: 28, height: 28, borderRadius: RADIUS.sm, borderWidth: 0.5, borderColor: COLORS.refused.border, backgroundColor: COLORS.refused.bg, alignItems: 'center', justifyContent: 'center' },

  section:  { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: COLORS.border, width: '100%', overflow: 'hidden' },
  row:      { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  rowLast:  { borderBottomWidth: 0 },
  rowIcon:  { width: 36, height: 36, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.text },
  version:  { fontSize: FONTS.sizes.xs, color: COLORS.textHint, marginTop: SPACING.xl },
})
