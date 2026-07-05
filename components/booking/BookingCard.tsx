import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useRoom } from '@/hooks/useRooms'
import { useProfileName } from '@/hooks/useBookings'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { Booking } from '@/types'

interface Props {
  booking: Booking
  compact?: boolean
  showRequester?: boolean
  onPress?: () => void
}

export function BookingCard({ booking, compact, showRequester, onPress }: Props) {
  const room          = useRoom(booking.roomId)
  const requesterName = useProfileName(showRequester ? booking.requestedBy : undefined)

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={styles.card}
    >
      {/* Nom de la salle */}
      {room && (
        <View style={[styles.roomRow, { borderLeftColor: room.color }]}>
          <Ionicons name="location-outline" size={11} color={room.color} />
          <Text style={[styles.roomName, { color: room.color }]} numberOfLines={1}>
            {room.name}
          </Text>
        </View>
      )}

      <View style={styles.row}>
        <View style={styles.content}>
          <Text style={styles.purpose} numberOfLines={1}>{booking.purpose}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            {booking.date} · {booking.startTime}–{booking.endTime}
          </Text>
          {!compact && (
            <Text style={styles.assoc} numberOfLines={1}>{booking.association}</Text>
          )}
          {showRequester && requesterName && (
            <View style={styles.requesterRow}>
              <Ionicons name="person-circle-outline" size={12} color={COLORS.primary} />
              <Text style={styles.requester} numberOfLines={1}>{requesterName}</Text>
            </View>
          )}
        </View>
        <StatusBadge status={booking.status} small />
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderLeftWidth: 2,
    paddingLeft: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  roomName: {
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.semibold,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  content: {
    flex: 1,
  },
  purpose: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.text,
    marginBottom: 2,
  },
  meta: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
  },
  assoc: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textHint,
    marginTop: 2,
  },
  requesterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 3,
  },
  requester: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.primary,
    fontWeight: FONTS.weights.medium,
  },
})
