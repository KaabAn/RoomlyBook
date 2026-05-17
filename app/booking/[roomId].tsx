import { useState } from 'react'
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useRoom } from '@/hooks/useRooms'
import { useBookingActions } from '@/hooks/useBookings'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

interface FormState {
  date: string; startTime: string; endTime: string
  purpose: string; association: string
  contactName: string; contactPhone: string; contactEmail: string
  notes: string
}

const INITIAL: FormState = {
  date: '2026-05-22', startTime: '14:00', endTime: '17:00',
  purpose: '', association: '', contactName: '', contactPhone: '', contactEmail: '', notes: '',
}

export default function BookingFormScreen() {
  const { t }      = useTranslation()
  const router     = useRouter()
  const { roomId } = useLocalSearchParams<{ roomId: string }>()
  const room       = useRoom(roomId)
  const { submit } = useBookingActions()
  const [form, setForm] = useState<FormState>(INITIAL)
  const [done, setDone] = useState(false)

  const setF = (k: keyof FormState, v: string) => setForm((p) => ({ ...p, [k]: v }))
  const isValid = form.purpose && form.association && form.contactName

  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitting(true)
    try {
      await submit({
        roomId: roomId!,
        date: form.date, startTime: form.startTime, endTime: form.endTime,
        purpose: form.purpose, association: form.association,
        contactName: form.contactName, contactPhone: form.contactPhone,
        contactEmail: form.contactEmail, notes: form.notes,
      })
      setDone(true)
    } catch (e: any) {
      Alert.alert('Erreur', e.message === 'conflict' ? t('booking.conflictError') : t('common.error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return (
    <View style={styles.successScreen}>
      <View style={styles.successIcon}>
        <Ionicons name="checkmark" size={40} color={COLORS.primary} />
      </View>
      <Text style={styles.successTitle}>{t('booking.success')}</Text>
      <Text style={styles.successSub}>{t('booking.successSub')}</Text>
      <TouchableOpacity style={styles.successBtn} onPress={() => router.replace('/user/tabs/bookings')}>
        <Text style={styles.successBtnText}>{t('booking.goToMyBookings')}</Text>
      </TouchableOpacity>
    </View>
  )

  const fields: Array<{ label: string; key: keyof FormState; type?: string; placeholder?: string; required?: boolean }> = [
    { label: t('booking.date'),        key: 'date',        required: true },
    { label: t('booking.startTime'),   key: 'startTime',   required: true },
    { label: t('booking.endTime'),     key: 'endTime',     required: true },
    { label: t('booking.purpose'),     key: 'purpose',     placeholder: t('booking.purposePlaceholder'), required: true },
    { label: t('booking.association'), key: 'association', placeholder: t('booking.assocPlaceholder'),  required: true },
    { label: t('booking.contactName'), key: 'contactName', required: true },
    { label: t('booking.contactPhone'),key: 'contactPhone',type: 'phone-pad' },
    { label: t('booking.contactEmail'),key: 'contactEmail',type: 'email-address' },
  ]

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Salle sélectionnée */}
      {room && (
        <View style={[styles.roomBanner, { backgroundColor: room.color + '15', borderColor: room.color + '44' }]}>
          <Ionicons name="business-outline" size={20} color={room.color} />
          <Text style={[styles.roomBannerText, { color: room.color }]}>{room.name}</Text>
        </View>
      )}

      {fields.map((f) => (
        <View key={f.key} style={styles.field}>
          <Text style={styles.label}>
            {f.label}{f.required && <Text style={{ color: COLORS.refused.text }}> *</Text>}
          </Text>
          <TextInput
            value={form[f.key]}
            onChangeText={(v) => setF(f.key, v)}
            placeholder={f.placeholder}
            keyboardType={f.type as any}
            style={styles.input}
            placeholderTextColor={COLORS.textHint}
          />
        </View>
      ))}

      <View style={styles.field}>
        <Text style={styles.label}>{t('booking.notes')}</Text>
        <TextInput
          value={form.notes}
          onChangeText={(v) => setF('notes', v)}
          placeholder={t('booking.notesPlaceholder')}
          multiline
          style={[styles.input, styles.textarea]}
          placeholderTextColor={COLORS.textHint}
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        onPress={handleSubmit}
        disabled={!isValid || submitting}
        style={[styles.submitBtn, (!isValid || submitting) && styles.submitBtnDisabled]}
      >
        <Ionicons name="send-outline" size={18} color="#fff" />
        <Text style={styles.submitText}>{submitting ? t('booking.submitting') : t('booking.submit')}</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  roomBanner: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    borderWidth: 0.5, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg,
  },
  roomBannerText: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },
  field:  { marginBottom: SPACING.md },
  label:  { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: 4 },
  input:  {
    backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONTS.sizes.sm, color: COLORS.text,
  },
  textarea: { minHeight: 72 },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    padding: SPACING.md, gap: SPACING.sm, marginTop: SPACING.sm,
  },
  submitBtnDisabled: { backgroundColor: COLORS.textHint },
  submitText: { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },
  successScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, backgroundColor: COLORS.background },
  successIcon:   { width: 80, height: 80, backgroundColor: COLORS.primaryLight, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
  successTitle:  { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: SPACING.sm, textAlign: 'center' },
  successSub:    { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, textAlign: 'center', marginBottom: SPACING.xl },
  successBtn:    { backgroundColor: COLORS.primaryLight, borderWidth: 0.5, borderColor: COLORS.primary, borderRadius: RADIUS.md, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  successBtnText:{ fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.primaryDark },
})
