import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useRoom } from '@/hooks/useRooms'
import { useBookings } from '@/hooks/useBookings'
import { BookingCard } from '@/components/booking/BookingCard'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function RoomDetailScreen() {
  const { t }        = useTranslation()
  const router       = useRouter()
  const { id }       = useLocalSearchParams<{ id: string }>()
  const room         = useRoom(id)
  const roomBookings = useBookings({ roomId: id, status: ['validated'] })

  if (!room) return null

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Hero salle */}
      <View style={[styles.hero, { backgroundColor: room.color + '15', borderColor: room.color + '44' }]}>
        <View style={[styles.heroIcon, { backgroundColor: room.color + '33' }]}>
          <Ionicons name="business-outline" size={28} color={room.color} />
        </View>
        <Text style={styles.heroName}>{room.name}</Text>
        <Text style={styles.heroSub}>{t('rooms.floor')} {room.floor}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: room.color }]}>{room.capacity}</Text>
            <Text style={styles.statLabel}>{t('rooms.persons')}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: room.color }]}>{room.equipment.length}</Text>
            <Text style={styles.statLabel}>{t('rooms.equipment')}</Text>
          </View>
        </View>
      </View>

      {/* Équipements */}
      <Text style={styles.sectionTitle}>{t('rooms.equipment')}</Text>
      <View style={styles.chips}>
        {room.equipment.map((eq, i) => (
          <View key={i} style={[styles.chip, { borderColor: room.color + '44' }]}>
            <Text style={[styles.chipText, { color: room.color }]}>{eq}</Text>
          </View>
        ))}
      </View>

      {/* Réservations à venir */}
      {roomBookings.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>{t('rooms.upcoming')}</Text>
          {roomBookings.slice(0, 3).map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              compact
              onPress={() => router.push(`/booking/detail/${b.id}`)}
            />
          ))}
        </>
      )}

      {/* CTA */}
      {room.isOpen ? (
        <TouchableOpacity
          style={[styles.cta, { backgroundColor: room.color }]}
          onPress={() => router.push(`/booking/${room.id}`)}
        >
          <Ionicons name="calendar-outline" size={20} color="#fff" />
          <Text style={styles.ctaText}>{t('rooms.bookThis')}</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.unavailable}>
          <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} />
          <Text style={styles.unavailableText}>{t('rooms.unavailable')}</Text>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  hero: {
    borderWidth: 0.5, borderRadius: RADIUS.xl,
    padding: SPACING.lg, marginBottom: SPACING.lg, alignItems: 'center',
  },
  heroIcon: { width: 56, height: 56, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  heroName: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text, textAlign: 'center', marginBottom: 4 },
  heroSub:  { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginBottom: SPACING.md },
  statsRow: { flexDirection: 'row', gap: SPACING.md },
  statBox:  { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', minWidth: 80 },
  statNum:  { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold },
  statLabel:{ fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  sectionTitle: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text, marginBottom: SPACING.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  chip: { borderWidth: 0.5, borderRadius: RADIUS.sm, paddingHorizontal: SPACING.md, paddingVertical: 4 },
  chipText: { fontSize: FONTS.sizes.sm },
  cta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: RADIUS.lg, padding: SPACING.md, gap: SPACING.sm, marginTop: SPACING.md,
  },
  ctaText: { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },
  unavailable: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, padding: SPACING.md,
    gap: SPACING.sm, marginTop: SPACING.md,
  },
  unavailableText: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted },
})
