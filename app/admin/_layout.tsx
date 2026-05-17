import { Stack } from 'expo-router'
import { COLORS } from '@/constants'

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle:      { backgroundColor: COLORS.surface },
        headerTintColor:  COLORS.primary,
        headerTitleStyle: { fontWeight: '600' },
        contentStyle:     { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="tabs" options={{ headerShown: false }} />
    </Stack>
  )
}
