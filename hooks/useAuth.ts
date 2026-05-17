import { useCallback } from 'react'
import { Platform } from 'react-native'
import * as WebBrowser from 'expo-web-browser'
import * as AuthSession from 'expo-auth-session'
import { supabase } from '@/lib/supabase'
import { useAppStore } from '@/store'
import type { DbProfile } from '@/lib/database.types'

/** Called from _layout.tsx after session is detected to populate store. */
export async function loadUserData(userId: string): Promise<void> {
  const store = useAppStore.getState()

  const [profileRes, memberRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('org_members').select('*').eq('user_id', userId),
  ])

  if (profileRes.data) {
    store.setProfile(profileRes.data as DbProfile)
  }

  const members = memberRes.data ?? []
  if (members.length > 0) {
    const adminMembership = members.find((m) => m.role === 'admin')
    if (adminMembership) {
      store.setMemberRole('admin')
      store.setSelectedInstitution(adminMembership.institution_id)
    } else {
      store.setMemberRole('member')
      store.setSelectedInstitution(members[0].institution_id)
    }
  } else {
    store.setMemberRole(null)
    store.setSelectedInstitution(null)
  }
}

export function useAuth() {
  const session     = useAppStore((s) => s.session)
  const profile     = useAppStore((s) => s.profile)
  const memberRole  = useAppStore((s) => s.memberRole)
  const authLoading = useAppStore((s) => s.authLoading)

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (error) throw error
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    const store = useAppStore.getState()
    store.setSession(null)
    store.setProfile(null)
    store.setMemberRole(null)
    store.setSelectedInstitution(null)
  }, [])

  const deleteAccount = useCallback(async () => {
    const { error } = await supabase.rpc('delete_account')
    if (error) throw error
    const store = useAppStore.getState()
    store.setSession(null)
    store.setProfile(null)
    store.setMemberRole(null)
    store.setSelectedInstitution(null)
  }, [])

  const signInWithGoogle = useCallback(async () => {
    const redirectTo = AuthSession.makeRedirectUri({ scheme: 'roomlybook' })
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    })
    if (error) throw error
    if (!data.url) throw new Error('OAuth URL manquante')
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo)
    if (result.type !== 'success') return
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(result.url)
    if (exchangeError) throw exchangeError
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user?.id) await loadUserData(session.user.id)
  }, [])

  const signInWithApple = useCallback(async () => {
    if (Platform.OS !== 'ios') throw new Error('Apple Sign In non disponible')
    // Import dynamique pour éviter les erreurs sur Android
    const AppleAuth = await import('expo-apple-authentication')
    const credential = await AppleAuth.signInAsync({
      requestedScopes: [
        AppleAuth.AppleAuthenticationScope.FULL_NAME,
        AppleAuth.AppleAuthenticationScope.EMAIL,
      ],
    })
    if (!credential.identityToken) throw new Error('Token Apple manquant')
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    })
    if (error) throw error
    // Apple ne fournit le nom qu'à la première connexion — on le sauvegarde
    if (credential.fullName?.givenName && data.user?.id) {
      const fullName = [credential.fullName.givenName, credential.fullName.familyName]
        .filter(Boolean).join(' ')
      if (fullName) {
        await supabase.from('profiles').update({ full_name: fullName }).eq('id', data.user.id)
      }
    }
    if (data.user?.id) await loadUserData(data.user.id)
  }, [])

  return { session, profile, memberRole, authLoading, signIn, signUp, signOut, deleteAccount, signInWithGoogle, signInWithApple }
}
