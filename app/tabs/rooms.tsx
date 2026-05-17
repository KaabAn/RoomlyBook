import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { useRooms, useFloors } from '@/hooks/useRooms'
import { RoomCard } from '@/components/rooms/RoomCard'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function RoomsScreen() {
  const { t }   = useTranslation()
  const router  = useRouter()
  const floors  = useFloors()
  const [floor, setFloor] = useState<number | undefined>(undefined)
  const rooms   = useRooms(floor)

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{t('rooms.title')}</Text>

      {/* Filtre par étage */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        <TouchableOpacity
          onPress={() => setFloor(undefined)}
          style={[styles.chip, floor === undefined && styles.chipActive]}
        >
          <Text style={[styles.chipText, floor === undefined && styles.chipTextActive]}>
            {t('rooms.all')}
          </Text>
        </TouchableOpacity>
        {floors.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFloor(f)}
            style={[styles.chip, floor === f && styles.chipActive]}
          >
            <Text style={[styles.chipText, floor === f && styles.chipTextActive]}>
              {t('rooms.floor')} {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Liste */}
      {rooms.map((room) => (
        <RoomCard
          key={room.id}
          room={room}
          onPress={() => router.push(`/rooms/${room.id}`)}
        />
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  title:   { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: SPACING.md },
  filters: { marginBottom: SPACING.md },
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: 6,
    borderRadius: RADIUS.full, borderWidth: 0.5,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface, marginRight: SPACING.sm,
  },
  chipActive:     { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:       { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  chipTextActive: { color: '#fff' },
})
