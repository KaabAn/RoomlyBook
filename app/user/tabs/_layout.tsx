import { TouchableOpacity } from 'react-native'
import { Tabs, useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/hooks/useAuth'
import { COLORS, SPACING } from '@/constants'

function Icon({ name, focused }: { name: keyof typeof Ionicons.glyphMap; focused: boolean }) {
  return (
    <Ionicons
      name={focused ? name : `${name}-outline` as keyof typeof Ionicons.glyphMap}
      size={24}
      color={focused ? COLORS.primary : COLORS.textHint}
    />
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

export default function UserTabLayout() {
  const { t } = useTranslation()

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor:   COLORS.primary,
        tabBarInactiveTintColor: COLORS.textHint,
        tabBarStyle:             { borderTopWidth: 0.5, borderTopColor: COLORS.border },
        tabBarLabelStyle:        { fontSize: 10 },
        headerStyle:             { backgroundColor: COLORS.surface },
        headerTintColor:         COLORS.primary,
        headerTitleStyle:        { fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('userHome.title'),
          tabBarIcon: ({ focused }) => <Icon name="search" focused={focused} />,
          headerRight: () => <LogoutButton />,
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: t('myBookings.title'),
          tabBarIcon: ({ focused }) => <Icon name="calendar" focused={focused} />,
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
          title: t('profile.title'),
          tabBarIcon: ({ focused }) => <Icon name="person" focused={focused} />,
        }}
      />
    </Tabs>
  )
}
