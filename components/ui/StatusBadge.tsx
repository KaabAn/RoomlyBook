import { View, Text, StyleSheet } from 'react-native'
import { useTranslation } from 'react-i18next'
import { STATUS_CONFIG } from '@/constants'
import type { BookingStatus } from '@/types'

interface Props {
  status: BookingStatus
  small?: boolean
}

export function StatusBadge({ status, small }: Props) {
  const { t } = useTranslation()
  const cfg = STATUS_CONFIG[status]

  return (
    <View style={[
      styles.badge,
      { backgroundColor: cfg.bg, borderColor: cfg.border },
      small && styles.small,
    ]}>
      <Text style={[styles.text, { color: cfg.text }, small && styles.smallText]}>
        {t(cfg.labelKey)}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 0.5,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
  },
  small: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  smallText: {
    fontSize: 10,
  },
})
