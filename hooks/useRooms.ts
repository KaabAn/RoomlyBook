import { useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAppStore } from '@/store'
import { COLORS } from '@/constants'
import type { Room } from '@/types'
import type { DbRoom } from '@/lib/database.types'

function mapRoom(r: DbRoom): Room {
  return {
    id:            r.id,
    institutionId: r.institution_id,
    name:          r.name,
    description:   r.description ?? undefined,
    capacity:      r.capacity,
    floor:         r.floor,
    isOpen:        r.is_open,
    equipment:     r.equipment,
    color:         r.color,
    mapX:          r.map_x ?? undefined,
    mapY:          r.map_y ?? undefined,
    mapW:          r.map_w ?? undefined,
    mapH:          r.map_h ?? undefined,
    photoUrl:      r.photo_url ?? undefined,
    createdAt:     r.created_at,
    updatedAt:     r.updated_at,
  }
}

/** All rooms for the selected institution. */
export function useRooms(floorFilter?: number) {
  const institutionId = useAppStore((s) => s.selectedInstitutionId)
  const { data = [] } = useQuery({
    queryKey: ['rooms', institutionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('institution_id', institutionId!)
        .order('floor')
        .order('name')
      if (error) throw error
      return (data as DbRoom[]).map(mapRoom)
    },
    enabled: !!institutionId,
  })

  return useMemo(() => {
    if (floorFilter === undefined) return data
    return data.filter((r) => r.floor === floorFilter)
  }, [data, floorFilter])
}

/** Single room by id. */
export function useRoom(id: string | undefined) {
  const { data } = useQuery({
    queryKey: ['room', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', id!)
        .single()
      if (error) throw error
      return mapRoom(data as DbRoom)
    },
    enabled: !!id,
  })
  return data
}

/** Unique sorted floors for the selected institution. */
export function useFloors() {
  const rooms = useRooms()
  return useMemo(() => [...new Set(rooms.map((r) => r.floor))].sort(), [rooms])
}

type AddRoomInput = Omit<Room, 'id' | 'institutionId' | 'createdAt' | 'updatedAt'>

export function useRoomActions() {
  const qc            = useQueryClient()
  const institutionId = useAppStore((s) => s.selectedInstitutionId)
  const rooms         = useRooms()

  const invalidate = () => qc.invalidateQueries({ queryKey: ['rooms', institutionId] })

  const addMut = useMutation({
    mutationFn: async (room: AddRoomInput) => {
      const { error } = await supabase.from('rooms').insert({
        institution_id: institutionId!,
        name:           room.name,
        description:    room.description,
        capacity:       room.capacity,
        floor:          room.floor,
        is_open:        room.isOpen,
        equipment:      room.equipment,
        color:          room.color || COLORS.roomColors[rooms.length % COLORS.roomColors.length],
        map_x:          room.mapX,
        map_y:          room.mapY,
        map_w:          room.mapW,
        map_h:          room.mapH,
        photo_url:      room.photoUrl,
      })
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  const updateMut = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Room> }) => {
      const update: Record<string, unknown> = {}
      if (patch.name        !== undefined) update.name        = patch.name
      if (patch.description !== undefined) update.description = patch.description
      if (patch.capacity    !== undefined) update.capacity    = patch.capacity
      if (patch.floor       !== undefined) update.floor       = patch.floor
      if (patch.isOpen      !== undefined) update.is_open     = patch.isOpen
      if (patch.equipment   !== undefined) update.equipment   = patch.equipment
      if (patch.color       !== undefined) update.color       = patch.color
      if (patch.mapX        !== undefined) update.map_x       = patch.mapX
      if (patch.mapY        !== undefined) update.map_y       = patch.mapY
      if (patch.mapW        !== undefined) update.map_w       = patch.mapW
      if (patch.mapH        !== undefined) update.map_h       = patch.mapH
      if (patch.photoUrl    !== undefined) update.photo_url   = patch.photoUrl
      const { error } = await supabase.from('rooms').update(update).eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  const deleteMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('rooms').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  const toggleMut = useMutation({
    mutationFn: async ({ id, newIsOpen }: { id: string; newIsOpen: boolean }) => {
      const { error } = await supabase.from('rooms').update({ is_open: newIsOpen }).eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  return {
    addRoom:        (room: AddRoomInput) => addMut.mutate(room),
    updateRoom:     (id: string, patch: Partial<Room>) => updateMut.mutate({ id, patch }),
    deleteRoom:     (id: string) => deleteMut.mutate(id),
    toggleRoomOpen: (id: string, newIsOpen: boolean) => toggleMut.mutate({ id, newIsOpen }),
  }
}
