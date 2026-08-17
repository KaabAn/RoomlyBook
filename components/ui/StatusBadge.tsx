import { View, Text, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTranslation } from 'react-i18next'
import { STATUS_CONFIG, FONTS, RADIUS } from '@/constants'
import type { BookingStatus } from '@/types'

interface Props { status: BookingStatus; small?: boolean }

export function StatusBadge({ status, small }: Props) {
  const { t } = useTranslation()
  const cfg = STATUS_CONFIG[status]
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.border }, small && styles.small]}>
      <Ionicons name={cfg.icon as any} size={small ? 10 : 12} color={cfg.text} />
      <Text style={[styles.text, { color: cfg.text }, small && styles.smallText]}>{t(cfg.labelKey)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  text: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.semibold },
  small: { paddingHorizontal: 8, paddingVertical: 3 },
  smallText: { fontSize: 10 },
})
