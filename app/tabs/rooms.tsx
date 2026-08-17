import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useRooms, useFloors } from '@/hooks/useRooms'
import { RoomCard } from '@/components/rooms/RoomCard'
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '@/constants'

export default function RoomsScreen() {
  const { t } = useTranslation(); const router = useRouter(); const floors = useFloors(); const [floor,setFloor]=useState<number|undefined>(); const [search,setSearch]=useState(''); const rooms = useRooms(floor).filter(r=>!search||r.name.toLowerCase().includes(search.toLowerCase()))
  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <View style={styles.header}><Text style={styles.title}>{t('rooms.title')}</Text><Text style={styles.subtitle}>Explorez les espaces disponibles et leurs équipements.</Text><View style={styles.search}><Ionicons name="search-outline" size={16} color={COLORS.textHint}/><TextInput value={search} onChangeText={setSearch} placeholder="Rechercher..." placeholderTextColor={COLORS.textHint} style={styles.input}/></View></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}><TouchableOpacity onPress={()=>setFloor(undefined)} style={[styles.chip,floor===undefined&&styles.chipActive]}><Text style={[styles.chipText,floor===undefined&&styles.chipTextActive]}>{t('rooms.all')}</Text></TouchableOpacity>{floors.map(f=><TouchableOpacity key={f} onPress={()=>setFloor(f)} style={[styles.chip,floor===f&&styles.chipActive]}><Text style={[styles.chipText,floor===f&&styles.chipTextActive]}>{t('rooms.floor')} {f}</Text></TouchableOpacity>)}</ScrollView>
    {rooms.map(room=><RoomCard key={room.id} room={room} onPress={()=>router.push(`/rooms/${room.id}`)} />)}
  </ScrollView>
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:COLORS.background},content:{padding:SPACING.lg,paddingBottom:SPACING.xxl},header:{backgroundColor:COLORS.surface,borderRadius:RADIUS.xxl,padding:SPACING.xl,marginBottom:SPACING.lg,borderWidth:1,borderColor:COLORS.border,...SHADOW.card},title:{fontSize:FONTS.sizes.xxl,fontWeight:FONTS.weights.bold,color:COLORS.text},subtitle:{fontSize:FONTS.sizes.sm,color:COLORS.textMuted,marginTop:SPACING.xs},search:{marginTop:SPACING.lg,flexDirection:'row',alignItems:'center',gap:SPACING.sm,backgroundColor:COLORS.surfaceAlt,borderRadius:RADIUS.lg,paddingHorizontal:SPACING.md,borderWidth:1,borderColor:COLORS.border},input:{flex:1,paddingVertical:SPACING.md,color:COLORS.text},filters:{marginBottom:SPACING.md},chip:{paddingHorizontal:SPACING.md,paddingVertical:8,borderRadius:RADIUS.full,borderWidth:1,borderColor:COLORS.border,backgroundColor:COLORS.surface,marginRight:SPACING.sm},chipActive:{backgroundColor:COLORS.primary,borderColor:COLORS.primary},chipText:{fontSize:FONTS.sizes.sm,color:COLORS.textMuted,fontWeight:FONTS.weights.semibold},chipTextActive:{color:'#fff'}})
