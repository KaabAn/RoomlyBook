import { useState } from 'react'
import {
  ScrollView, View, Text, TextInput, TouchableOpacity,
  Modal, Alert, StyleSheet, ActivityIndicator,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useCreateInstitution } from '@/hooks/useInstitutions'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { OrgType } from '@/types'

interface DraftRoom {
  name: string
  capacity: number
  floor: number
  equipment: string[]
  isOpen: boolean
  color: string
}

const ROOM_COLORS = COLORS.roomColors

function RoomFormModal({
  visible, onClose, onAdd, index,
}: {
  visible: boolean; onClose: () => void
  onAdd: (r: DraftRoom) => void; index: number
}) {
  const { t } = useTranslation()
  const [name,  setName]  = useState('')
  const [cap,   setCap]   = useState('30')
  const [floor, setFloor] = useState('0')
  const [equip, setEquip] = useState('')

  const reset = () => { setName(''); setCap('30'); setFloor('0'); setEquip('') }

  const handleAdd = () => {
    if (!name.trim()) return
    onAdd({
      name:      name.trim(),
      capacity:  parseInt(cap) || 30,
      floor:     parseInt(floor) || 0,
      equipment: equip.split(',').map((e) => e.trim()).filter(Boolean),
      isOpen:    true,
      color:     ROOM_COLORS[index % ROOM_COLORS.length],
    })
    reset(); onClose()
  }

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>{t('onboarding.addRoom')}</Text>
          {[
            { label: t('roomForm.name'),     value: name,  set: setName,  ph: t('roomForm.namePlaceholder'), kb: 'default' },
            { label: t('roomForm.capacity'), value: cap,   set: setCap,   ph: '30', kb: 'numeric' },
            { label: t('roomForm.floor'),    value: floor, set: setFloor, ph: '0',  kb: 'numeric' },
            { label: t('roomForm.equipment'),value: equip, set: setEquip, ph: t('roomForm.equipPlaceholder'), kb: 'default' },
          ].map((f) => (
            <View key={f.label} style={{ marginBottom: SPACING.sm }}>
              <Text style={styles.label}>{f.label}</Text>
              <TextInput value={f.value} onChangeText={f.set} placeholder={f.ph} keyboardType={f.kb as any} placeholderTextColor={COLORS.textHint} style={styles.input} />
            </View>
          ))}
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => { reset(); onClose() }}>
              <Text style={{ fontSize: FONTS.sizes.sm }}>{t('common.cancel')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.confirmBtn, !name.trim() && { opacity: 0.4 }]} onPress={handleAdd} disabled={!name.trim()}>
              <Text style={{ color: COLORS.validated.text, fontWeight: FONTS.weights.semibold, fontSize: FONTS.sizes.sm }}>{t('roomForm.add')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

export default function AddRoomsScreen() {
  const { t }     = useTranslation()
  const router    = useRouter()
  const params    = useLocalSearchParams<{ type: OrgType; name: string; address: string; lat: string; lon: string }>()
  const createMut = useCreateInstitution()

  const [rooms,     setRooms]     = useState<DraftRoom[]>([])
  const [showModal, setShowModal] = useState(false)

  const handleAddRoom = (r: DraftRoom) => setRooms((prev) => [...prev, r])
  const handleRemove  = (i: number) => setRooms((prev) => prev.filter((_, idx) => idx !== i))

  const handleFinish = async () => {
    if (rooms.length === 0) { Alert.alert('', t('onboarding.minRoom')); return }
    try {
      await createMut.mutateAsync({
        inst: {
          type:                params.type ?? 'mosque',
          name:                params.name ?? '',
          address:             params.address ?? '',
          addressLat:          params.lat ? parseFloat(params.lat) : undefined,
          addressLon:          params.lon ? parseFloat(params.lon) : undefined,
          defaultLanguage:     'fr',
          reminderHoursBefore: [24, 2],
        },
        rooms: rooms.map((r) => ({
          name:      r.name,
          capacity:  r.capacity,
          floor:     r.floor,
          equipment: r.equipment,
          isOpen:    r.isOpen,
          color:     r.color,
        })),
      })
      router.replace('/onboarding/pending')
    } catch (e: any) {
      Alert.alert(t('common.error'), e.message ?? t('common.error'))
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.steps}>
        <View style={styles.step}><Text style={[styles.stepNum, { color: COLORS.primary }]}>✓</Text></View>
        <View style={[styles.stepLine, { backgroundColor: COLORS.primary }]} />
        <View style={[styles.step, styles.stepActive]}><Text style={styles.stepNum}>2</Text></View>
      </View>
      <Text style={styles.stepLabel}>{t('onboarding.step2')}</Text>

      <View style={styles.orgBanner}>
        <Ionicons name="business" size={18} color={COLORS.primary} />
        <Text style={styles.orgName} numberOfLines={1}>{params.name}</Text>
      </View>

      <Text style={styles.sub}>{t('onboarding.addRoomsSub')}</Text>

      {rooms.map((r, i) => (
        <View key={i} style={styles.roomRow}>
          <View style={[styles.roomDot, { backgroundColor: r.color }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.roomName}>{r.name}</Text>
            <Text style={styles.roomMeta}>{r.capacity} pers. · Étage {r.floor}</Text>
          </View>
          <TouchableOpacity onPress={() => handleRemove(i)} style={styles.removeBtn}>
            <Ionicons name="trash-outline" size={16} color={COLORS.refused.text} />
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
        <Ionicons name="add" size={18} color={COLORS.primaryDark} />
        <Text style={styles.addBtnText}>{t('onboarding.addRoom')}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.finishBtn, (rooms.length === 0 || createMut.isPending) && styles.finishBtnDisabled]}
        onPress={handleFinish}
        disabled={rooms.length === 0 || createMut.isPending}
      >
        {createMut.isPending
          ? <ActivityIndicator color="#fff" />
          : <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
              <Text style={styles.finishBtnText}>{t('onboarding.finish')}</Text>
            </>
        }
      </TouchableOpacity>

      <RoomFormModal visible={showModal} onClose={() => setShowModal(false)} onAdd={handleAddRoom} index={rooms.length} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },

  steps:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  step:      { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.surfaceAlt, borderWidth: 1, borderColor: COLORS.borderStrong, alignItems: 'center', justifyContent: 'center' },
  stepActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNum:   { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.bold, color: COLORS.surface },
  stepLine:  { flex: 1, height: 1, backgroundColor: COLORS.borderStrong, marginHorizontal: SPACING.sm, maxWidth: 40 },
  stepLabel: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text, textAlign: 'center', marginBottom: SPACING.md },

  orgBanner: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md },
  orgName:   { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark, flex: 1 },
  sub:       { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginBottom: SPACING.md },

  roomRow:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.sm },
  roomDot:  { width: 12, height: 12, borderRadius: 6 },
  roomName: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  roomMeta: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  removeBtn:{ padding: 4 },

  addBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primaryLight, borderWidth: 0.5, borderColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.sm, marginTop: SPACING.sm },
  addBtnText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark },

  finishBtn:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.md, gap: SPACING.sm, marginTop: SPACING.xl },
  finishBtnDisabled: { backgroundColor: COLORS.textHint },
  finishBtnText:     { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },

  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  modal:        { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl, width: '100%', maxWidth: 360 },
  modalTitle:   { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, marginBottom: SPACING.md },
  label:        { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: 4 },
  input:        { borderWidth: 0.5, borderColor: COLORS.borderStrong, borderRadius: RADIUS.md, padding: SPACING.sm, fontSize: FONTS.sizes.sm, color: COLORS.text },
  modalActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  cancelBtn:    { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md, borderWidth: 0.5, borderColor: COLORS.borderStrong, alignItems: 'center' },
  confirmBtn:   { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: COLORS.validated.bg, borderWidth: 0.5, borderColor: COLORS.validated.border, alignItems: 'center' },
})
