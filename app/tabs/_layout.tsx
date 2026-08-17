import { Tabs } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View, Text } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { usePendingBookings } from '@/hooks/useBookings'
import { COLORS, FONTS } from '@/constants'

function TabIcon({ name, focused }: { name: keyof typeof Ionicons.glyphMap; focused: boolean }) {
  return <Ionicons name={focused ? name : `${name}-outline` as any} size={24} color={focused ? COLORS.primary : COLORS.textHint} />
}

function AdminTabIcon({ focused }: { focused: boolean }) {
  const pending = usePendingBookings()
  return (
    <View>
      <Ionicons name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'} size={24} color={focused ? COLORS.primary : COLORS.textHint} />
      {pending.length > 0 && (
        <View style={{ position: 'absolute', top: -4, right: -6, backgroundColor: COLORS.refused.border, borderRadius: 9, width: 17, height: 17, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 10, fontWeight: FONTS.weights.bold }}>{pending.length}</Text>
        </View>
      )}
    </View>
  )
}

export default function TabLayout() {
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
          title: t('nav.home'),
          tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="rooms"
        options={{
          title: t('nav.rooms'),
          tabBarIcon: ({ focused }) => <TabIcon name="business" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: t('nav.bookings'),
          tabBarIcon: ({ focused }) => <TabIcon name="calendar" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: t('nav.admin'),
          tabBarIcon: ({ focused }) => <AdminTabIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="display"
        options={{
          title: t('nav.display'),
          tabBarIcon: ({ focused }) => <TabIcon name="tv" focused={focused} />,
        }}
      />
    </Tabs>
  )
}
