import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useTranslation } from 'react-i18next'
import { useBookings } from '@/hooks/useBookings'
import { useRooms } from '@/hooks/useRooms'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'

type Period = 'week' | 'month'

const TODAY = '2026-05-14'

function getWeekDays(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(TODAY)
    d.setDate(d.getDate() + i)
    return d.toISOString().split('T')[0]
  })
}

export default function DisplayScreen() {
  const { t } = useTranslation()
  const [period, setPeriod] = useState<Period>('week')
  const rooms = useRooms()
  const bookings = useBookings({ status: ['validated', 'inProgress'] })
  const weekDays = getWeekDays()
  const DAY_LABELS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Header + toggle */}
      <View style={styles.header}>
        <Text style={styles.title}>{t('display.title')}</Text>
        <View style={styles.toggle}>
          {(['week', 'month'] as Period[]).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPeriod(p)}
              style={[styles.toggleBtn, period === p && styles.toggleBtnActive]}
            >
              <Text style={[styles.toggleText, period === p && styles.toggleTextActive]}>
                {t(`display.${p}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Vue semaine — grille */}
      {period === 'week' && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            {/* En-têtes jours */}
            <View style={styles.gridRow}>
              <View style={styles.gridRoomLabel} />
              {weekDays.map((day) => {
                const d = new Date(day)
                const isToday = day === TODAY
                return (
                  <View key={day} style={[styles.gridDayHeader, isToday && styles.gridDayHeaderToday]}>
                    <Text style={[styles.gridDayName, isToday && styles.gridDayNameToday]}>
                      {DAY_LABELS[d.getDay()]}
                    </Text>
                    <Text style={[styles.gridDayNum, isToday && styles.gridDayNumToday]}>
                      {d.getDate()}
                    </Text>
                  </View>
                )
              })}
            </View>
            {/* Lignes par salle */}
            {rooms.map((room) => (
              <View key={room.id} style={styles.gridRow}>
                <View style={styles.gridRoomLabel}>
                  <Text style={styles.gridRoomText} numberOfLines={2}>{room.name}</Text>
                </View>
                {weekDays.map((day) => {
                  const dayBookings = bookings.filter((b) => b.roomId === room.id && b.date === day)
                  return (
                    <View key={day} style={styles.gridCell}>
                      {dayBookings.map((b) => (
                        <View key={b.id} style={[styles.gridEvent, { backgroundColor: room.color + '33', borderColor: room.color + '88' }]}>
                          <Text style={[styles.gridEventTime, { color: room.color }]}>{b.startTime}</Text>
                          <Text style={styles.gridEventTitle} numberOfLines={1}>{b.purpose.substring(0, 10)}</Text>
                        </View>
                      ))}
                    </View>
                  )
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* Vue mois — liste */}
      {period === 'month' && (
        bookings
          .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
          .map((b) => {
            const d = new Date(b.date)
            const months = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc']
            return (
              <View key={b.id} style={styles.monthCard}>
                <View style={styles.monthDate}>
                  <Text style={styles.monthDay}>{d.getDate()}</Text>
                  <Text style={styles.monthMonth}>{months[d.getMonth()]}</Text>
                </View>
                <View style={styles.monthContent}>
                  <Text style={styles.monthPurpose} numberOfLines={1}>{b.purpose}</Text>
                  <Text style={styles.monthRoom} numberOfLines={1}>{b.roomId} · {b.startTime}–{b.endTime}</Text>
                  <Text style={styles.monthAssoc} numberOfLines={1}>{b.association}</Text>
                </View>
                <StatusBadge status={b.status} small />
              </View>
            )
          })
      )}

      {/* Plan schématique */}
      <Text style={styles.mapTitle}>{t('display.roomMap')}</Text>
      <View style={styles.mapContainer}>
        <View style={{ width: 240, height: 320, position: 'relative' }}>
          {rooms.map((room) => {
            const occupied = bookings.some((b) => b.roomId === room.id && b.date === TODAY)
            return (
              <View
                key={room.id}
                style={{
                  position: 'absolute',
                  left:   (room.mapX ?? 20),
                  top:    (room.mapY ?? 20) + 18,
                  width:  room.mapW ?? 80,
                  height: room.mapH ?? 50,
                  backgroundColor: occupied ? room.color + '44' : room.isOpen ? room.color + '18' : '#F1EFE822',
                  borderWidth: occupied ? 1.5 : 0.5,
                  borderColor: occupied ? room.color : room.isOpen ? room.color + '66' : '#B4B2A9',
                  borderRadius: 6,
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 4,
                }}
              >
                <Text style={{ fontSize: 7.5, fontWeight: '600', color: room.color, textAlign: 'center' }} numberOfLines={2}>
                  {room.name.split(' ').slice(0, 2).join(' ')}
                </Text>
                <Text style={{ fontSize: 7, color: COLORS.textHint, marginTop: 2 }}>
                  {occupied ? t('display.legend.occupied') : room.isOpen ? t('display.legend.available') : t('display.legend.unavailable')}
                </Text>
              </View>
            )
          })}
        </View>
        {/* Légende */}
        <View style={styles.legend}>
          {[
            { label: t('display.legend.available'),   bg: '#EAF3DE', bd: '#1D9E75', tc: '#27500A' },
            { label: t('display.legend.occupied'),    bg: '#FAEEDA', bd: '#BA7517', tc: '#633806' },
            { label: t('display.legend.unavailable'), bg: '#F1EFE8', bd: '#B4B2A9', tc: '#5F5E5A' },
          ].map((x) => (
            <View key={x.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: x.bg, borderColor: x.bd }]} />
              <Text style={[styles.legendText, { color: x.tc }]}>{x.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  header:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  title:   { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.text },
  toggle:  { flexDirection: 'row', gap: 4 },
  toggleBtn: { paddingHorizontal: SPACING.md, paddingVertical: 5, borderRadius: RADIUS.md, borderWidth: 0.5, borderColor: COLORS.borderStrong, backgroundColor: COLORS.surface },
  toggleBtnActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  toggleText:      { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  toggleTextActive:{ color: COLORS.primaryDark },
  // Grille semaine
  gridRow:          { flexDirection: 'row' },
  gridRoomLabel:    { width: 70, justifyContent: 'center', paddingRight: 4, paddingVertical: 3 },
  gridRoomText:     { fontSize: 8.5, color: COLORS.textMuted },
  gridDayHeader:    { width: 46, alignItems: 'center', paddingVertical: 5, borderRadius: 5, marginHorizontal: 1 },
  gridDayHeaderToday: { backgroundColor: COLORS.primaryLight },
  gridDayName:      { fontSize: 9, color: COLORS.textHint },
  gridDayNum:       { fontSize: 13, color: COLORS.text },
  gridDayNameToday: { color: COLORS.primary },
  gridDayNumToday:  { color: COLORS.primary, fontWeight: FONTS.weights.bold },
  gridCell:         { width: 46, minHeight: 38, backgroundColor: COLORS.surfaceAlt, borderRadius: 5, padding: 2, marginHorizontal: 1, marginBottom: 2 },
  gridEvent:        { borderWidth: 0.5, borderRadius: 3, padding: 2, marginBottom: 2 },
  gridEventTime:    { fontSize: 8, fontWeight: FONTS.weights.semibold },
  gridEventTitle:   { fontSize: 7.5, color: COLORS.textMuted },
  // Vue mois
  monthCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.md },
  monthDate: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center', minWidth: 44 },
  monthDay:  { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.primary },
  monthMonth:{ fontSize: 9, color: COLORS.primary },
  monthContent: { flex: 1 },
  monthPurpose: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.text },
  monthRoom:    { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  monthAssoc:   { fontSize: FONTS.sizes.xs, color: COLORS.textHint },
  // Plan
  mapTitle:     { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text, marginTop: SPACING.lg, marginBottom: SPACING.sm },
  mapContainer: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: SPACING.md },
  legend:       { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.md },
  legendItem:   { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:    { width: 11, height: 11, borderRadius: 3, borderWidth: 1 },
  legendText:   { fontSize: 10 },
})
