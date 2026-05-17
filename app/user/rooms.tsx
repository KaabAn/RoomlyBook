import { useState, useMemo } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useRooms } from '@/hooks/useRooms'
import { useCurrentInstitution } from '@/hooks/useInstitutions'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function UserRoomsScreen() {
  const { t }   = useTranslation()
  const router  = useRouter()
  const allRooms    = useRooms()
  const institution = useCurrentInstitution()

  const [floorFilter, setFloorFilter] = useState<number | undefined>(undefined)

  const openRooms = useMemo(() => allRooms.filter((r) => r.isOpen), [allRooms])

  const filtered = useMemo(() => {
    if (floorFilter === undefined) return openRooms
    return openRooms.filter((r) => r.floor === floorFilter)
  }, [openRooms, floorFilter])

  const floors = useMemo(() =>
    [...new Set(openRooms.map((r) => r.floor))].sort(),
  [openRooms])

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {institution && (
        <View style={styles.orgBanner}>
          <Ionicons name="business-outline" size={16} color={COLORS.primary} />
          <Text style={styles.orgName}>{institution.name}</Text>
        </View>
      )}

      {floors.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          <TouchableOpacity
            onPress={() => setFloorFilter(undefined)}
            style={[styles.chip, floorFilter === undefined && styles.chipActive]}
          >
            <Text style={[styles.chipText, floorFilter === undefined && styles.chipTextActive]}>
              {t('rooms.all')}
            </Text>
          </TouchableOpacity>
          {floors.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFloorFilter(f)}
              style={[styles.chip, floorFilter === f && styles.chipActive]}
            >
              <Text style={[styles.chipText, floorFilter === f && styles.chipTextActive]}>
                {t('rooms.floor')} {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="business-outline" size={40} color={COLORS.textHint} />
          <Text style={styles.emptyText}>{t('rooms.noRooms')}</Text>
        </View>
      ) : filtered.map((room) => (
        <TouchableOpacity
          key={room.id}
          style={styles.card}
          onPress={() => router.push(`/booking/${room.id}`)}
        >
          <View style={[styles.cardColor, { backgroundColor: room.color + '22' }]}>
            <Ionicons name="business-outline" size={22} color={room.color} />
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.cardName}>{room.name}</Text>
            <View style={styles.cardMeta}>
              <Ionicons name="people-outline" size={12} color={COLORS.textHint} />
              <Text style={styles.cardMetaText}>{room.capacity} {t('rooms.persons')}</Text>
              {room.floor > 0 && (
                <>
                  <Text style={styles.dot}>·</Text>
                  <Text style={styles.cardMetaText}>{t('rooms.floor')} {room.floor}</Text>
                </>
              )}
            </View>
            {room.equipment.length > 0 && (
              <Text style={styles.cardEquip} numberOfLines={1}>{room.equipment.join(', ')}</Text>
            )}
          </View>
          <View style={styles.bookBtn}>
            <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
            <Text style={styles.bookBtnText}>{t('rooms.bookThis')}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },

  orgBanner: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  orgName: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark },

  filters: { marginBottom: SPACING.md },
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: 6,
    borderRadius: RADIUS.full, borderWidth: 0.5,
    borderColor: COLORS.borderStrong, backgroundColor: COLORS.surface, marginRight: SPACING.sm,
  },
  chipActive:     { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:       { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  chipTextActive: { color: '#fff' },

  empty:     { alignItems: 'center', paddingVertical: SPACING.xxl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textHint },

  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    borderWidth: 0.5, borderColor: COLORS.border,
    padding: SPACING.md, marginBottom: SPACING.sm,
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
  },
  cardColor:    { width: 48, height: 48, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  cardBody:     { flex: 1 },
  cardName:     { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text, marginBottom: 3 },
  cardMeta:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 },
  cardMetaText: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  dot:          { fontSize: FONTS.sizes.xs, color: COLORS.textHint },
  cardEquip:    { fontSize: FONTS.sizes.xs, color: COLORS.textHint },
  bookBtn:      { alignItems: 'center', gap: 3 },
  bookBtnText:  { fontSize: 10, color: COLORS.primary, fontWeight: FONTS.weights.medium },
})
