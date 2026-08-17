import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useTranslation } from 'react-i18next'
import { useRoom } from '@/hooks/useRooms'
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '@/constants'

export default function RoomDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); const room = useRoom(id); const router = useRouter(); const { t } = useTranslation()
  if (!room) return null
  const accent = room.color || COLORS.primary
  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <View style={[styles.hero,{backgroundColor:accent+'18'}]}><Ionicons name="business" size={64} color={accent}/><TouchableOpacity style={styles.fav}><Ionicons name="heart-outline" size={22} color={COLORS.text}/></TouchableOpacity></View>
    <View style={styles.card}>
      <View style={styles.headerRow}><View style={{flex:1}}><Text style={styles.title}>{room.name}</Text><Text style={styles.sub}>{room.capacity} {t('rooms.persons')} · {t('rooms.floor')} {room.floor}</Text></View></View>
      <View style={styles.features}><Feature icon="wifi-outline" label="Wi‑Fi"/><Feature icon="tv-outline" label="Écran"/><Feature icon="snow-outline" label="Clim"/><Feature icon="cafe-outline" label="Café"/></View>
      <Text style={styles.section}>Description</Text><Text style={styles.desc}>{room.description || 'Salle lumineuse et moderne, idéale pour vos réunions, formations et ateliers.'}</Text>
      <Text style={styles.section}>Équipements</Text>{(room.equipment?.length?room.equipment:['Wi‑Fi haut débit','Écran 4K','Tableau blanc']).map(e=><View key={e} style={styles.equip}><Ionicons name="checkmark" size={16} color={COLORS.primary}/><Text style={styles.equipText}>{e}</Text></View>)}
      {room.isOpen ? <TouchableOpacity style={styles.cta} onPress={()=>router.push(`/booking/${room.id}`)}><Text style={styles.ctaText}>{t('rooms.bookThis')}</Text><Ionicons name="arrow-forward" size={18} color="#fff"/></TouchableOpacity> : <View style={styles.unavailable}><Text style={styles.unavailableText}>{t('rooms.unavailable')}</Text></View>}
    </View>
  </ScrollView>
}
function Feature({icon,label}:{icon:any;label:string}){return <View style={styles.feature}><Ionicons name={icon} size={20} color={COLORS.primary}/><Text style={styles.featureText}>{label}</Text></View>}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:COLORS.background},content:{paddingBottom:SPACING.xxl},hero:{height:250,margin:SPACING.lg,borderRadius:RADIUS.xxl,alignItems:'center',justifyContent:'center',overflow:'hidden',...SHADOW.card},fav:{position:'absolute',top:SPACING.md,right:SPACING.md,width:44,height:44,borderRadius:22,backgroundColor:COLORS.surface,alignItems:'center',justifyContent:'center'},card:{backgroundColor:COLORS.surface,marginHorizontal:SPACING.lg,marginTop:-SPACING.md,borderRadius:RADIUS.xxl,padding:SPACING.xl,borderWidth:1,borderColor:COLORS.border,...SHADOW.card},headerRow:{flexDirection:'row',justifyContent:'space-between',gap:SPACING.md},title:{fontSize:FONTS.sizes.xxl,fontWeight:FONTS.weights.bold,color:COLORS.text},sub:{fontSize:FONTS.sizes.sm,color:COLORS.textMuted,marginTop:4},features:{flexDirection:'row',gap:SPACING.sm,marginVertical:SPACING.xl},feature:{flex:1,backgroundColor:COLORS.surfaceAlt,borderRadius:RADIUS.lg,padding:SPACING.md,alignItems:'center',gap:SPACING.xs},featureText:{fontSize:FONTS.sizes.xs,color:COLORS.textMuted,fontWeight:FONTS.weights.semibold},section:{fontSize:FONTS.sizes.md,fontWeight:FONTS.weights.bold,color:COLORS.text,marginTop:SPACING.lg,marginBottom:SPACING.sm},desc:{fontSize:FONTS.sizes.sm,color:COLORS.textMuted,lineHeight:22},equip:{flexDirection:'row',alignItems:'center',gap:SPACING.sm,marginBottom:SPACING.sm},equipText:{fontSize:FONTS.sizes.sm,color:COLORS.text},cta:{marginTop:SPACING.xl,backgroundColor:COLORS.primary,borderRadius:RADIUS.lg,padding:SPACING.lg,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:SPACING.sm,...SHADOW.soft},ctaText:{color:'#fff',fontSize:FONTS.sizes.md,fontWeight:FONTS.weights.bold},unavailable:{marginTop:SPACING.xl,backgroundColor:COLORS.surfaceAlt,borderRadius:RADIUS.lg,padding:SPACING.lg,alignItems:'center'},unavailableText:{color:COLORS.textMuted,fontWeight:FONTS.weights.semibold}})
