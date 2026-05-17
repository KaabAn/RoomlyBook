// ─── Entités métier ───────────────────────────────────────────────────────────

export type BookingStatus = 'pending' | 'inProgress' | 'validated' | 'refused'

export type OrgStatus = 'pending' | 'active' | 'suspended'

export type UserRole = 'admin' | 'member'

export type OrgType = 'mosque' | 'association' | 'school' | 'center' | 'other'

export interface Institution {
  id: string
  type: OrgType
  name: string
  description?: string
  logoUrl?: string
  address: string
  addressLat?: number
  addressLon?: number
  phone?: string
  email?: string
  defaultLanguage: 'fr' | 'ar' | 'en'
  reminderHoursBefore: number[]
  status: OrgStatus
  inviteCode?: string
  createdBy?: string
  createdAt: string
}

export interface Room {
  id: string
  institutionId: string
  name: string
  description?: string
  capacity: number
  floor: number
  isOpen: boolean
  equipment: string[]
  color: string
  mapX?: number
  mapY?: number
  mapW?: number
  mapH?: number
  photoUrl?: string
  createdAt: string
  updatedAt: string
}

export interface Booking {
  id: string
  institutionId: string
  roomId: string
  room?: Room
  date: string           // YYYY-MM-DD
  startTime: string      // HH:mm
  endTime: string        // HH:mm
  purpose: string
  association: string
  contactName: string
  contactPhone?: string
  contactEmail?: string
  notes?: string
  status: BookingStatus
  refuseReason?: string
  requestedBy?: string
  validatedBy?: string
  reminderSent: boolean
  createdAt: string
  updatedAt: string
}

export interface UserProfile {
  id: string
  fullName: string | null
  phone: string | null
  pushToken: string | null
  language: string
  isSuperadmin: boolean
  createdAt: string
  updatedAt: string
}

// ─── Formulaires ──────────────────────────────────────────────────────────────

export interface BookingFormValues {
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

export interface RoomFormValues {
  name: string
  description?: string
  capacity: number
  floor: number
  isOpen: boolean
  equipment: string[]
  color: string
}

// ─── Filtres & vues ───────────────────────────────────────────────────────────

export type ViewPeriod = 'day' | 'week' | 'month' | 'year'

export interface BookingFilter {
  status?: BookingStatus[]
  roomId?: string
  dateFrom?: string
  dateTo?: string
  institutionId?: string
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface NotificationPayload {
  type: 'booking_confirmed' | 'booking_refused' | 'booking_reminder' | 'booking_pending'
  bookingId: string
  title: string
  body: string
}
