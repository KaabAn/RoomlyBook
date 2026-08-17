import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useRoom } from '@/hooks/useRooms'
import { useProfileName } from '@/hooks/useBookings'
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '@/constants'
import type { Booking } from '@/types'

interface Props { booking: Booking; compact?: boolean; showRequester?: boolean; onPress?: () => void }

export function BookingCard({ booking, compact, showRequester, onPress }: Props) {
  const room = useRoom(booking.roomId)
  const requesterName = useProfileName(showRequester ? booking.requestedBy : undefined)
  const accent = room?.color || COLORS.primary
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.85 : 1} style={styles.card}>
      <View style={[styles.thumb, { backgroundColor: accent + '18' }]}><Ionicons name="business" size={22} color={accent} /></View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.roomName} numberOfLines={1}>{room?.name || booking.purpose}</Text>
          <StatusBadge status={booking.status} small />
        </View>
        <Text style={styles.purpose} numberOfLines={1}>{booking.purpose}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={12} color={COLORS.textMuted} />
          <Text style={styles.meta}>{booking.date}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.meta}>{booking.startTime} - {booking.endTime}</Text>
        </View>
        {!compact && <Text style={styles.assoc} numberOfLines={1}>{booking.association}</Text>}
        {showRequester && requesterName && <Text style={styles.requester} numberOfLines={1}>Demandé par {requesterName}</Text>}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.md, flexDirection: 'row', gap: SPACING.md, ...SHADOW.soft },
  thumb: { width: 58, height: 58, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm },
  roomName: { flex: 1, fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold, color: COLORS.text },
  purpose: { marginTop: 5, fontSize: FONTS.sizes.sm, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  meta: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  dot: { color: COLORS.textHint },
  assoc: { marginTop: 4, fontSize: FONTS.sizes.xs, color: COLORS.textHint },
  requester: { marginTop: 6, fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: FONTS.weights.semibold },
})
