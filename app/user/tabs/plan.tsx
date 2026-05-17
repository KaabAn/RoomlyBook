import { useState, useMemo } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useRooms } from '@/hooks/useRooms'
import { useAppStore } from '@/store'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

const CANVAS_W = 700
const CANVAS_H = 900

function roomSize(capacity: number): { w: number; h: number } {
  const scale = Math.sqrt(capacity / 50)
  return {
    w: Math.round(Math.max(60, Math.min(280, 100 * scale))),
    h: Math.round(Math.max(45, Math.min(200, 70  * scale))),
  }
}

export default function UserPlanScreen() {
  const { t }      = useTranslation()
  const router     = useRouter()
  const selectedId = useAppStore((s) => s.selectedInstitutionId)
  const rooms      = useRooms()

  const [floorFilter, setFloorFilter] = useState<number | undefined>(undefined)

  // Only rooms that have been placed on the plan by the admin
  const placedRooms = useMemo(() =>
    rooms.filter((r) => r.mapX !== undefined && r.mapY !== undefined),
  [rooms])

  const floors = useMemo(() =>
    [...new Set(placedRooms.map((r) => r.floor))].sort(),
  [placedRooms])

  const visible = useMemo(() =>
    floorFilter === undefined
      ? placedRooms
      : placedRooms.filter((r) => r.floor === floorFilter),
  [placedRooms, floorFilter])

  if (!selectedId) {
    return (
      <View style={styles.emptyScreen}>
        <Ionicons name="map-outline" size={48} color={COLORS.textHint} />
        <Text style={styles.emptyText}>{t('userHome.noOrgs')}</Text>
      </View>
    )
  }

  if (placedRooms.length === 0) {
    return (
      <View style={styles.emptyScreen}>
        <Ionicons name="map-outline" size={48} color={COLORS.textHint} />
        <Text style={styles.emptyText}>{t('planEditor.noRooms')}</Text>
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      {/* Filtre par étage */}
      {floors.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.floorBar}
          contentContainerStyle={styles.floorContent}
        >
          <TouchableOpacity
            onPress={() => setFloorFilter(undefined)}
            style={[styles.floorChip, floorFilter === undefined && styles.floorChipActive]}
          >
            <Text style={[styles.floorText, floorFilter === undefined && styles.floorTextActive]}>
              {t('planEditor.floorAll')}
            </Text>
          </TouchableOpacity>
          {floors.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFloorFilter(f)}
              style={[styles.floorChip, floorFilter === f && styles.floorChipActive]}
            >
              <Text style={[styles.floorText, floorFilter === f && styles.floorTextActive]}>
                {t('rooms.floor')} {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Légende */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
          <Text style={styles.legendText}>{t('rooms.available')}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.textHint }]} />
          <Text style={styles.legendText}>{t('rooms.unavailable')}</Text>
        </View>
        <Text style={styles.legendHint}>{t('planEditor.tapToBook')}</Text>
      </View>

      {/* Canvas scrollable */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        contentContainerStyle={{ minWidth: CANVAS_W }}
      >
        <ScrollView
          showsVerticalScrollIndicator
          contentContainerStyle={{ minHeight: CANVAS_H }}
        >
          <View style={styles.canvas}>
            {Array.from({ length: Math.floor(CANVAS_H / 50) + 1 }).map((_, i) => (
              <View key={`h${i}`} style={[styles.gridLine, styles.gridH, { top: i * 50 }]} />
            ))}
            {Array.from({ length: Math.floor(CANVAS_W / 50) + 1 }).map((_, i) => (
              <View key={`v${i}`} style={[styles.gridLine, styles.gridV, { left: i * 50 }]} />
            ))}

            {visible.map((room) => {
              const { w, h } = roomSize(room.capacity)
              const canBook  = room.isOpen
              return (
                <TouchableOpacity
                  key={room.id}
                  activeOpacity={canBook ? 0.7 : 1}
                  onPress={() => canBook && router.push(`/booking/${room.id}`)}
                  style={[
                    styles.room,
                    {
                      left:            room.mapX!,
                      top:             room.mapY!,
                      width:           w,
                      height:          h,
                      backgroundColor: canBook ? room.color + '33' : COLORS.border,
                      borderColor:     canBook ? room.color + '88' : COLORS.borderStrong,
                    },
                  ]}
                >
                  <Text
                    style={[styles.roomLabel, { color: canBook ? room.color : COLORS.textHint }]}
                    numberOfLines={2}
                  >
                    {room.name}
                  </Text>
                  <Text style={[styles.roomCap, { color: canBook ? room.color + 'AA' : COLORS.textHint }]}>
                    {room.capacity} pers.
                  </Text>
                  {canBook
                    ? <Ionicons name="add-circle" size={10} color={room.color} style={styles.cornerIcon} />
                    : <Ionicons name="lock-closed"  size={10} color={COLORS.textHint} style={styles.cornerIcon} />
                  }
                </TouchableOpacity>
              )
            })}
          </View>
        </ScrollView>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen:      { flex: 1, backgroundColor: COLORS.background },
  emptyScreen: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, padding: SPACING.xxl },
  emptyText:   { fontSize: FONTS.sizes.sm, color: COLORS.textHint, textAlign: 'center' },

  floorBar:       { flexGrow: 0, backgroundColor: COLORS.surface, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  floorContent:   { padding: SPACING.sm, gap: SPACING.sm, flexDirection: 'row' },
  floorChip:      { paddingHorizontal: SPACING.md, paddingVertical: 5, borderRadius: RADIUS.full, borderWidth: 0.5, borderColor: COLORS.borderStrong, backgroundColor: COLORS.surfaceAlt },
  floorChipActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  floorText:      { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  floorTextActive:{ color: '#fff' },

  legend:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.sm, paddingHorizontal: SPACING.md, backgroundColor: COLORS.surface, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  legendDot:  { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  legendHint: { flex: 1, textAlign: 'right', fontSize: FONTS.sizes.xs, color: COLORS.textHint, fontStyle: 'italic' },

  canvas:   { width: CANVAS_W, height: CANVAS_H, backgroundColor: '#F8F8F5', position: 'relative' },
  gridLine: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.05)' },
  gridH:    { left: 0, right: 0, height: 1 },
  gridV:    { top: 0, bottom: 0, width: 1 },

  room:       { position: 'absolute', borderWidth: 1, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center', justifyContent: 'center' },
  roomLabel:  { fontSize: 11, fontWeight: FONTS.weights.semibold, textAlign: 'center' },
  roomCap:    { fontSize: 9, textAlign: 'center', marginTop: 2 },
  cornerIcon: { position: 'absolute', bottom: 4, right: 4 },
})
