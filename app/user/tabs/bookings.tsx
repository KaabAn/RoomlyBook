import { useState, useCallback } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useQueryClient } from '@tanstack/react-query'
import { useBookings } from '@/hooks/useBookings'
import { BookingCard } from '@/components/booking/BookingCard'
import { STATUS_CONFIG, COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { BookingStatus } from '@/types'

const FILTERS: Array<{ key: 'all' | BookingStatus; labelKey: string }> = [
  { key: 'all',        labelKey: 'myBookings.filter.all' },
  { key: 'pending',    labelKey: 'myBookings.filter.pending' },
  { key: 'inProgress', labelKey: 'myBookings.filter.inProgress' },
  { key: 'validated',  labelKey: 'myBookings.filter.validated' },
  { key: 'refused',    labelKey: 'myBookings.filter.refused' },
]

export default function UserBookingsScreen() {
  const { t }   = useTranslation()
  const router  = useRouter()
  const qc      = useQueryClient()
  const [filter,     setFilter]     = useState<'all' | BookingStatus>('all')
  const [refreshing, setRefreshing] = useState(false)

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await qc.invalidateQueries({ queryKey: ['bookings'] })
    setRefreshing(false)
  }, [qc])

  const statusFilter = filter === 'all' ? undefined : [filter] as BookingStatus[]
  const bookings = useBookings({ status: statusFilter })

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} colors={[COLORS.primary]} />}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        {FILTERS.map(({ key, labelKey }) => {
          const cfg    = key !== 'all' ? STATUS_CONFIG[key] : null
          const active = filter === key
          return (
            <TouchableOpacity
              key={key}
              onPress={() => setFilter(key)}
              style={[
                styles.chip,
                active && cfg  && { backgroundColor: cfg.bg, borderColor: cfg.border },
                active && !cfg && styles.chipDefault,
              ]}
            >
              <Text style={[styles.chipText, active && cfg && { color: cfg.text }, active && !cfg && styles.chipTextDefault]}>
                {t(labelKey)}
              </Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      {bookings.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={40} color={COLORS.textHint} />
          <Text style={styles.emptyText}>{t('myBookings.empty')}</Text>
        </View>
      ) : bookings.map((b) => (
        <BookingCard
          key={b.id}
          booking={b}
          onPress={() => router.push(`/booking/detail/${b.id}`)}
        />
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  filters: { marginBottom: SPACING.md },
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: 5,
    borderRadius: RADIUS.full, borderWidth: 0.5,
    borderColor: COLORS.borderStrong, backgroundColor: COLORS.surface, marginRight: SPACING.sm,
  },
  chipDefault:     { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  chipText:        { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  chipTextDefault: { color: COLORS.primaryDark },
  empty:     { alignItems: 'center', paddingVertical: SPACING.xxl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textHint },
})
