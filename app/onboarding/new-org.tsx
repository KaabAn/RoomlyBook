import { useState, useEffect, useRef } from 'react'
import {
  ScrollView, View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, StyleSheet, Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useAppStore } from '@/store'
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants'
import type { OrgType } from '@/types'

interface NominatimResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
}

const ORG_TYPES: Array<{ key: OrgType; icon: keyof typeof Ionicons.glyphMap; labelKey: string }> = [
  { key: 'mosque',      icon: 'moon-outline',         labelKey: 'onboarding.typeMosque' },
  { key: 'association', icon: 'people-outline',        labelKey: 'onboarding.typeAssoc'  },
  { key: 'school',      icon: 'school-outline',        labelKey: 'onboarding.typeSchool' },
  { key: 'center',      icon: 'home-outline',          labelKey: 'onboarding.typeCenter' },
  { key: 'other',       icon: 'ellipsis-horizontal-outline', labelKey: 'onboarding.typeOther' },
]

export default function NewOrgScreen() {
  const { t }    = useTranslation()
  const router   = useRouter()
  const checkDup = useAppStore((s) => s.checkAddressDuplicate)

  const [orgType,       setOrgType]       = useState<OrgType>('mosque')
  const [name,          setName]          = useState('')
  const [addressQuery,  setAddressQuery]  = useState('')
  const [results,       setResults]       = useState<NominatimResult[]>([])
  const [selectedAddr,  setSelectedAddr]  = useState<NominatimResult | null>(null)
  const [searching,     setSearching]     = useState(false)
  const [dupError,      setDupError]      = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Autocomplete Nominatim (OpenStreetMap, sans clé API)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (selectedAddr) return  // adresse déjà sélectionnée
    if (addressQuery.length < 4) { setResults([]); return }

    debounceRef.current = setTimeout(async () => {
      setSearching(true)
      try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(addressQuery)}&format=json&addressdetails=1&limit=5&accept-language=fr`
        const res  = await fetch(url, { headers: { 'User-Agent': 'SalleReservationApp/1.0' } })
        const data: NominatimResult[] = await res.json()
        setResults(data)
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 600)

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [addressQuery, selectedAddr])

  const handleSelectAddress = (item: NominatimResult) => {
    setSelectedAddr(item)
    setAddressQuery(item.display_name)
    setResults([])
    setDupError(checkDup(item.display_name))
  }

  const handleNext = () => {
    if (!name.trim()) { Alert.alert('', "Le nom de l'organisme est requis."); return }
    if (!selectedAddr)  { Alert.alert('', 'Veuillez sélectionner une adresse.'); return }
    if (dupError)        { Alert.alert('', t('onboarding.dupAddress')); return }

    router.push({
      pathname: '/onboarding/add-rooms',
      params: {
        type:    orgType,
        name:    name.trim(),
        address: selectedAddr.display_name,
        lat:     selectedAddr.lat,
        lon:     selectedAddr.lon,
      },
    })
  }

  const canNext = name.trim().length > 0 && !!selectedAddr && !dupError

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

      {/* Étape indicator */}
      <View style={styles.steps}>
        <View style={[styles.step, styles.stepActive]}><Text style={styles.stepNum}>1</Text></View>
        <View style={styles.stepLine} />
        <View style={styles.step}><Text style={styles.stepNum}>2</Text></View>
      </View>
      <Text style={styles.stepLabel}>{t('onboarding.step1')}</Text>

      {/* Type d'organisme */}
      <Text style={styles.label}>{t('onboarding.orgType')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
        {ORG_TYPES.map((ot) => (
          <TouchableOpacity
            key={ot.key}
            onPress={() => setOrgType(ot.key)}
            style={[styles.typeChip, orgType === ot.key && styles.typeChipActive]}
          >
            <Ionicons name={ot.icon} size={20} color={orgType === ot.key ? COLORS.primary : COLORS.textMuted} />
            <Text style={[styles.typeLabel, orgType === ot.key && styles.typeLabelActive]}>
              {t(ot.labelKey)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Nom */}
      <Text style={styles.label}>{t('onboarding.orgName')}</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={t('onboarding.orgNamePh')}
        placeholderTextColor={COLORS.textHint}
        style={styles.input}
      />

      {/* Adresse avec autocomplete */}
      <Text style={styles.label}>{t('onboarding.address')}</Text>
      <View>
        <View style={styles.addressRow}>
          <TextInput
            value={addressQuery}
            onChangeText={(v) => { setAddressQuery(v); setSelectedAddr(null); setDupError(false) }}
            placeholder={t('onboarding.addressPh')}
            placeholderTextColor={COLORS.textHint}
            style={[styles.input, styles.addressInput, dupError && styles.inputError]}
          />
          {searching && <ActivityIndicator style={styles.addressSpinner} color={COLORS.primary} />}
          {selectedAddr && !dupError && (
            <Ionicons name="checkmark-circle" size={20} color={COLORS.validated.text} style={styles.addressCheck} />
          )}
        </View>

        {dupError && (
          <Text style={styles.errorText}>{t('onboarding.dupAddress')}</Text>
        )}

        {results.length > 0 && (
          <View style={styles.suggestions}>
            {results.map((item) => (
              <TouchableOpacity
                key={item.place_id}
                onPress={() => handleSelectAddress(item)}
                style={styles.suggestion}
              >
                <Ionicons name="location-outline" size={14} color={COLORS.textMuted} />
                <Text style={styles.suggestionText} numberOfLines={2}>{item.display_name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Bouton Suivant */}
      <TouchableOpacity
        onPress={handleNext}
        disabled={!canNext}
        style={[styles.nextBtn, !canNext && styles.nextBtnDisabled]}
      >
        <Text style={styles.nextBtnText}>{t('onboarding.next')}</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },

  steps:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  step:      { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.surfaceAlt, borderWidth: 1, borderColor: COLORS.borderStrong, alignItems: 'center', justifyContent: 'center' },
  stepActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNum:   { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.bold, color: COLORS.surface },
  stepLine:  { flex: 1, height: 1, backgroundColor: COLORS.borderStrong, marginHorizontal: SPACING.sm, maxWidth: 40 },
  stepLabel: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold, color: COLORS.text, textAlign: 'center', marginBottom: SPACING.xl },

  label: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium, marginBottom: SPACING.sm, marginTop: SPACING.md },

  typeRow:      { marginBottom: SPACING.xs },
  typeChip:     { alignItems: 'center', gap: 4, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.borderStrong, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginRight: SPACING.sm },
  typeChipActive:{ borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  typeLabel:    { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, fontWeight: FONTS.weights.medium },
  typeLabelActive:{ color: COLORS.primaryDark },

  input: {
    backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONTS.sizes.sm, color: COLORS.text,
  },
  inputError:    { borderColor: COLORS.refused.border },
  addressRow:    { position: 'relative' },
  addressInput:  { paddingRight: 40 },
  addressSpinner:{ position: 'absolute', right: 12, top: 14 },
  addressCheck:  { position: 'absolute', right: 12, top: 14 },

  errorText: { fontSize: FONTS.sizes.xs, color: COLORS.refused.text, marginTop: 4 },

  suggestions: {
    backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md, marginTop: 2, overflow: 'hidden',
  },
  suggestion: {
    flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm,
    padding: SPACING.md, borderBottomWidth: 0.5, borderBottomColor: COLORS.border,
  },
  suggestionText: { flex: 1, fontSize: FONTS.sizes.xs, color: COLORS.text },

  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center', marginTop: SPACING.xl,
  },
  nextBtnDisabled: { backgroundColor: COLORS.textHint },
  nextBtnText:     { color: '#fff', fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.semibold },
})
