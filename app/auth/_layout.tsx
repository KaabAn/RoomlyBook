import { Stack } from 'expo-router'
import { COLORS } from '@/constants'

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle:      { backgroundColor: COLORS.surface },
        headerTintColor:  COLORS.primary,
        headerTitleStyle: { fontWeight: '600' },
        contentStyle:     { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="login"    options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
    </Stack>
  )
}
