import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, TextInput, Modal, StyleSheet } from 'react-native'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useRooms, useRoomActions } from '@/hooks/useRooms'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

export default function AdminRoomsScreen() {
  const { t }  = useTranslation()
  const rooms  = useRooms()
  const { addRoom, toggleRoomOpen, deleteRoom } = useRoomActions()

  const [showAdd, setShowAdd] = useState(false)
  const [newRoom, setNewRoom] = useState({ name: '', capacity: '30', floor: '0', equipment: '', isOpen: true })

  const handleAdd = () => {
    if (!newRoom.name.trim()) return
    addRoom({
      name:      newRoom.name.trim(),
      capacity:  parseInt(newRoom.capacity) || 30,
      floor:     parseInt(newRoom.floor)    || 0,
      isOpen:    newRoom.isOpen,
      equipment: newRoom.equipment.split(',').map((e) => e.trim()).filter(Boolean),
      color:     COLORS.roomColors[rooms.length % COLORS.roomColors.length],
    })
    setShowAdd(false)
    setNewRoom({ name: '', capacity: '30', floor: '0', equipment: '', isOpen: true })
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Bouton ajouter */}
      <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
        <Ionicons name="add" size={18} color={COLORS.primaryDark} />
        <Text style={styles.addBtnText}>{t('admin.addRoom')}</Text>
      </TouchableOpacity>

      {/* Liste des salles */}
      {rooms.map((room) => (
        <View key={room.id} style={styles.row}>
          <View style={[styles.roomIcon, { backgroundColor: room.color + '22' }]}>
            <Ionicons name="business-outline" size={20} color={room.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.roomName} numberOfLines={1}>{room.name}</Text>
            <Text style={styles.roomMeta}>{room.capacity} pers. · Étage {room.floor}</Text>
            {room.equipment.length > 0 && (
              <Text style={styles.roomEquip} numberOfLines={1}>{room.equipment.join(', ')}</Text>
            )}
          </View>
          <View style={styles.rowActions}>
            <TouchableOpacity
              onPress={() => toggleRoomOpen(room.id, !room.isOpen)}
              style={[styles.toggleBtn, { borderColor: room.isOpen ? COLORS.validated.border : COLORS.borderStrong }]}
            >
              <Text style={[styles.toggleText, { color: room.isOpen ? COLORS.validated.text : COLORS.textMuted }]}>
                {room.isOpen ? t('admin.closeRoom') : t('admin.openRoom')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteRoom(room.id)} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={16} color={COLORS.refused.text} />
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {rooms.length === 0 && (
        <View style={styles.empty}>
          <Ionicons name="business-outline" size={40} color={COLORS.textHint} />
          <Text style={styles.emptyText}>{t('planEditor.noRooms')}</Text>
        </View>
      )}

      {/* Modal ajout salle */}
      <Modal visible={showAdd} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{t('admin.addRoom')}</Text>
            {[
              { label: t('roomForm.name'),     key: 'name',     ph: t('roomForm.namePlaceholder'), kb: 'default' },
              { label: t('roomForm.capacity'), key: 'capacity', ph: '30',                          kb: 'numeric' },
              { label: t('roomForm.floor'),    key: 'floor',    ph: '0',                           kb: 'numeric' },
              { label: t('roomForm.equipment'),key: 'equipment',ph: t('roomForm.equipPlaceholder'),kb: 'default' },
            ].map((f) => (
              <View key={f.key} style={{ marginBottom: SPACING.sm }}>
                <Text style={styles.label}>{f.label}</Text>
                <TextInput
                  value={newRoom[f.key as keyof typeof newRoom] as string}
                  onChangeText={(v) => setNewRoom((p) => ({ ...p, [f.key]: v }))}
                  placeholder={f.ph}
                  keyboardType={f.kb as any}
                  placeholderTextColor={COLORS.textHint}
                  style={styles.input}
                />
              </View>
            ))}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={{ fontSize: FONTS.sizes.sm }}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, !newRoom.name.trim() && { opacity: 0.4 }]}
                onPress={handleAdd}
                disabled={!newRoom.name.trim()}
              >
                <Text style={{ color: COLORS.validated.text, fontWeight: FONTS.weights.semibold, fontSize: FONTS.sizes.sm }}>
                  {t('roomForm.add')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },

  addBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primaryLight, borderWidth: 0.5, borderColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.sm, marginBottom: SPACING.md },
  addBtnText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark },

  row:        { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.md },
  roomIcon:   { width: 40, height: 40, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  roomName:   { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  roomMeta:   { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  roomEquip:  { fontSize: FONTS.sizes.xs, color: COLORS.textHint },
  rowActions: { alignItems: 'flex-end', gap: SPACING.sm },
  toggleBtn:  { borderWidth: 0.5, borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  toggleText: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.medium },
  deleteBtn:  { padding: 4 },

  empty:     { alignItems: 'center', paddingVertical: SPACING.xxl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textHint },

  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  modal:        { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl, width: '100%', maxWidth: 360 },
  modalTitle:   { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, marginBottom: SPACING.md },
  label:        { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: 4 },
  input:        { borderWidth: 0.5, borderColor: COLORS.borderStrong, borderRadius: RADIUS.md, padding: SPACING.sm, fontSize: FONTS.sizes.sm, color: COLORS.text },
  modalActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  cancelBtn:    { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md, borderWidth: 0.5, borderColor: COLORS.borderStrong, alignItems: 'center' },
  confirmBtn:   { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: COLORS.validated.bg, borderWidth: 0.5, borderColor: COLORS.validated.border, alignItems: 'center' },
})
