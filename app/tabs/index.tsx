import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useAppStore } from '@/store'
import { usePendingBookings, useUpcomingBookings } from '@/hooks/useBookings'
import { useRooms } from '@/hooks/useRooms'
import { BookingCard } from '@/components/booking/BookingCard'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

interface StatCardProps {
  label: string; value: string | number
  icon: keyof typeof Ionicons.glyphMap; bg: string; tc: string
}

function StatCard({ label, value, icon, bg, tc }: StatCardProps) {
  return (
    <View style={[styles.statCard, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={20} color={tc} />
      <Text style={[styles.statValue, { color: tc }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: tc }]}>{label}</Text>
    </View>
  )
}

export default function HomeScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const bookings  = useAppStore((s) => s.bookings)
  const pending   = usePendingBookings()
  const upcoming  = useUpcomingBookings(3)
  const rooms     = useRooms()
  const validated = bookings.filter((b) => b.status === 'validated')
  const occupancy = bookings.length ? Math.round(validated.length / bookings.length * 100) : 0

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroDate}>
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </Text>
        <Text style={styles.heroTitle}>{t('home.welcome')}</Text>
        <Text style={styles.heroSub}>{t('home.subtitle')}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsGrid}>
        <StatCard label={t('stats.total')}     value={bookings.length}                      icon="calendar-outline"    bg="#E6F1FB" tc="#0C447C" />
        <StatCard label={t('stats.pending')}   value={pending.length}                       icon="time-outline"        bg="#FAEEDA" tc="#633806" />
        <StatCard label={t('stats.available')} value={rooms.filter((r) => r.isOpen).length} icon="business-outline"    bg="#EAF3DE" tc="#27500A" />
        <StatCard label={t('stats.occupancy')} value={`${occupancy}%`}                      icon="bar-chart-outline"   bg="#EEEDFE" tc="#3C3489" />
      </View>

      {/* Upcoming */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t('home.upcomingBookings')}</Text>
        <TouchableOpacity onPress={() => router.push('/tabs/bookings')}>
          <Text style={styles.seeAll}>{t('home.seeAll')}</Text>
        </TouchableOpacity>
      </View>

      {upcoming.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={32} color={COLORS.textHint} />
          <Text style={styles.emptyText}>{t('home.noUpcoming')}</Text>
        </View>
      ) : upcoming.map((b) => (
        <BookingCard
          key={b.id}
          booking={b}
          compact
          onPress={() => router.push(`/booking/detail/${b.id}`)}
        />
      ))}

      {/* CTA */}
      <TouchableOpacity style={styles.cta} onPress={() => router.push('/tabs/rooms')}>
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.ctaText}>{t('home.newBooking')}</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  hero: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  heroDate:  { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.75)', marginBottom: 4 },
  heroTitle: { fontSize: FONTS.sizes.h1, fontWeight: FONTS.weights.bold, color: '#fff', marginBottom: 6 },
  heroSub:   { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.8)' },
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: SPACING.sm, marginBottom: SPACING.lg,
  },
  statCard: {
    width: '47%', borderRadius: RADIUS.lg,
    padding: SPACING.md, gap: 4,
  },
  statValue: { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold },
  statLabel: { fontSize: FONTS.sizes.xs },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: SPACING.sm,
  },
  sectionTitle: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  seeAll:       { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: FONTS.weights.medium },
  empty: { alignItems: 'center', paddingVertical: SPACING.xl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textHint },
  cta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    padding: SPACING.md, gap: SPACING.sm, marginTop: SPACING.md,
  },
  ctaText: { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },
})
