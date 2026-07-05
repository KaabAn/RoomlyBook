import { useState, useMemo, useCallback } from 'react'
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useQueryClient } from '@tanstack/react-query'
import { useMyInstitutions } from '@/hooks/useInstitutions'
import { useAppStore } from '@/store'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { OrgType } from '@/types'

const TYPE_FILTERS: Array<{ key: OrgType | 'all'; labelKey: string }> = [
  { key: 'all',         labelKey: 'userHome.typeAll' },
  { key: 'mosque',      labelKey: 'userHome.typeMosque' },
  { key: 'association', labelKey: 'userHome.typeAssoc' },
  { key: 'school',      labelKey: 'userHome.typeSchool' },
]

const ORG_TYPE_ICONS: Record<OrgType, keyof typeof Ionicons.glyphMap> = {
  mosque:      'moon',
  association: 'people',
  school:      'school',
  center:      'home',
  other:       'ellipsis-horizontal-circle',
}

export default function UserHomeScreen() {
  const { t }        = useTranslation()
  const router       = useRouter()
  const qc           = useQueryClient()
  const setSelected  = useAppStore((s) => s.setSelectedInstitution)
  const institutions = useMyInstitutions()

  const [search,     setSearch]     = useState('')
  const [typeFilter, setTypeFilter] = useState<OrgType | 'all'>('all')
  const [refreshing, setRefreshing] = useState(false)

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await qc.invalidateQueries({ queryKey: ['my-institutions'] })
    setRefreshing(false)
  }, [qc])

  const filtered = useMemo(() =>
    institutions.filter((inst) => {
      const matchSearch = !search || inst.name.toLowerCase().includes(search.toLowerCase())
      const matchType   = typeFilter === 'all' || inst.type === typeFilter
      return matchSearch && matchType
    }),
  [institutions, search, typeFilter])

  const handleChoose = (instId: string) => {
    setSelected(instId)
    router.push('/user/rooms')
  }

  if (institutions.length === 0) {
    return (
      <View style={styles.emptyScreen}>
        <Ionicons name="business-outline" size={52} color={COLORS.textHint} />
        <Text style={styles.emptyTitle}>{t('userHome.noOrgs')}</Text>
        <Text style={styles.emptySub}>{t('userHome.noOrgsSub')}</Text>
        <TouchableOpacity style={styles.joinBtn} onPress={() => router.push('/user/join')}>
          <Ionicons name="key-outline" size={16} color={COLORS.primary} />
          <Text style={styles.joinBtnText}>{t('userHome.joinBtn')}</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} colors={[COLORS.primary]} />}
    >
      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={16} color={COLORS.textHint} style={styles.searchIcon} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t('userHome.search')}
          placeholderTextColor={COLORS.textHint}
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        {TYPE_FILTERS.map(({ key, labelKey }) => (
          <TouchableOpacity
            key={key}
            onPress={() => setTypeFilter(key as OrgType | 'all')}
            style={[styles.chip, typeFilter === key && styles.chipActive]}
          >
            <Text style={[styles.chipText, typeFilter === key && styles.chipTextActive]}>
              {t(labelKey)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.map((inst) => (
        <View key={inst.id} style={styles.card}>
          <View style={styles.cardLeft}>
            <View style={styles.cardIcon}>
              <Ionicons name={ORG_TYPE_ICONS[inst.type]} size={24} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardName}>{inst.name}</Text>
              <View style={styles.cardMeta}>
                <Ionicons name="location-outline" size={12} color={COLORS.textHint} />
                <Text style={styles.cardAddress} numberOfLines={1}>{inst.address}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.chooseBtn} onPress={() => handleChoose(inst.id)}>
            <Text style={styles.chooseBtnText}>{t('userHome.choose')}</Text>
            <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={styles.joinRow} onPress={() => router.push('/user/join')}>
        <Ionicons name="add-circle-outline" size={18} color={COLORS.textMuted} />
        <Text style={styles.joinRowText}>{t('userHome.joinBtn')}</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },

  emptyScreen: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, gap: SPACING.sm },
  emptyTitle:  { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.semibold, color: COLORS.text, marginTop: SPACING.md },
  emptySub:    { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, textAlign: 'center' },
  joinBtn:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.primaryLight, borderWidth: 0.5, borderColor: COLORS.primary, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md, marginTop: SPACING.md },
  joinBtnText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primary },

  searchRow:   { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.borderStrong, paddingHorizontal: SPACING.md, marginBottom: SPACING.md },
  searchIcon:  { marginRight: SPACING.sm },
  searchInput: { flex: 1, paddingVertical: SPACING.md, fontSize: FONTS.sizes.sm, color: COLORS.text },

  filters:       { marginBottom: SPACING.md },
  chip:          { paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 0.5, borderColor: COLORS.borderStrong, backgroundColor: COLORS.surface, marginRight: SPACING.sm },
  chipActive:    { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:      { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  chipTextActive:{ color: '#fff' },

  card:      { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  cardLeft:  { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  cardIcon:  { width: 48, height: 48, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  cardName:  { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text, marginBottom: 3 },
  cardMeta:  { flexDirection: 'row', alignItems: 'center', gap: 3 },
  cardAddress:  { fontSize: FONTS.sizes.xs, color: COLORS.textHint, flex: 1 },
  chooseBtn:    { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md },
  chooseBtnText:{ fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: FONTS.weights.semibold },

  joinRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: SPACING.lg },
  joinRowText: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted },
})
