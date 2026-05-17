import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, TextInput, Modal, Alert, StyleSheet } from 'react-native'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useAppStore } from '@/store'
import { usePendingBookings, useBookings, useBookingActions } from '@/hooks/useBookings'
import { useRooms, useRoomActions } from '@/hooks/useRooms'
import { BookingCard } from '@/components/booking/BookingCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

type Tab = 'pending' | 'all' | 'rooms'

export default function AdminScreen() {
  const { t } = useTranslation()
  const [tab, setTab]               = useState<Tab>('pending')
  const [refuseId, setRefuseId]     = useState<string | null>(null)
  const [refuseReason, setRefuseReason] = useState('')
  const [showAddRoom, setShowAddRoom]   = useState(false)
  const [newRoom, setNewRoom] = useState({ name: '', capacity: '30', floor: '0', equipment: '', isOpen: true })

  const pending        = usePendingBookings()
  const allBookings    = useBookings()
  const rooms          = useRooms()
  const { validate, refuse } = useBookingActions()
  const { addRoom, toggleRoomOpen } = useRoomActions()

  const confirmRefuse = () => {
    if (!refuseId) return
    refuse(refuseId, refuseReason)
    setRefuseId(null)
    setRefuseReason('')
  }

  const handleAddRoom = () => {
    if (!newRoom.name.trim()) return
    addRoom({
      name: newRoom.name.trim(),
      capacity: parseInt(newRoom.capacity) || 30,
      floor: parseInt(newRoom.floor) || 0,
      isOpen: newRoom.isOpen,
      equipment: newRoom.equipment.split(',').map((e) => e.trim()).filter(Boolean),
      color: COLORS.roomColors[rooms.length % COLORS.roomColors.length],
    })
    setShowAddRoom(false)
    setNewRoom({ name: '', capacity: '30', floor: '0', equipment: '', isOpen: true })
  }

  const TABS: Array<{ id: Tab; icon: keyof typeof Ionicons.glyphMap; label: string }> = [
    { id: 'pending', icon: 'time-outline',     label: t('admin.pending').split(' ')[0] },
    { id: 'all',     icon: 'list-outline',      label: t('admin.allBookings').split(' ')[0] },
    { id: 'rooms',   icon: 'business-outline',  label: t('admin.manageRooms').split(' ')[0] },
  ]

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{t('admin.dashboard')}</Text>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {TABS.map((tb) => (
          <TouchableOpacity
            key={tb.id}
            onPress={() => setTab(tb.id)}
            style={[styles.tabItem, tab === tb.id && styles.tabItemActive]}
          >
            <Ionicons name={tb.icon} size={18} color={tab === tb.id ? COLORS.text : COLORS.textHint} />
            <Text style={[styles.tabLabel, tab === tb.id && styles.tabLabelActive]}>{tb.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab: Demandes en attente */}
      {tab === 'pending' && (
        pending.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle-outline" size={40} color={COLORS.primary} />
            <Text style={styles.emptyText}>{t('admin.noPending')}</Text>
          </View>
        ) : pending.map((b) => (
          <View key={b.id} style={styles.pendingCard}>
            <View style={styles.pendingHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.pendingRoom}>{rooms.find((r) => r.id === b.roomId)?.name ?? b.roomId}</Text>
                <Text style={styles.pendingMeta}>{b.date} · {b.startTime}–{b.endTime}</Text>
              </View>
              <StatusBadge status={b.status} small />
            </View>
            <Text style={styles.pendingPurpose}>{b.purpose}</Text>
            <Text style={styles.pendingAssoc}>{b.association} · {b.contactName}</Text>
            {b.notes ? <Text style={styles.pendingNotes}>{b.notes}</Text> : null}
            <View style={styles.actions}>
              <TouchableOpacity style={[styles.btn, styles.btnValidate]} onPress={() => validate(b.id)}>
                <Ionicons name="checkmark" size={16} color={COLORS.validated.text} />
                <Text style={[styles.btnText, { color: COLORS.validated.text }]}>{t('admin.validate')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnRefuse]} onPress={() => setRefuseId(b.id)}>
                <Ionicons name="close" size={16} color={COLORS.refused.text} />
                <Text style={[styles.btnText, { color: COLORS.refused.text }]}>{t('admin.refuse')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      {/* Tab: Toutes les réservations */}
      {tab === 'all' && allBookings.map((b) => <BookingCard key={b.id} booking={b} />)}

      {/* Tab: Gestion des salles */}
      {tab === 'rooms' && (
        <>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddRoom(true)}>
            <Ionicons name="add" size={18} color={COLORS.primaryDark} />
            <Text style={styles.addBtnText}>{t('admin.addRoom')}</Text>
          </TouchableOpacity>

          {rooms.map((room) => (
            <View key={room.id} style={styles.roomRow}>
              <View style={[styles.roomIcon, { backgroundColor: room.color + '22' }]}>
                <Ionicons name="business-outline" size={20} color={room.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.roomName} numberOfLines={1}>{room.name}</Text>
                <Text style={styles.roomMeta}>{room.capacity} pers. · Étage {room.floor}</Text>
              </View>
              <TouchableOpacity
                onPress={() => toggleRoomOpen(room.id)}
                style={[styles.toggleBtn, { borderColor: room.isOpen ? COLORS.validated.border : COLORS.borderStrong }]}
              >
                <Text style={[styles.toggleText, { color: room.isOpen ? COLORS.validated.text : COLORS.textMuted }]}>
                  {room.isOpen ? t('admin.closeRoom') : t('admin.openRoom')}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </>
      )}

      {/* Modal: Motif du refus */}
      <Modal visible={!!refuseId} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('admin.refuseModal')}</Text>
            <TextInput
              value={refuseReason}
              onChangeText={setRefuseReason}
              placeholder="Motif du refus..."
              multiline
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setRefuseId(null)}>
                <Text style={{ fontSize: FONTS.sizes.sm }}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={confirmRefuse}>
                <Text style={[styles.btnText, { color: COLORS.refused.text }]}>{t('admin.refuse')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: Ajouter une salle */}
      <Modal visible={showAddRoom} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('admin.addRoom')}</Text>
            {[
              { label: t('roomForm.name'), key: 'name', ph: t('roomForm.namePlaceholder'), type: 'default' },
              { label: t('roomForm.capacity'), key: 'capacity', ph: '30', type: 'numeric' },
              { label: t('roomForm.floor'), key: 'floor', ph: '0', type: 'numeric' },
              { label: t('roomForm.equipment'), key: 'equipment', ph: t('roomForm.equipPlaceholder'), type: 'default' },
            ].map((f) => (
              <View key={f.key} style={{ marginBottom: SPACING.sm }}>
                <Text style={styles.label}>{f.label}</Text>
                <TextInput
                  value={newRoom[f.key as keyof typeof newRoom] as string}
                  onChangeText={(v) => setNewRoom((p) => ({ ...p, [f.key]: v }))}
                  placeholder={f.ph}
                  keyboardType={f.type as any}
                  style={styles.input}
                />
              </View>
            ))}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowAddRoom(false)}>
                <Text style={{ fontSize: FONTS.sizes.sm }}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalConfirm, styles.modalConfirmGreen]} onPress={handleAddRoom}>
                <Text style={[styles.btnText, { color: COLORS.validated.text }]}>{t('roomForm.add')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:   { flex: 1, backgroundColor: COLORS.background },
  content:  { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  title:    { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: SPACING.md },
  tabBar:   { flexDirection: 'row', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: 3, marginBottom: SPACING.md, gap: 2 },
  tabItem:  { flex: 1, alignItems: 'center', padding: SPACING.sm, borderRadius: RADIUS.md, gap: 3 },
  tabItemActive: { backgroundColor: COLORS.surface },
  tabLabel: { fontSize: 10, color: COLORS.textHint },
  tabLabelActive: { color: COLORS.text, fontWeight: FONTS.weights.semibold },
  empty:    { alignItems: 'center', paddingVertical: SPACING.xxl, gap: SPACING.sm },
  emptyText:{ fontSize: FONTS.sizes.sm, color: COLORS.textHint },
  pendingCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.sm },
  pendingHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.sm, gap: SPACING.sm },
  pendingRoom:   { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  pendingMeta:   { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  pendingPurpose:{ fontSize: FONTS.sizes.sm, color: COLORS.text, marginBottom: 3 },
  pendingAssoc:  { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginBottom: 3 },
  pendingNotes:  { fontSize: FONTS.sizes.xs, color: COLORS.textHint, fontStyle: 'italic', marginBottom: 3 },
  actions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  btn:     { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SPACING.sm, borderRadius: RADIUS.md, gap: 4 },
  btnText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold },
  btnValidate: { backgroundColor: COLORS.validated.bg, borderWidth: 0.5, borderColor: COLORS.validated.border },
  btnRefuse:   { backgroundColor: COLORS.refused.bg,   borderWidth: 0.5, borderColor: COLORS.refused.border },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primaryLight, borderWidth: 0.5, borderColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.sm, marginBottom: SPACING.md },
  addBtnText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark },
  roomRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.md },
  roomIcon: { width: 40, height: 40, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  roomName: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  roomMeta: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  toggleBtn: { borderWidth: 0.5, borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  toggleText: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.medium },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  modalCard:    { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl, width: '100%', maxWidth: 360 },
  modalTitle:   { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, marginBottom: SPACING.md },
  modalInput:   { borderWidth: 0.5, borderColor: COLORS.borderStrong, borderRadius: RADIUS.md, padding: SPACING.md, minHeight: 80, textAlignVertical: 'top', marginBottom: SPACING.md, fontSize: FONTS.sizes.sm },
  modalActions: { flexDirection: 'row', gap: SPACING.sm },
  modalCancel:  { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md, borderWidth: 0.5, borderColor: COLORS.borderStrong, alignItems: 'center' },
  modalConfirm: { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: COLORS.refused.bg, borderWidth: 0.5, borderColor: COLORS.refused.border, alignItems: 'center' },
  modalConfirmGreen: { backgroundColor: COLORS.validated.bg, borderColor: COLORS.validated.border },
  label: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: 4 },
  input: { borderWidth: 0.5, borderColor: COLORS.borderStrong, borderRadius: RADIUS.md, padding: SPACING.sm, fontSize: FONTS.sizes.sm },
})
