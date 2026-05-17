import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTranslation } from 'react-i18next'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { Room } from '@/types'

interface Props {
  room: Room
  onPress: () => void
}

export function RoomCard({ room, onPress }: Props) {
  const { t } = useTranslation()

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.card, !room.isOpen && styles.closed]}
    >
      <View style={[styles.icon, { backgroundColor: room.color + '22' }]}>
        <Ionicons name="business-outline" size={24} color={room.color} />
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{room.name}</Text>
        <Text style={styles.meta}>
          <Ionicons name="people-outline" size={12} /> {room.capacity} {t('rooms.persons')} · {t('rooms.floor')} {room.floor}
        </Text>
      </View>

      <View style={[styles.badge, { backgroundColor: room.isOpen ? COLORS.validated.bg : COLORS.surfaceAlt }]}>
        <Text style={[styles.badgeText, { color: room.isOpen ? COLORS.validated.text : COLORS.textMuted }]}>
          {room.isOpen ? t('rooms.available') : t('rooms.unavailable')}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  closed: { opacity: 0.6 },
  icon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  name: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.text,
    marginBottom: 3,
  },
  meta: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
  },
  badge: {
    borderRadius: RADIUS.sm,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.medium,
  },
})
