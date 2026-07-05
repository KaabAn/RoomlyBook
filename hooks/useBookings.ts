import { useMemo } from 'react'
import { Alert } from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAppStore } from '@/store'
import { sendPushNotification } from '@/lib/notifications'
import type { Booking, BookingFilter, BookingStatus } from '@/types'
import type { DbBooking } from '@/lib/database.types'

function mapBooking(r: DbBooking): Booking {
  return {
    id:            r.id,
    institutionId: r.institution_id,
    roomId:        r.room_id,
    date:          r.date,
    startTime:     r.start_time,
    endTime:       r.end_time,
    purpose:       r.purpose,
    association:   r.association,
    contactName:   r.contact_name,
    contactPhone:  r.contact_phone ?? undefined,
    contactEmail:  r.contact_email ?? undefined,
    notes:         r.notes ?? undefined,
    status:        r.status as BookingStatus,
    refuseReason:  r.refuse_reason ?? undefined,
    requestedBy:   r.requested_by ?? undefined,
    validatedBy:   r.validated_by ?? undefined,
    reminderSent:  r.reminder_sent,
    createdAt:     r.created_at,
    updatedAt:     r.updated_at,
  }
}

/** Returns bookings filtered by optional criteria. RLS ensures scope (admin sees institution, user sees own). */
export function useBookings(filter?: BookingFilter) {
  const institutionId = useAppStore((s) => s.selectedInstitutionId)
  const memberRole    = useAppStore((s) => s.memberRole)
  const userId        = useAppStore((s) => s.session?.user.id)

  const queryKey = ['bookings', institutionId, memberRole, userId, filter]

  const { data = [] } = useQuery({
    queryKey,
    queryFn: async () => {
      let q = supabase.from('bookings').select('*')

      if (institutionId && memberRole === 'admin') {
        q = q.eq('institution_id', institutionId)
      } else if (userId) {
        q = q.eq('requested_by', userId)
      }
      if (filter?.institutionId) {
        q = q.eq('institution_id', filter.institutionId)
      }
      if (filter?.roomId)   q = q.eq('room_id', filter.roomId)
      if (filter?.dateFrom) q = q.gte('date', filter.dateFrom)
      if (filter?.dateTo)   q = q.lte('date', filter.dateTo)
      if (filter?.status?.length) {
        q = q.in('status', filter.status)
      }

      q = q.order('date').order('start_time')

      const { data, error } = await q
      if (error) throw error
      return (data as DbBooking[]).map(mapBooking)
    },
    enabled: !!institutionId,
  })

  return data
}

/** Pending and in-progress bookings for the selected institution (admin badge). */
export function usePendingBookings() {
  return useBookings({ status: ['pending', 'inProgress'] })
}

/** Profile full name for a given user id (cached, used in admin cards). */
export function useProfileName(userId: string | undefined) {
  const { data } = useQuery({
    queryKey: ['profile-name', userId],
    queryFn: async () => {
      const { data } = await supabase.rpc('get_profile_name', { p_user_id: userId! })
      return data as string | null
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  })
  return data ?? null
}

/** Validated bookings that overlap with the given room/date/time (for conflict warning in form). */
export function useValidatedConflicts(
  roomId:    string | undefined,
  date:      string,
  startTime: string,
  endTime:   string,
) {
  const timeOk = /^\d{2}:\d{2}$/.test(startTime) && /^\d{2}:\d{2}$/.test(endTime) && startTime < endTime
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(date)

  const { data = [] } = useQuery({
    queryKey: ['validated-conflicts', roomId, date, startTime, endTime],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select('id, start_time, end_time, association')
        .eq('room_id', roomId!)
        .eq('date', date)
        .eq('status', 'validated')
        .lt('start_time', endTime)
        .gt('end_time', startTime)
      if (error) throw error
      return (data ?? []) as Array<{ id: string; start_time: string; end_time: string; association: string }>
    },
    enabled: !!roomId && dateOk && timeOk,
    staleTime: 30_000,
  })

  return data
}

/** Upcoming validated bookings. */
export function useUpcomingBookings(limit?: number) {
  const today = new Date().toISOString().split('T')[0]
  const all = useBookings({ status: ['validated'], dateFrom: today })
  return useMemo(() => (limit ? all.slice(0, limit) : all), [all, limit])
}

interface SubmitBookingInput {
  roomId: string
  date: string
  startTime: string
  endTime: string
  purpose: string
  association: string
  contactName: string
  contactPhone?: string
  contactEmail?: string
  notes?: string
}

export function useBookingActions() {
  const qc            = useQueryClient()
  const institutionId = useAppStore((s) => s.selectedInstitutionId)
  const session       = useAppStore((s) => s.session)

  const invalidate = () => qc.invalidateQueries({ queryKey: ['bookings'] })

  const notifyRequester = async (bookingId: string, title: string, body: string) => {
    try {
      const { data: token } = await supabase.rpc('get_booking_requester_token', { p_booking_id: bookingId })
      if (token) {
        await sendPushNotification(token, { type: 'booking_confirmed', bookingId, title, body })
      }
    } catch {}
  }

  const validateMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('set_booking_status', {
        p_booking_id: id,
        p_status:     'validated',
      })
      if (error) throw error
      await notifyRequester(id, '✅ Réservation validée', 'Votre demande de réservation a été acceptée.')
    },
    onSuccess: invalidate,
    onError: (e: any) => Alert.alert('Erreur validation', e?.message ?? String(e)),
  })

  const refuseMut = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const { error } = await supabase.rpc('set_booking_status', {
        p_booking_id:    id,
        p_status:        'refused',
        p_refuse_reason: reason,
      })
      if (error) throw error
      await notifyRequester(id, '❌ Réservation refusée', 'Votre demande de réservation a été refusée.')
    },
    onSuccess: invalidate,
    onError: (e: any) => Alert.alert('Erreur refus', e?.message ?? String(e)),
  })

  const submit = async (data: SubmitBookingInput): Promise<void> => {
    if (!institutionId) throw new Error('no_institution')

    const { error } = await supabase.from('bookings').insert({
      institution_id: institutionId,
      room_id:        data.roomId,
      requested_by:   session?.user.id,
      date:           data.date,
      start_time:     data.startTime,
      end_time:       data.endTime,
      purpose:        data.purpose,
      association:    data.association,
      contact_name:   data.contactName,
      contact_phone:  data.contactPhone,
      contact_email:  data.contactEmail,
      notes:          data.notes,
      status:         'pending',
      reminder_sent:  false,
    })

    if (error) {
      if (error.message?.includes('conflict')) throw new Error('conflict')
      throw error
    }

    invalidate()

    // Notifier les admins de l'organisme
    try {
      const { data: tokens } = await supabase.rpc('get_institution_admin_tokens', {
        p_institution_id: institutionId,
      })
      await Promise.all(
        (tokens ?? []).map((row: { push_token: string }) =>
          sendPushNotification(row.push_token, {
            type:      'booking_pending',
            bookingId: '',
            title:     '📋 Nouvelle demande de réservation',
            body:      `${data.purpose} · ${data.date} ${data.startTime}–${data.endTime}`,
          })
        )
      )
    } catch {
      // Échec notif silencieux — ne pas bloquer la soumission
    }
  }

  return {
    validate: (id: string) => validateMut.mutate(id),
    refuse:   (id: string, reason: string) => refuseMut.mutate({ id, reason }),
    submit,
  }
}
