import { useState, useMemo, useCallback } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useQueryClient } from '@tanstack/react-query'
import { useAppStore } from '@/store'
import { useBookings } from '@/hooks/useBookings'
import { useRooms } from '@/hooks/useRooms'
import { useCurrentInstitution } from '@/hooks/useInstitutions'
import { BookingCard } from '@/components/booking/BookingCard'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

type Period = 'today' | 'week' | 'month' | 'year'

function dateRange(period: Period): { from: string; to: string } {
  const now  = new Date()
  const pad  = (n: number) => String(n).padStart(2, '0')
  const fmt  = (d: Date)  => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const today = fmt(now)

  if (period === 'today') return { from: today, to: today }

  if (period === 'week') {
    const day  = now.getDay() || 7
    const mon  = new Date(now); mon.setDate(now.getDate() - day + 1)
    const sun  = new Date(mon); sun.setDate(mon.getDate() + 6)
    return { from: fmt(mon), to: fmt(sun) }
  }

  if (period === 'month') {
    const from = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return { from, to: fmt(last) }
  }

  // year
  return { from: `${now.getFullYear()}-01-01`, to: `${now.getFullYear()}-12-31` }
}

interface StatCardProps {
  label: string; value: string | number
  icon: keyof typeof Ionicons.glyphMap; bg: string; tc: string
}

function StatCard({ label, value, icon, bg, tc }: StatCardProps) {
  return (
    <View style={[styles.statCard, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={18} color={tc} />
      <Text style={[styles.statValue, { color: tc }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: tc }]}>{label}</Text>
    </View>
  )
}

const PERIODS: Array<{ key: Period; labelKey: string }> = [
  { key: 'today', labelKey: 'dashboard.periodToday' },
  { key: 'week',  labelKey: 'dashboard.periodWeek'  },
  { key: 'month', labelKey: 'dashboard.periodMonth' },
  { key: 'year',  labelKey: 'dashboard.periodYear'  },
]

export default function AdminDashboardScreen() {
  const { t }  = useTranslation()
  const router = useRouter()
  const qc     = useQueryClient()
  const [period,     setPeriod]     = useState<Period>('month')
  const [refreshing, setRefreshing] = useState(false)

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await qc.invalidateQueries()
    setRefreshing(false)
  }, [qc])

  const { from, to } = dateRange(period)
  const all         = useBookings({ dateFrom: from, dateTo: to })
  const rooms       = useRooms()
  const institution = useCurrentInstitution()

  const pending   = all.filter((b) => b.status === 'pending' || b.status === 'inProgress')
  const validated = all.filter((b) => b.status === 'validated')
  const refused   = all.filter((b) => b.status === 'refused')
  const occupancy = all.length ? Math.round(validated.length / all.length * 100) : 0
  const openRooms = rooms.filter((r) => r.isOpen).length

  const recent = useMemo(() => [...all].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5), [all])

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} colors={[COLORS.primary]} />}
    >
      {/* Institution */}
      {institution && (
        <View style={styles.orgBanner}>
          <Ionicons name="business" size={16} color={COLORS.primary} />
          <Text style={styles.orgName}>{institution.name}</Text>
        </View>
      )}

      {/* Sélecteur de période */}
      <View style={styles.periodBar}>
        {PERIODS.map(({ key, labelKey }) => (
          <TouchableOpacity
            key={key}
            onPress={() => setPeriod(key)}
            style={[styles.periodBtn, period === key && styles.periodBtnActive]}
          >
            <Text style={[styles.periodText, period === key && styles.periodTextActive]}>
              {t(labelKey)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        <StatCard label={t('dashboard.total')}     value={all.length}    icon="calendar-outline"   bg="#E6F1FB" tc="#0C447C" />
        <StatCard label={t('dashboard.pending')}   value={pending.length} icon="time-outline"       bg="#FAEEDA" tc="#633806" />
        <StatCard label={t('dashboard.validated')} value={validated.length}icon="checkmark-circle-outline" bg="#EAF3DE" tc="#27500A" />
        <StatCard label={t('dashboard.refused')}   value={refused.length} icon="close-circle-outline"     bg="#FCEBEB" tc="#791F1F" />
        <StatCard label={t('dashboard.occupancy')} value={`${occupancy}%`}icon="bar-chart-outline"  bg="#EEEDFE" tc="#3C3489" />
        <StatCard label={t('dashboard.openRooms')} value={openRooms}     icon="business-outline"   bg={COLORS.primaryLight} tc={COLORS.primaryDark} />
      </View>

      {/* Activité récente */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t('dashboard.recentActivity')}</Text>
        <TouchableOpacity onPress={() => router.push('/admin/tabs/bookings')}>
          <Text style={styles.seeAll}>{t('home.seeAll')}</Text>
        </TouchableOpacity>
      </View>

      {recent.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={32} color={COLORS.textHint} />
          <Text style={styles.emptyText}>{t('dashboard.noActivity')}</Text>
        </View>
      ) : recent.map((b) => (
        <BookingCard
          key={b.id}
          booking={b}
          compact
          onPress={() => router.push(`/booking/detail/${b.id}`)}
        />
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },

  orgBanner: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md },
  orgName:   { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark },

  periodBar:       { flexDirection: 'row', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: 3, marginBottom: SPACING.md, gap: 2 },
  periodBtn:       { flex: 1, alignItems: 'center', paddingVertical: SPACING.sm, borderRadius: RADIUS.md },
  periodBtnActive: { backgroundColor: COLORS.surface },
  periodText:      { fontSize: FONTS.sizes.xs, color: COLORS.textHint, fontWeight: FONTS.weights.medium },
  periodTextActive:{ color: COLORS.text, fontWeight: FONTS.weights.semibold },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  statCard:  { width: '47%', borderRadius: RADIUS.lg, padding: SPACING.md, gap: 4 },
  statValue: { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold },
  statLabel: { fontSize: FONTS.sizes.xs },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  sectionTitle:  { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  seeAll:        { fontSize: FONTS.sizes.sm, color: COLORS.primary },
  empty:         { alignItems: 'center', paddingVertical: SPACING.xl, gap: SPACING.sm },
  emptyText:     { fontSize: FONTS.sizes.sm, color: COLORS.textHint },
})
