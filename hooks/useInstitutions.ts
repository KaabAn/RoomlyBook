import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAppStore } from '@/store'
import { loadUserData } from '@/hooks/useAuth'
import type { Institution, OrgType } from '@/types'
import type { DbInstitution } from '@/lib/database.types'
import { COLORS } from '@/constants'

function mapInstitution(r: DbInstitution): Institution {
  return {
    id:                  r.id,
    type:                r.type as OrgType,
    name:                r.name,
    description:         r.description ?? undefined,
    address:             r.address,
    addressLat:          r.address_lat ?? undefined,
    addressLon:          r.address_lon ?? undefined,
    phone:               r.phone ?? undefined,
    email:               r.email ?? undefined,
    logoUrl:             r.logo_url ?? undefined,
    defaultLanguage:     r.default_language as any,
    reminderHoursBefore: r.reminder_hours_before,
    status:              r.status,
    inviteCode:          r.invite_code ?? undefined,
    createdBy:           r.created_by ?? undefined,
    createdAt:           r.created_at,
  }
}

/** Institutions where the current user has a membership. */
export function useMyInstitutions() {
  const userId = useAppStore((s) => s.session?.user.id)
  const { data = [] } = useQuery({
    queryKey: ['my-institutions', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('org_members')
        .select('institution_id, role, institutions(*)')
        .eq('user_id', userId!)
      if (error) throw error
      return (data ?? []).map((row: any) => ({
        ...mapInstitution(row.institutions as DbInstitution),
        memberRole: row.role as 'admin' | 'member',
      }))
    },
    enabled: !!userId,
  })
  return data
}

/** The currently selected institution. */
export function useCurrentInstitution() {
  const selectedId = useAppStore((s) => s.selectedInstitutionId)
  const { data } = useQuery({
    queryKey: ['institution', selectedId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('institutions')
        .select('*')
        .eq('id', selectedId!)
        .single()
      if (error) throw error
      return mapInstitution(data as DbInstitution)
    },
    enabled: !!selectedId,
  })
  return data
}

/** All institutions with status=pending (superadmin only). */
export function usePendingInstitutions() {
  const { data = [] } = useQuery({
    queryKey: ['pending-institutions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('institutions')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data as DbInstitution[]).map(mapInstitution)
    },
  })
  return data
}

interface CreateInstitutionInput {
  type: OrgType
  name: string
  address: string
  addressLat?: number
  addressLon?: number
  description?: string
  phone?: string
  email?: string
  defaultLanguage?: string
  reminderHoursBefore?: number[]
}

interface CreateRoomInput {
  name: string
  capacity: number
  floor: number
  isOpen: boolean
  equipment: string[]
  color: string
  description?: string
}

/** Create an institution with initial rooms (pending approval). Returns institution id. */
export function useCreateInstitution() {
  const qc = useQueryClient()
  const userId = useAppStore((s) => s.session?.user.id)

  return useMutation({
    mutationFn: async ({ inst, rooms }: { inst: CreateInstitutionInput; rooms: CreateRoomInput[] }) => {
      const { data: instData, error: instError } = await supabase
        .from('institutions')
        .insert({
          type:                  inst.type,
          name:                  inst.name,
          address:               inst.address,
          address_lat:           inst.addressLat,
          address_lon:           inst.addressLon,
          description:           inst.description,
          phone:                 inst.phone,
          email:                 inst.email,
          default_language:      inst.defaultLanguage ?? 'fr',
          reminder_hours_before: inst.reminderHoursBefore ?? [24, 2],
          created_by:            userId,
        })
        .select()
        .single()
      if (instError) throw instError

      const institutionId = (instData as DbInstitution).id

      const roomInserts = rooms.map((r, i) => ({
        institution_id: institutionId,
        name:           r.name,
        capacity:       r.capacity,
        floor:          r.floor,
        is_open:        r.isOpen,
        equipment:      r.equipment,
        color:          r.color || COLORS.roomColors[i % COLORS.roomColors.length],
        description:    r.description,
      }))

      if (roomInserts.length > 0) {
        const { error: roomError } = await supabase.from('rooms').insert(roomInserts)
        if (roomError) throw roomError
      }

      return institutionId
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-institutions'] })
    },
  })
}

/** Join an institution via invite code. */
export function useJoinByCode() {
  const qc = useQueryClient()
  const userId = useAppStore((s) => s.session?.user.id)

  return useMutation({
    mutationFn: async (code: string) => {
      const { data, error } = await supabase.rpc('join_by_invite_code', { p_code: code })
      if (error) throw error
      const result = data as { ok?: boolean; error?: string; institution_id?: string; institution_name?: string }
      if (result.error) throw new Error(result.error)
      return result
    },
    onSuccess: async () => {
      if (userId) await loadUserData(userId)
      qc.invalidateQueries({ queryKey: ['my-institutions'] })
    },
  })
}

/** Approve a pending institution (superadmin). */
export function useApproveInstitution() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('approve_institution', { p_institution_id: id })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pending-institutions'] }),
  })
}

/** Reject a pending institution (superadmin). */
export function useRejectInstitution() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('reject_institution', { p_institution_id: id })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pending-institutions'] }),
  })
}

export interface OrgMember {
  userId:   string
  role:     'admin' | 'member'
  fullName: string | null
}

/** All members of the selected institution with their profile names. */
export function useInstitutionMembers() {
  const selectedId = useAppStore((s) => s.selectedInstitutionId)

  const { data = [] } = useQuery({
    queryKey: ['institution-members', selectedId],
    queryFn: async () => {
      const { data, error } = await supabase
        .rpc('get_institution_members', { p_institution_id: selectedId! })
      if (error) throw error
      return (data ?? []).map((m: any) => ({
        userId:   m.user_id as string,
        role:     m.role as 'admin' | 'member',
        fullName: (m.full_name as string | null) ?? null,
      })) as OrgMember[]
    },
    enabled: !!selectedId,
  })
  return data
}

/** Promote or demote a member (admin only). */
export function useSetMemberRole() {
  const qc         = useQueryClient()
  const selectedId = useAppStore((s) => s.selectedInstitutionId)

  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: 'admin' | 'member' }) => {
      if (!selectedId) throw new Error('Aucun organisme sélectionné')
      const { error } = await supabase.rpc('set_member_role', {
        p_user_id:        userId,
        p_institution_id: selectedId,
        p_role:           role,
      })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['institution-members', selectedId] })
    },
    onError: (error: any) => {
      console.error('set_member_role error:', error?.message ?? error)
    },
  })
}

/** Remove a member from the selected institution (admin). */
export function useRemoveMember() {
  const qc         = useQueryClient()
  const selectedId = useAppStore((s) => s.selectedInstitutionId)

  return useMutation({
    mutationFn: async (userId: string) => {
      if (!selectedId) throw new Error('Aucun organisme sélectionné')
      const { error } = await supabase.rpc('remove_member', {
        p_user_id:        userId,
        p_institution_id: selectedId,
      })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['institution-members', selectedId] })
    },
  })
}

/** Regenerate invite code for the selected institution (admin). */
export function useRegenerateInviteCode() {
  const qc = useQueryClient()
  const selectedId = useAppStore((s) => s.selectedInstitutionId)
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('regenerate_invite_code', {
        p_institution_id: selectedId!,
      })
      if (error) throw error
      return data as string
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['institution', selectedId] }),
  })
}
