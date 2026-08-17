import { useState } from 'react'
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useRoom } from '@/hooks/useRooms'
import { useBookingActions, useValidatedConflicts } from '@/hooks/useBookings'
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '@/constants'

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

const DATE_OPTIONS = ['2026-05-22', '2026-05-23', '2026-05-24', '2026-05-25']
const START_OPTIONS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']
const END_OPTIONS = ['10:00', '11:00', '12:00', '15:00', '16:00', '17:00', '18:00']

export default function BookingFormScreen() {
  const { t }      = useTranslation()
  const router     = useRouter()
  const { roomId } = useLocalSearchParams<{ roomId: string }>()
  const room       = useRoom(roomId)
  const { submit } = useBookingActions()
  const [form, setForm]         = useState<FormState>(INITIAL)
  const [done, setDone]         = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const setF = (k: keyof FormState, v: string) => setForm((p) => ({ ...p, [k]: v }))

  const conflicts  = useValidatedConflicts(roomId, form.date, form.startTime, form.endTime)
  const hasConflict = conflicts.length > 0
  const isValid = !!(form.purpose && form.association && form.contactName && !hasConflict)

  const handleSubmit = async () => {
    if (submitting || !isValid) return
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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>RoomlyBook</Text>
          <Text style={styles.title}>Nouvelle réservation</Text>
        </View>
      </View>

      <View style={styles.stepper}>
        <Step active done label="Salle" />
        <Step active label="Date" />
        <Step label="Infos" />
        <Step label="Envoi" last />
      </View>

      {room && (
        <View style={styles.roomCard}>
          <View style={[styles.roomImage, { backgroundColor: (room.color || COLORS.primary) + '18' }]}>
            <Ionicons name="business-outline" size={28} color={room.color || COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.roomLabel}>Salle sélectionnée</Text>
            <Text style={styles.roomName}>{room.name}</Text>
            <Text style={styles.roomMeta}>{room.capacity} {t('rooms.persons')} · {t('rooms.floor')} {room.floor}</Text>
          </View>
          <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
        </View>
      )}

      <View style={styles.sectionCard}>
        <SectionHeader icon="calendar-outline" title="Date et créneau" subtitle="Choisis le moment de réservation" />
        <Text style={styles.label}>{t('booking.date')}</Text>
        <View style={styles.chipGrid}>
          {DATE_OPTIONS.map((date) => <Chip key={date} label={formatDate(date)} selected={form.date === date} onPress={() => setF('date', date)} />)}
        </View>

        <Text style={styles.label}>{t('booking.startTime')}</Text>
        <View style={styles.chipGrid}>
          {START_OPTIONS.map((time) => <Chip key={time} label={time} selected={form.startTime === time} onPress={() => setF('startTime', time)} />)}
        </View>

        <Text style={styles.label}>{t('booking.endTime')}</Text>
        <View style={styles.chipGrid}>
          {END_OPTIONS.map((time) => <Chip key={time} label={time} selected={form.endTime === time} onPress={() => setF('endTime', time)} />)}
        </View>
      </View>

      {hasConflict && (
        <View style={styles.conflictBanner}>
          <Ionicons name="warning-outline" size={20} color="#92400E" />
          <View style={{ flex: 1 }}>
            <Text style={styles.conflictTitle}>{t('booking.slotConflictTitle')}</Text>
            <Text style={styles.conflictText}>{t('booking.slotConflictSub')}</Text>
            {conflicts.map((c) => (
              <Text key={c.id} style={styles.conflictItem}>· {c.association} {c.start_time}–{c.end_time}</Text>
            ))}
          </View>
        </View>
      )}

      <View style={styles.sectionCard}>
        <SectionHeader icon="document-text-outline" title="Détails de la demande" subtitle="Les champs marqués * sont obligatoires" />
        <Input label={t('booking.purpose')} required value={form.purpose} onChangeText={(v) => setF('purpose', v)} placeholder={t('booking.purposePlaceholder')} />
        <Input label={t('booking.association')} required value={form.association} onChangeText={(v) => setF('association', v)} placeholder={t('booking.assocPlaceholder')} />
      </View>

      <View style={styles.sectionCard}>
        <SectionHeader icon="person-outline" title="Contact" subtitle="Informations pour confirmer la réservation" />
        <Input label={t('booking.contactName')} required value={form.contactName} onChangeText={(v) => setF('contactName', v)} />
        <Input label={t('booking.contactPhone')} value={form.contactPhone} onChangeText={(v) => setF('contactPhone', v)} keyboardType="phone-pad" />
        <Input label={t('booking.contactEmail')} value={form.contactEmail} onChangeText={(v) => setF('contactEmail', v)} keyboardType="email-address" />
        <Input label={t('booking.notes')} value={form.notes} onChangeText={(v) => setF('notes', v)} placeholder={t('booking.notesPlaceholder')} multiline />
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Résumé</Text>
        <Text style={styles.summaryLine}>{formatDate(form.date)} · {form.startTime}–{form.endTime}</Text>
        <Text style={styles.summaryLine}>{room?.name || 'Salle'}{form.association ? ` · ${form.association}` : ''}</Text>
      </View>

      <TouchableOpacity onPress={handleSubmit} disabled={!isValid || submitting} style={[styles.submitBtn, (!isValid || submitting) && styles.submitBtnDisabled]}>
        <Text style={styles.submitText}>{submitting ? t('booking.submitting') : t('booking.submit')}</Text>
        <Ionicons name="arrow-forward" size={18} color="#fff" />
      </TouchableOpacity>
    </ScrollView>
  )
}

