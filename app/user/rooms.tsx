import { useState, useMemo } from 'react'
import { ScrollView, View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useRooms } from '@/hooks/useRooms'
import { useCurrentInstitution } from '@/hooks/useInstitutions'
import { RoomCard } from '@/components/rooms/RoomCard'
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '@/constants'

export default function UserRoomsScreen() {
  const { t } = useTranslation(); const router = useRouter(); const allRooms = useRooms(); const institution = useCurrentInstitution()
  const [floorFilter, setFloorFilter] = useState<number | undefined>(); const [search, setSearch] = useState('')
  const openRooms = useMemo(() => allRooms.filter(r => r.isOpen), [allRooms])
  const floors = useMemo(() => [...new Set(openRooms.map(r => r.floor))].sort(), [openRooms])
  const filtered = useMemo(() => openRooms.filter(r => (floorFilter === undefined || r.floor === floorFilter) && (!search || r.name.toLowerCase().includes(search.toLowerCase()))), [openRooms, floorFilter, search])
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.heroTop}><Text style={styles.kicker}>{institution?.name || 'RoomlyBook'}</Text><Ionicons name="sparkles" size={18} color={COLORS.primary} /></View>
        <Text style={styles.title}>Réservez la salle parfaite</Text>
        <Text style={styles.subtitle}>Trouvez un espace adapté à votre réunion, formation ou évènement.</Text>
        <View style={styles.searchRow}><Ionicons name="search-outline" size={17} color={COLORS.textHint} /><TextInput value={search} onChangeText={setSearch} placeholder="Rechercher une salle..." placeholderTextColor={COLORS.textHint} style={styles.searchInput} /></View>
      </View>
      {floors.length > 1 && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        <TouchableOpacity onPress={() => setFloorFilter(undefined)} style={[styles.chip, floorFilter === undefined && styles.chipActive]}><Text style={[styles.chipText, floorFilter === undefined && styles.chipTextActive]}>{t('rooms.all')}</Text></TouchableOpacity>
        {floors.map(f => <TouchableOpacity key={f} onPress={() => setFloorFilter(f)} style={[styles.chip, floorFilter === f && styles.chipActive]}><Text style={[styles.chipText, floorFilter === f && styles.chipTextActive]}>{t('rooms.floor')} {f}</Text></TouchableOpacity>)}
      </ScrollView>}
      <Text style={styles.sectionTitle}>Salles disponibles</Text>
      {filtered.length === 0 ? <View style={styles.empty}><Ionicons name="business-outline" size={42} color={COLORS.textHint} /><Text style={styles.emptyText}>{t('rooms.noRooms')}</Text></View> : filtered.map(room => <RoomCard key={room.id} room={room} onPress={() => router.push(`/booking/${room.id}`)} />)}
    </ScrollView>
  )
}
const styles = StyleSheet.create({
  screen:{flex:1,backgroundColor:COLORS.background}, content:{padding:SPACING.lg,paddingBottom:SPACING.xxl},
  hero:{backgroundColor:COLORS.surface,borderRadius:RADIUS.xxl,padding:SPACING.xl,marginBottom:SPACING.lg,borderWidth:1,borderColor:COLORS.border,...SHADOW.card},
  heroTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:SPACING.sm}, kicker:{fontSize:FONTS.sizes.xs,color:COLORS.primary,fontWeight:FONTS.weights.bold,textTransform:'uppercase',letterSpacing:1},
  title:{fontSize:FONTS.sizes.h1,fontWeight:FONTS.weights.bold,color:COLORS.text,lineHeight:36}, subtitle:{fontSize:FONTS.sizes.sm,color:COLORS.textMuted,lineHeight:20,marginTop:SPACING.sm},
  searchRow:{marginTop:SPACING.lg,flexDirection:'row',alignItems:'center',gap:SPACING.sm,backgroundColor:COLORS.surfaceAlt,borderRadius:RADIUS.lg,borderWidth:1,borderColor:COLORS.border,paddingHorizontal:SPACING.md}, searchInput:{flex:1,paddingVertical:SPACING.md,color:COLORS.text,fontSize:FONTS.sizes.sm},
  filters:{marginBottom:SPACING.md}, chip:{paddingHorizontal:SPACING.md,paddingVertical:8,borderRadius:RADIUS.full,borderWidth:1,borderColor:COLORS.border,backgroundColor:COLORS.surface,marginRight:SPACING.sm}, chipActive:{backgroundColor:COLORS.primary,borderColor:COLORS.primary}, chipText:{fontSize:FONTS.sizes.xs,color:COLORS.textMuted,fontWeight:FONTS.weights.semibold}, chipTextActive:{color:'#fff'},
  sectionTitle:{fontSize:FONTS.sizes.lg,fontWeight:FONTS.weights.bold,color:COLORS.text,marginBottom:SPACING.md}, empty:{alignItems:'center',paddingVertical:SPACING.xxl,gap:SPACING.sm}, emptyText:{fontSize:FONTS.sizes.sm,color:COLORS.textHint}
})
