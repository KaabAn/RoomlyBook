import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTranslation } from 'react-i18next'
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '@/constants'
import type { Room } from '@/types'

interface Props { room: Room; onPress: () => void; featured?: boolean }

export function RoomCard({ room, onPress, featured }: Props) {
  const { t } = useTranslation()
  const accent = room.color || COLORS.primary
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.card, featured && styles.featured, !room.isOpen && styles.closed]}>
      <View style={[styles.photo, { backgroundColor: accent + '22' }]}>
        <View style={[styles.photoInner, { backgroundColor: accent + '16' }]}>
          <Ionicons name="business" size={featured ? 34 : 26} color={accent} />
        </View>
        <View style={[styles.availability, { backgroundColor: room.isOpen ? COLORS.validated.bg : COLORS.surfaceAlt }]}> 
          <Text style={[styles.availabilityText, { color: room.isOpen ? COLORS.validated.text : COLORS.textMuted }]}>{room.isOpen ? t('rooms.available') : t('rooms.unavailable')}</Text>
        </View>
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>{room.name}</Text>
          <Ionicons name="bookmark-outline" size={18} color={COLORS.textHint} />
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="people-outline" size={13} color={COLORS.textMuted} />
          <Text style={styles.meta}>{room.capacity} {t('rooms.persons')}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.meta}>{t('rooms.floor')} {room.floor}</Text>
        </View>
        {!!room.equipment?.length && <Text style={styles.equipment} numberOfLines={1}>{room.equipment.slice(0, 3).join(' · ')}</Text>}
        <View style={styles.footer}>
          <View style={styles.detailPill}>
            <Ionicons name="calendar-outline" size={13} color={COLORS.primary} />
            <Text style={styles.detailPillText}>{room.isOpen ? 'Réserver' : 'Indisponible'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.sm, marginBottom: SPACING.md, flexDirection: 'row', gap: SPACING.md, ...SHADOW.soft },
  featured: { flexDirection: 'column', width: 250, marginRight: SPACING.md },
  closed: { opacity: 0.62 },
  photo: { width: 92, height: 92, borderRadius: RADIUS.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  photoInner: { width: '74%', height: '58%', borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  availability: { position: 'absolute', right: 6, bottom: 6, borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3 },
  availabilityText: { fontSize: 10, fontWeight: FONTS.weights.semibold },
  content: { flex: 1, paddingVertical: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm },
  name: { flex: 1, fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold, color: COLORS.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7 },
  meta: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  dot: { color: COLORS.textHint, fontSize: FONTS.sizes.xs },
  equipment: { marginTop: 7, fontSize: FONTS.sizes.xs, color: COLORS.textHint },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: SPACING.sm },
  detailPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 6 },
  detailPillText: { fontSize: FONTS.sizes.xs, color: COLORS.primaryDark, fontWeight: FONTS.weights.bold },
})
