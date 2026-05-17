import { useState, useRef, useMemo, useCallback } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, PanResponder,
  Animated, StyleSheet, Alert,
} from 'react-native'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useAppStore } from '@/store'
import { useRooms, useRoomActions } from '@/hooks/useRooms'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { Room } from '@/types'

const CANVAS_W = 700
const CANVAS_H = 900
const GRID     = 10

function snap(v: number, max: number, size: number) {
  return Math.max(0, Math.min(max - size, Math.round(v / GRID) * GRID))
}

/** Size is derived from capacity: sqrt scale, baseline 50 people → 100×70 */
function roomSize(capacity: number): { w: number; h: number } {
  const scale = Math.sqrt(capacity / 50)
  return {
    w: Math.round(Math.max(60, Math.min(280, 100 * scale))),
    h: Math.round(Math.max(45, Math.min(200, 70  * scale))),
  }
}

// ─── Salle draggable ──────────────────────────────────────────────────────────
function DraggableRoom({
  room,
  isSelected,
  onSelect,
  onMoved,
  onDragStart,
  onDragEnd,
}: {
  room: Room
  isSelected: boolean
  onSelect:    (id: string) => void
  onMoved:     (id: string, x: number, y: number) => void
  onDragStart: () => void
  onDragEnd:   () => void
}) {
  const sizeRef    = useRef(roomSize(room.capacity))
  sizeRef.current  = roomSize(room.capacity)

  const currentPos = useRef({ x: room.mapX ?? 20, y: room.mapY ?? 20 })
  const pan        = useRef(new Animated.ValueXY({ x: room.mapX ?? 20, y: room.mapY ?? 20 })).current

  const pr = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder:        () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder:         () => true,
      onMoveShouldSetPanResponderCapture:  () => true,

      onPanResponderGrant: () => {
        onDragStart()
        onSelect(room.id)
        pan.setOffset({ x: currentPos.current.x, y: currentPos.current.y })
        pan.setValue({ x: 0, y: 0 })
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gs) => {
        const { w, h } = sizeRef.current
        const newX = snap(currentPos.current.x + gs.dx, CANVAS_W, w)
        const newY = snap(currentPos.current.y + gs.dy, CANVAS_H, h)
        currentPos.current = { x: newX, y: newY }
        pan.setOffset({ x: 0, y: 0 })
        pan.setValue({ x: newX, y: newY })
        onMoved(room.id, newX, newY)
        onDragEnd()
      },
      onPanResponderTerminate: () => onDragEnd(),
    })
  ).current

  const { w, h } = sizeRef.current

  return (
    <Animated.View
      {...pr.panHandlers}
      style={[
        styles.room,
        {
          left:            pan.x,
          top:             pan.y,
          width:           w,
          height:          h,
          backgroundColor: room.color + '33',
          borderColor:     isSelected ? room.color : room.color + '88',
          borderWidth:     isSelected ? 2 : 1,
        },
      ]}
    >
      <Text style={[styles.roomLabel, { color: room.color }]} numberOfLines={2}>
        {room.name}
      </Text>
      <Text style={[styles.roomCap, { color: room.color + 'AA' }]}>
        {room.capacity} pers.
      </Text>
      {!room.isOpen && (
        <Ionicons name="lock-closed" size={10} color={room.color} style={styles.lockIcon} />
      )}
    </Animated.View>
  )
}

