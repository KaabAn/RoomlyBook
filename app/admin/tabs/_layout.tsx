import { View, Text, TouchableOpacity } from 'react-native'
import { Tabs, useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { usePendingBookings } from '@/hooks/useBookings'
import { useAuth } from '@/hooks/useAuth'
import { COLORS, FONTS, SPACING } from '@/constants'

function Icon({ name, focused }: { name: keyof typeof Ionicons.glyphMap; focused: boolean }) {
  return (
    <Ionicons
      name={focused ? name : `${name}-outline` as keyof typeof Ionicons.glyphMap}
      size={24}
      color={focused ? COLORS.primary : COLORS.textHint}
    />
  )
}

function BookingsIcon({ focused }: { focused: boolean }) {
  const pending = usePendingBookings()
  return (
    <View>
      <Icon name="calendar" focused={focused} />
      {pending.length > 0 && (
        <View style={{ position: 'absolute', top: -4, right: -6, backgroundColor: COLORS.refused.border, borderRadius: 9, width: 17, height: 17, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 10, fontWeight: FONTS.weights.bold }}>{pending.length}</Text>
        </View>
      )}
    </View>
  )
}

function LogoutButton() {
  const { signOut } = useAuth()
  const router = useRouter()
  return (
    <TouchableOpacity
      onPress={async () => { await signOut(); router.replace('/') }}
      style={{ paddingHorizontal: SPACING.md }}
    >
      <Ionicons name="log-out-outline" size={22} color={COLORS.refused.text} />
    </TouchableOpacity>
  )
}

export default function AdminTabLayout() {
  const { t } = useTranslation()

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor:   COLORS.primary,
        tabBarInactiveTintColor: COLORS.textHint,
        tabBarStyle:             { position: 'absolute', marginHorizontal: 16, marginBottom: 14, height: 68, borderRadius: 28, borderTopWidth: 0, backgroundColor: COLORS.surface, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.14, shadowRadius: 18, elevation: 8 },
        tabBarLabelStyle:        { fontSize: 10, fontWeight: '600', marginBottom: 8 },
        headerStyle:             { backgroundColor: COLORS.background },
        headerTintColor:         COLORS.primary,
        headerTitleStyle:        { fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.dashboard'),
          tabBarIcon: ({ focused }) => <Icon name="bar-chart" focused={focused} />,
          headerRight: () => <LogoutButton />,
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: t('nav.bookings'),
          tabBarIcon: ({ focused }) => <BookingsIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="rooms"
        options={{
          title: t('nav.rooms'),
          tabBarIcon: ({ focused }) => <Icon name="business" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: t('nav.plan'),
          tabBarIcon: ({ focused }) => <Icon name="map" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('nav.profile'),
          tabBarIcon: ({ focused }) => <Icon name="person-circle" focused={focused} />,
        }}
      />
    </Tabs>
  )
}
