import { useState, useCallback } from 'react'
import { ScrollView, View, Text, TouchableOpacity, TextInput, Modal, StyleSheet, RefreshControl } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useQueryClient } from '@tanstack/react-query'
import { usePendingBookings, useBookings, useBookingActions, useProfileName } from '@/hooks/useBookings'
import { useRooms } from '@/hooks/useRooms'
import { BookingCard } from '@/components/booking/BookingCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { Booking } from '@/types'

type Tab = 'pending' | 'all'

function PendingCard({
  booking, rooms, onValidate, onRefuse, onPress,
}: {
  booking:    Booking
  rooms:      ReturnType<typeof useRooms>
  onValidate: (id: string) => void
  onRefuse:   (id: string) => void
  onPress:    (id: string) => void
}) {
  const { t }         = useTranslation()
  const requesterName = useProfileName(booking.requestedBy)
  const roomName      = rooms.find((r) => r.id === booking.roomId)?.name ?? booking.roomId

  return (
    <TouchableOpacity style={styles.pendingCard} onPress={() => onPress(booking.id)} activeOpacity={0.85}>
      <View style={styles.pendingHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.pendingRoom}>{roomName}</Text>
          <Text style={styles.pendingMeta}>{booking.date} · {booking.startTime}–{booking.endTime}</Text>
        </View>
        <StatusBadge status={booking.status} small />
      </View>
      <Text style={styles.pendingPurpose}>{booking.purpose}</Text>
      <Text style={styles.pendingAssoc}>{booking.association} · {booking.contactName}</Text>
      {requesterName && (
        <View style={styles.requesterRow}>
          <Ionicons name="person-circle-outline" size={13} color={COLORS.primary} />
          <Text style={styles.requesterName}>{requesterName}</Text>
        </View>
      )}
      {booking.notes ? <Text style={styles.pendingNotes}>{booking.notes}</Text> : null}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.btn, styles.btnValidate]}
          onPress={(e) => { e.stopPropagation?.(); onValidate(booking.id) }}
        >
          <Ionicons name="checkmark" size={16} color={COLORS.validated.text} />
          <Text style={[styles.btnText, { color: COLORS.validated.text }]}>{t('admin.validate')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnRefuse]}
          onPress={(e) => { e.stopPropagation?.(); onRefuse(booking.id) }}
        >
          <Ionicons name="close" size={16} color={COLORS.refused.text} />
          <Text style={[styles.btnText, { color: COLORS.refused.text }]}>{t('admin.refuse')}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )
}

export default function AdminBookingsScreen() {
  const { t }   = useTranslation()
  const router  = useRouter()
  const qc      = useQueryClient()
  const [tab,         setTab]         = useState<Tab>('pending')
  const [refuseId,    setRefuseId]    = useState<string | null>(null)
  const [refuseReason,setRefuseReason]= useState('')
  const [refreshing,  setRefreshing]  = useState(false)

  const pending   = usePendingBookings()
  const allBooks  = useBookings()
  const rooms     = useRooms()
  const { validate, refuse } = useBookingActions()

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await qc.invalidateQueries({ queryKey: ['bookings'] })
    setRefreshing(false)
  }, [qc])

  const confirmRefuse = () => {
    if (!refuseId) return
    refuse(refuseId, refuseReason)
    setRefuseId(null)
    setRefuseReason('')
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} colors={[COLORS.primary]} />}
    >
      {/* Tab bar */}
      <View style={styles.tabBar}>
        {([
          { id: 'pending', label: `${t('admin.pending').split(' ')[0]} (${pending.length})` },
          { id: 'all',     label: t('admin.allBookings').split(' ')[0] },
        ] as Array<{ id: Tab; label: string }>).map((tb) => (
          <TouchableOpacity
            key={tb.id}
            onPress={() => setTab(tb.id)}
            style={[styles.tabItem, tab === tb.id && styles.tabItemActive]}
          >
            <Text style={[styles.tabLabel, tab === tb.id && styles.tabLabelActive]}>{tb.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Demandes en attente */}
      {tab === 'pending' && (
        pending.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle-outline" size={40} color={COLORS.primary} />
            <Text style={styles.emptyText}>{t('admin.noPending')}</Text>
          </View>
        ) : pending.map((b) => (
          <PendingCard
            key={b.id}
            booking={b}
            rooms={rooms}
            onValidate={validate}
            onRefuse={(id) => setRefuseId(id)}
            onPress={(id) => router.push(`/booking/detail/${id}`)}
          />
        ))
      )}

      {/* Toutes les réservations */}
      {tab === 'all' && allBooks.map((b) => (
        <BookingCard
          key={b.id}
          booking={b}
          showRequester
          onPress={() => router.push(`/booking/detail/${b.id}`)}
        />
      ))}

      {/* Modal refus */}
      <Modal visible={!!refuseId} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{t('admin.refuseModal')}</Text>
            <TextInput
              value={refuseReason}
              onChangeText={setRefuseReason}
              placeholder="Motif du refus..."
              multiline
              style={styles.modalInput}
              placeholderTextColor={COLORS.textHint}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setRefuseId(null)}>
                <Text style={{ fontSize: FONTS.sizes.sm }}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={confirmRefuse}>
                <Text style={[styles.btnText, { color: COLORS.refused.text }]}>{t('admin.refuse')}</Text>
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

  tabBar:       { flexDirection: 'row', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: 3, marginBottom: SPACING.md, gap: 2 },
  tabItem:      { flex: 1, alignItems: 'center', padding: SPACING.sm, borderRadius: RADIUS.md },
  tabItemActive:{ backgroundColor: COLORS.surface },
  tabLabel:     { fontSize: FONTS.sizes.sm, color: COLORS.textHint },
  tabLabelActive:{ color: COLORS.text, fontWeight: FONTS.weights.semibold },

  empty:     { alignItems: 'center', paddingVertical: SPACING.xxl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textHint },

  pendingCard:   { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.sm },
  pendingHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.sm, gap: SPACING.sm },
  pendingRoom:   { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  pendingMeta:   { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  pendingPurpose:{ fontSize: FONTS.sizes.sm, color: COLORS.text, marginBottom: 3 },
  pendingAssoc:  { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginBottom: 3 },
  pendingNotes:  { fontSize: FONTS.sizes.xs, color: COLORS.textHint, fontStyle: 'italic', marginBottom: 3 },
  requesterRow:  { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 },
  requesterName: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: FONTS.weights.medium },

  actions:     { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  btn:         { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SPACING.sm, borderRadius: RADIUS.md, gap: 4 },
  btnText:     { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold },
  btnValidate: { backgroundColor: COLORS.validated.bg, borderWidth: 0.5, borderColor: COLORS.validated.border },
  btnRefuse:   { backgroundColor: COLORS.refused.bg,   borderWidth: 0.5, borderColor: COLORS.refused.border },

  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  modal:        { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl, width: '100%', maxWidth: 360 },
  modalTitle:   { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, marginBottom: SPACING.md },
  modalInput:   { borderWidth: 0.5, borderColor: COLORS.borderStrong, borderRadius: RADIUS.md, padding: SPACING.md, minHeight: 80, textAlignVertical: 'top', marginBottom: SPACING.md, fontSize: FONTS.sizes.sm },
  modalActions: { flexDirection: 'row', gap: SPACING.sm },
  cancelBtn:    { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md, borderWidth: 0.5, borderColor: COLORS.borderStrong, alignItems: 'center' },
  confirmBtn:   { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: COLORS.refused.bg, borderWidth: 0.5, borderColor: COLORS.refused.border, alignItems: 'center' },
})
