import { ScrollView, View, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { useAppStore } from '@/store'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { STATUS_CONFIG, COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { DbBooking } from '@/lib/database.types'
import type { Booking, BookingStatus } from '@/types'

function mapBooking(r: DbBooking): Booking {
  return {
    id:            r.id,
    institutionId: r.institution_id,
    roomId:        r.room_id,
    date:          r.date,
    startTime:     r.start_time,
    endTime:       r.end_time,
    purpose:       r.purpose,
    association:   r.association,
    contactName:   r.contact_name,
    contactPhone:  r.contact_phone ?? undefined,
    contactEmail:  r.contact_email ?? undefined,
    notes:         r.notes ?? undefined,
    status:        r.status as BookingStatus,
    refuseReason:  r.refuse_reason ?? undefined,
    requestedBy:   r.requested_by ?? undefined,
    validatedBy:   r.validated_by ?? undefined,
    reminderSent:  r.reminder_sent,
    createdAt:     r.created_at,
    updatedAt:     r.updated_at,
  }
}

export default function BookingDetailScreen() {
  const { t }  = useTranslation()
  const { id } = useLocalSearchParams<{ id: string }>()

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', id!)
        .single()
      if (error) throw error
      return mapBooking(data as DbBooking)
    },
    enabled: !!id,
  })

  const isAdmin = useAppStore((s) => s.memberRole) === 'admin'

  const { data: validatorName } = useQuery({
    queryKey: ['profile-name', booking?.validatedBy],
    queryFn: async () => {
      const { data } = await supabase
        .rpc('get_profile_name', { p_user_id: booking!.validatedBy! })
      return data as string | null
    },
    enabled: !!booking?.validatedBy,
  })

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.primary} />
      </View>
    )
  }

  if (!booking) return null

  const cfg = STATUS_CONFIG[booking.status]

  const rows: Array<{ label: string; value: string | undefined; icon: keyof typeof Ionicons.glyphMap }> = [
    { label: t('detail.date'),        value: new Date(booking.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), icon: 'calendar-outline' },
    { label: t('detail.time'),        value: `${booking.startTime} – ${booking.endTime}`, icon: 'time-outline' },
    { label: t('detail.purpose'),     value: booking.purpose,      icon: 'document-text-outline' },
    { label: t('detail.association'), value: booking.association,  icon: 'people-circle-outline' },
    { label: t('detail.contact'),     value: booking.contactName,  icon: 'person-outline' },
    ...(booking.contactPhone ? [{ label: t('detail.phone'), value: booking.contactPhone, icon: 'call-outline' as keyof typeof Ionicons.glyphMap }] : []),
    ...(booking.contactEmail ? [{ label: t('detail.email'), value: booking.contactEmail, icon: 'mail-outline' as keyof typeof Ionicons.glyphMap }] : []),
    ...(booking.notes        ? [{ label: t('detail.notes'), value: booking.notes, icon: 'reader-outline' as keyof typeof Ionicons.glyphMap }] : []),
  ]

  const hasDecision = booking.status === 'validated' || booking.status === 'refused'

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Statut */}
      <View style={[styles.statusBanner, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
        <Ionicons
          name={booking.status === 'validated' ? 'checkmark-circle-outline' : booking.status === 'refused' ? 'close-circle-outline' : 'time-outline'}
          size={22}
          color={cfg.text}
        />
        <Text style={[styles.statusText, { color: cfg.text }]}>{t(cfg.labelKey)}</Text>
      </View>

      {/* Traçabilité de la décision */}
      {isAdmin ? (
        /* Admin : label + nom + motif complet */
        hasDecision && (
          <View style={[styles.traceCard, { borderColor: cfg.border, backgroundColor: cfg.bg + '88' }]}>
            <Ionicons
              name={booking.status === 'validated' ? 'checkmark-done-outline' : 'close-circle-outline'}
              size={16}
              color={cfg.text}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.traceLabel, { color: cfg.text }]}>
                {booking.status === 'validated' ? t('detail.validatedBy') : t('detail.refusedBy')}
              </Text>
              <Text style={[styles.traceName, { color: cfg.text }]}>
                {validatorName ?? t('profile.noName')}
              </Text>
              {booking.refuseReason && (
                <Text style={[styles.traceReason, { color: cfg.text }]}>
                  "{booking.refuseReason === 'auto_conflict' ? t('booking.autoConflictReason') : booking.refuseReason}"
                </Text>
              )}
            </View>
          </View>
        )
      ) : (
        /* User : uniquement si validée — "Validée" + "par [nom]" */
        booking.status === 'validated' && validatorName && (
          <View style={[styles.traceCard, { borderColor: cfg.border, backgroundColor: cfg.bg + '88' }]}>
            <Ionicons name="checkmark-done-outline" size={16} color={cfg.text} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.traceName, { color: cfg.text }]}>{t('status.validated')}</Text>
              <Text style={[styles.traceLabel, { color: cfg.text }]}>
                {t('common.by')} {validatorName}
              </Text>
            </View>
          </View>
        )
      )}

      {/* Détails */}
      <View style={styles.card}>
        {rows.filter(r => r.value).map((row, i) => (
          <View key={i} style={[styles.row, i < rows.filter(r => r.value).length - 1 && styles.rowBorder]}>
            <Ionicons name={row.icon} size={15} color={COLORS.textHint} style={styles.rowIcon} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>{row.label}</Text>
              <Text style={styles.rowValue}>{row.value}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Date de la demande */}
      <Text style={styles.createdAt}>
        {t('detail.submittedAt')} {new Date(booking.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  center:  { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },

  statusBanner: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    borderWidth: 0.5, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm,
  },
  statusText: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },

  traceCard:  { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm, borderWidth: 0.5, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md },
  traceLabel: { fontSize: FONTS.sizes.xs, opacity: 0.8 },
  traceName:  { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold },
  traceReason:{ fontSize: FONTS.sizes.xs, marginTop: 2, fontStyle: 'italic', opacity: 0.8 },

  card:       { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md },
  row:        { flexDirection: 'row', paddingVertical: SPACING.sm, gap: SPACING.sm },
  rowBorder:  { borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  rowIcon:    { marginTop: 2 },
  rowContent: { flex: 1 },
  rowLabel:   { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginBottom: 2 },
  rowValue:   { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium, color: COLORS.text },

  createdAt: { fontSize: FONTS.sizes.xs, color: COLORS.textHint, textAlign: 'center', marginTop: SPACING.md },
})
