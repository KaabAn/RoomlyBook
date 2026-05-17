import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import type { DbProfile } from '@/lib/database.types'

interface AppState {
  session:               Session | null
  profile:               DbProfile | null
  selectedInstitutionId: string | null
  memberRole:            'admin' | 'member' | null
  authLoading:           boolean

  setSession:            (s: Session | null) => void
  setProfile:            (p: DbProfile | null) => void
  setSelectedInstitution:(id: string | null) => void
  setMemberRole:         (role: 'admin' | 'member' | null) => void
  setAuthLoading:        (v: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  session:               null,
  profile:               null,
  selectedInstitutionId: null,
  memberRole:            null,
  authLoading:           true,

  setSession:            (s) => set({ session: s }),
  setProfile:            (p) => set({ profile: p }),
  setSelectedInstitution:(id) => set({ selectedInstitutionId: id }),
  setMemberRole:         (role) => set({ memberRole: role }),
  setAuthLoading:        (v) => set({ authLoading: v }),
}))