function formatDate(date: string) {
  const d = new Date(date + 'T00:00:00')
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
}

function Step({ active, done, label, last }: { active?: boolean; done?: boolean; label: string; last?: boolean }) {
  return <View style={[styles.stepWrap, last && { flex: 0 }]}>
    <View style={[styles.stepCircle, active && styles.stepCircleActive]}>{done ? <Ionicons name="checkmark" size={13} color="#fff" /> : <Text style={[styles.stepNumber, active && styles.stepNumberActive]}>{label[0]}</Text>}</View>
    {!last && <View style={[styles.stepLine, active && styles.stepLineActive]} />}
  </View>
}

function SectionHeader({ icon, title, subtitle }: { icon: any; title: string; subtitle: string }) {
  return <View style={styles.sectionHeader}>
    <View style={styles.sectionIcon}><Ionicons name={icon} size={18} color={COLORS.primary} /></View>
    <View style={{ flex: 1 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSub}>{subtitle}</Text>
    </View>
  </View>
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={[styles.chip, selected && styles.chipSelected]}>
    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
  </TouchableOpacity>
}

function Input(props: any) {
  const { label, required, multiline, ...rest } = props
  return <View style={styles.field}>
    <Text style={styles.label}>{label}{required && <Text style={styles.required}> *</Text>}</Text>
    <TextInput {...rest} multiline={multiline} placeholderTextColor={COLORS.textHint} textAlignVertical={multiline ? 'top' : 'center'} style={[styles.input, multiline && styles.textarea]} />
  </View>
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.lg },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  kicker: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: FONTS.weights.bold, marginBottom: 2 },
  title: { fontSize: FONTS.sizes.xl, color: COLORS.text, fontWeight: FONTS.weights.bold },
  stepper: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.lg, paddingHorizontal: SPACING.sm },
  stepWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  stepCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.borderStrong, alignItems: 'center', justifyContent: 'center' },
  stepCircleActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNumber: { fontSize: 11, fontWeight: FONTS.weights.bold, color: COLORS.textHint },
  stepNumberActive: { color: '#fff' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.borderStrong, marginHorizontal: 6, borderRadius: 99 },
  stepLineActive: { backgroundColor: COLORS.primaryMuted },
  roomCard: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.xl, padding: SPACING.md, marginBottom: SPACING.md, ...SHADOW.soft },
  roomImage: { width: 62, height: 62, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  roomLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textHint, marginBottom: 3 },
  roomName: { fontSize: FONTS.sizes.md, color: COLORS.text, fontWeight: FONTS.weights.bold },
  roomMeta: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: 3 },
  sectionCard: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, ...SHADOW.soft },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.lg },
  sectionIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: FONTS.sizes.md, color: COLORS.text, fontWeight: FONTS.weights.bold },
  sectionSub: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: 2 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.md },
  chip: { minWidth: 72, alignItems: 'center', justifyContent: 'center', paddingVertical: 11, paddingHorizontal: SPACING.md, borderRadius: RADIUS.md, backgroundColor: COLORS.surfaceAlt, borderWidth: 1, borderColor: COLORS.border },
  chipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, fontWeight: FONTS.weights.semibold },
  chipTextSelected: { color: '#fff' },
  field: { marginBottom: SPACING.md },
  label: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: 7, fontWeight: FONTS.weights.semibold },
  required: { color: COLORS.refused.text },
  input: { backgroundColor: COLORS.surfaceAlt, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 13, fontSize: FONTS.sizes.sm, color: COLORS.text },
  textarea: { minHeight: 96 },
  conflictBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#F2C66D', borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md },
  conflictTitle: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.bold, color: '#92400E', marginBottom: 2 },
  conflictText:  { fontSize: FONTS.sizes.xs, color: '#92400E' },
  conflictItem:  { fontSize: FONTS.sizes.xs, color: '#92400E', marginTop: 3 },
  summaryCard: { backgroundColor: COLORS.primaryLight, borderWidth: 1, borderColor: COLORS.primaryMuted, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md },
  summaryTitle: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.bold, color: COLORS.primaryDark, marginBottom: 6 },
  summaryLine: { fontSize: FONTS.sizes.sm, color: COLORS.primaryDark, marginTop: 2 },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.lg, gap: SPACING.sm, ...SHADOW.card },
  submitBtnDisabled: { backgroundColor: COLORS.textHint, shadowOpacity: 0 },
  submitText: { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold },
  successScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, backgroundColor: COLORS.background },
  successIcon:   { width: 80, height: 80, backgroundColor: COLORS.primaryLight, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
  successTitle:  { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: SPACING.sm, textAlign: 'center' },
  successSub:    { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, textAlign: 'center', marginBottom: SPACING.xl },
  successBtn:    { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  successBtnText:{ fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: '#fff' },
})