// ─── Écran principal ──────────────────────────────────────────────────────────
export default function PlanScreen() {
  const { t }  = useTranslation()
  const rooms  = useRooms()
  const { updateRoom, deleteRoom } = useRoomActions()
  const selectedInstId = useAppStore((s) => s.selectedInstitutionId)

  const [selectedId,  setSelectedId]  = useState<string | null>(null)
  const [floorFilter, setFloorFilter] = useState<number | undefined>(undefined)
  const [isDragging,  setIsDragging]  = useState(false)

  const onDragStart = useCallback(() => setIsDragging(true),  [])
  const onDragEnd   = useCallback(() => setIsDragging(false), [])

  const myRooms = useMemo(() =>
    rooms.filter((r) => r.institutionId === selectedInstId),
  [rooms, selectedInstId])

  const floors = useMemo(() =>
    [...new Set(myRooms.map((r) => r.floor))].sort(),
  [myRooms])

  const visible = useMemo(() =>
    floorFilter === undefined
      ? myRooms
      : myRooms.filter((r) => r.floor === floorFilter),
  [myRooms, floorFilter])

  const selectedRoom = myRooms.find((r) => r.id === selectedId)

  const handleMoved = useCallback((id: string, x: number, y: number) => {
    updateRoom(id, { mapX: x, mapY: y })
  }, [updateRoom])

  const handleDelete = () => {
    if (!selectedId) return
    Alert.alert(
      t('common.delete'),
      selectedRoom?.name,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'), style: 'destructive',
          onPress: () => { deleteRoom(selectedId); setSelectedId(null) },
        },
      ]
    )
  }

  return (
    <View style={styles.screen}>
      {/* Filtre par étage */}
      {floors.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.floorBar} contentContainerStyle={styles.floorContent}>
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

      {/* Info salle sélectionnée */}
      {selectedRoom && (
        <View style={styles.selectedBar}>
          <View style={[styles.selectedDot, { backgroundColor: selectedRoom.color }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.selectedName} numberOfLines={1}>{selectedRoom.name}</Text>
            <Text style={styles.selectedCap}>{selectedRoom.capacity} pers.</Text>
          </View>
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={16} color={COLORS.refused.text} />
            <Text style={styles.deleteBtnText}>{t('common.delete')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSelectedId(null)} style={styles.closeBtn}>
            <Ionicons name="close" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      )}

      {/* Instruction */}
      {!selectedRoom && myRooms.length > 0 && (
        <View style={styles.hint}>
          <Ionicons name="hand-left-outline" size={14} color={COLORS.textHint} />
          <Text style={styles.hintText}>{t('planEditor.instructions')}</Text>
        </View>
      )}

      {/* Canvas — scroll désactivé pendant un drag */}
      <ScrollView
        horizontal
        scrollEnabled={!isDragging}
        showsHorizontalScrollIndicator={!isDragging}
        contentContainerStyle={{ minWidth: CANVAS_W }}
      >
        <ScrollView
          scrollEnabled={!isDragging}
          showsVerticalScrollIndicator={!isDragging}
          contentContainerStyle={{ minHeight: CANVAS_H }}
        >
          <View style={styles.canvas}>
            {Array.from({ length: Math.floor(CANVAS_H / 50) + 1 }).map((_, i) => (
              <View key={`h${i}`} style={[styles.gridLine, styles.gridH, { top: i * 50 }]} />
            ))}
            {Array.from({ length: Math.floor(CANVAS_W / 50) + 1 }).map((_, i) => (
              <View key={`v${i}`} style={[styles.gridLine, styles.gridV, { left: i * 50 }]} />
            ))}

            {visible.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="map-outline" size={40} color={COLORS.textHint} />
                <Text style={styles.emptyText}>{t('planEditor.noRooms')}</Text>
              </View>
            ) : visible.map((room) => (
              <DraggableRoom
                key={room.id}
                room={room}
                isSelected={selectedId === room.id}
                onSelect={setSelectedId}
                onMoved={handleMoved}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
              />
            ))}
          </View>
        </ScrollView>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },

  floorBar:       { flexGrow: 0, backgroundColor: COLORS.surface, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  floorContent:   { padding: SPACING.sm, gap: SPACING.sm, flexDirection: 'row' },
  floorChip:      { paddingHorizontal: SPACING.md, paddingVertical: 5, borderRadius: RADIUS.full, borderWidth: 0.5, borderColor: COLORS.borderStrong, backgroundColor: COLORS.surfaceAlt },
  floorChipActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  floorText:      { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  floorTextActive:{ color: '#fff' },

  selectedBar:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.surface, borderBottomWidth: 0.5, borderBottomColor: COLORS.border, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  selectedDot:   { width: 10, height: 10, borderRadius: 5 },
  selectedName:  { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  selectedCap:   { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  deleteBtn:     { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: SPACING.md, paddingVertical: 5, backgroundColor: COLORS.refused.bg, borderRadius: RADIUS.sm },
  deleteBtnText: { fontSize: FONTS.sizes.xs, color: COLORS.refused.text, fontWeight: FONTS.weights.medium },
  closeBtn:      { padding: 4 },

  hint:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, padding: SPACING.sm, paddingHorizontal: SPACING.md },
  hintText: { fontSize: FONTS.sizes.xs, color: COLORS.textHint },

  canvas:   { width: CANVAS_W, height: CANVAS_H, backgroundColor: '#F8F8F5', position: 'relative' },
  gridLine: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.05)' },
  gridH:    { left: 0, right: 0, height: 1 },
  gridV:    { top: 0, bottom: 0, width: 1 },

  room:      { position: 'absolute', borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center', justifyContent: 'center' },
  roomLabel: { fontSize: 11, fontWeight: FONTS.weights.semibold, textAlign: 'center' },
  roomCap:   { fontSize: 9, textAlign: 'center', marginTop: 2 },
  lockIcon:  { position: 'absolute', bottom: 4, right: 4 },

  empty:     { position: 'absolute', top: '40%', left: 0, right: 0, alignItems: 'center', gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textHint },
})
