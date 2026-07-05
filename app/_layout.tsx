import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { I18nextProvider } from 'react-i18next'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { QueryClientProvider } from '@tanstack/react-query'
import i18n from '@/i18n'
import { queryClient } from '@/lib/queryClient'
import { supabase } from '@/lib/supabase'
import { useAppStore } from '@/store'
import { loadUserData } from '@/hooks/useAuth'
import { registerForPushNotifications } from '@/lib/notifications'
import { COLORS } from '@/constants'

async function savePushToken(userId: string): Promise<void> {
  const token = await registerForPushNotifications()
  if (!token) return
  await supabase.from('profiles').update({ push_token: token }).eq('id', userId)
}

export default function RootLayout() {
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      useAppStore.getState().setSession(session)
      if (session?.user) {
        loadUserData(session.user.id)
          .then(() => savePushToken(session.user.id))
          .finally(() => useAppStore.getState().setAuthLoading(false))
      } else {
        useAppStore.getState().setAuthLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        useAppStore.getState().setSession(session)
        if (session?.user) {
          await loadUserData(session.user.id)
          savePushToken(session.user.id)
        } else {
          useAppStore.getState().setProfile(null)
          useAppStore.getState().setMemberRole(null)
          useAppStore.getState().setSelectedInstitution(null)
        }
        useAppStore.getState().setAuthLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <StatusBar style="auto" />
          <Stack
            screenOptions={{
              headerStyle:      { backgroundColor: COLORS.surface },
              headerTintColor:  COLORS.primary,
              headerTitleStyle: { fontWeight: '600', fontSize: 17 },
              contentStyle:     { backgroundColor: COLORS.background },
            }}
          >
            <Stack.Screen name="index"                   options={{ headerShown: false }} />
            <Stack.Screen name="auth"                    options={{ headerShown: false }} />
            <Stack.Screen name="user"                    options={{ headerShown: false }} />
            <Stack.Screen name="admin"                   options={{ headerShown: false }} />
            <Stack.Screen name="superadmin"              options={{ headerShown: false }} />
            <Stack.Screen name="tabs"                    options={{ headerShown: false }} />
            <Stack.Screen name="onboarding/new-org"      options={{ title: 'Nouvel organisme', headerBackTitle: '' }} />
            <Stack.Screen name="onboarding/add-rooms"    options={{ title: 'Ajout des salles',  headerBackTitle: '' }} />
            <Stack.Screen name="onboarding/pending"      options={{ headerShown: false }} />
            <Stack.Screen name="booking/[roomId]"        options={{ title: '', presentation: 'modal' }} />
            <Stack.Screen name="booking/detail/[id]"     options={{ title: '' }} />
            <Stack.Screen name="rooms/[id]"              options={{ title: '' }} />
          </Stack>
        </I18nextProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  )
}
