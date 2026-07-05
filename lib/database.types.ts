export type OrgStatus     = 'pending' | 'active' | 'suspended'
export type OrgType       = 'mosque' | 'association' | 'school' | 'center' | 'other'
export type BookingStatus = 'pending' | 'inProgress' | 'validated' | 'refused'
export type MemberRole    = 'admin' | 'member'

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id:            string
          full_name:     string | null
          phone:         string | null
          push_token:    string | null
          language:      string
          is_superadmin: boolean
          created_at:    string
          updated_at:    string
        }
        Insert: {
          id:            string
          full_name?:    string | null
          phone?:        string | null
          push_token?:   string | null
          language?:     string
          is_superadmin?: boolean
        }
        Update: {
          full_name?:    string | null
          phone?:        string | null
          push_token?:   string | null
          language?:     string
          is_superadmin?: boolean
        }
        Relationships: []
      }
      institutions: {
        Row: {
          id:                    string
          type:                  OrgType
          name:                  string
          description:           string | null
          address:               string
          address_lat:           number | null
          address_lon:           number | null
          phone:                 string | null
          email:                 string | null
          logo_url:              string | null
          default_language:      string
          reminder_hours_before: number[]
          status:                OrgStatus
          invite_code:           string | null
          created_by:            string | null
          created_at:            string
          updated_at:            string
        }
        Insert: {
          type:                   OrgType
          name:                   string
          address:                string
          description?:           string | null
          address_lat?:           number | null
          address_lon?:           number | null
          phone?:                 string | null
          email?:                 string | null
          logo_url?:              string | null
          default_language?:      string
          reminder_hours_before?: number[]
          status?:                OrgStatus
          created_by?:            string | null
        }
        Update: {
          type?:                  OrgType
          name?:                  string
          address?:               string
          description?:           string | null
          address_lat?:           number | null
          address_lon?:           number | null
          phone?:                 string | null
          email?:                 string | null
          logo_url?:              string | null
          default_language?:      string
          reminder_hours_before?: number[]
          status?:                OrgStatus
          invite_code?:           string | null
        }
        Relationships: []
      }
      org_members: {
        Row: {
          id:             string
          institution_id: string
          user_id:        string
          role:           MemberRole
          joined_at:      string
        }
        Insert: {
          institution_id: string
          user_id:        string
          role:           MemberRole
        }
        Update: {
          role?: MemberRole
        }
        Relationships: []
      }
      rooms: {
        Row: {
          id:             string
          institution_id: string
          name:           string
          description:    string | null
          capacity:       number
          floor:          number
          is_open:        boolean
          equipment:      string[]
          color:          string
          map_x:          number | null
          map_y:          number | null
          map_w:          number | null
          map_h:          number | null
          photo_url:      string | null
          created_at:     string
          updated_at:     string
        }
        Insert: {
          institution_id: string
          name:           string
          capacity:       number
          floor:          number
          is_open:        boolean
          equipment:      string[]
          color:          string
          description?:   string | null
          map_x?:         number | null
          map_y?:         number | null
          map_w?:         number | null
          map_h?:         number | null
          photo_url?:     string | null
        }
        Update: {
          name?:        string
          description?: string | null
          capacity?:    number
          floor?:       number
          is_open?:     boolean
          equipment?:   string[]
          color?:       string
          map_x?:       number | null
          map_y?:       number | null
          map_w?:       number | null
          map_h?:       number | null
          photo_url?:   string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          id:             string
          institution_id: string
          room_id:        string
          requested_by:   string | null
          validated_by:   string | null
          date:           string
          start_time:     string
          end_time:       string
          purpose:        string
          association:    string
          contact_name:   string
          contact_phone:  string | null
          contact_email:  string | null
          notes:          string | null
          status:         BookingStatus
          refuse_reason:  string | null
          reminder_sent:  boolean
          created_at:     string
          updated_at:     string
        }
        Insert: {
          institution_id: string
          room_id:        string
          date:           string
          start_time:     string
          end_time:       string
          purpose:        string
          association:    string
          contact_name:   string
          requested_by?:  string | null
          validated_by?:  string | null
          contact_phone?: string | null
          contact_email?: string | null
          notes?:         string | null
          status?:        BookingStatus
          refuse_reason?: string | null
          reminder_sent?: boolean
        }
        Update: {
          status?:        BookingStatus
          validated_by?:  string | null
          refuse_reason?: string | null
          reminder_sent?: boolean
        }
        Relationships: []
      }
    }
    Views:          Record<string, never>
    Enums:          Record<string, never>
    CompositeTypes: Record<string, never>
    Functions: {
      join_by_invite_code: {
        Args:    { p_code: string }
        Returns: { ok?: boolean; error?: string; institution_id?: string; institution_name?: string }
      }
      regenerate_invite_code: {
        Args:    { p_institution_id: string }
        Returns: string
      }
      set_booking_status: {
        Args:    { p_booking_id: string; p_status: string; p_refuse_reason?: string }
        Returns: undefined
      }
      approve_institution: {
        Args:    { p_institution_id: string }
        Returns: undefined
      }
      reject_institution: {
        Args:    { p_institution_id: string }
        Returns: undefined
      }
      set_member_role: {
        Args:    { p_user_id: string; p_institution_id: string; p_role: string }
        Returns: undefined
      }
      get_institution_members: {
        Args:    { p_institution_id: string }
        Returns: Array<{ user_id: string; role: string; full_name: string | null }>
      }
      get_profile_name: {
        Args:    { p_user_id: string }
        Returns: string | null
      }
      delete_account: {
        Args:    Record<string, never>
        Returns: undefined
      }
      remove_member: {
        Args:    { p_user_id: string; p_institution_id: string }
        Returns: undefined
      }
      get_institution_admin_tokens: {
        Args:    { p_institution_id: string }
        Returns: Array<{ push_token: string }>
      }
      get_booking_requester_token: {
        Args:    { p_booking_id: string }
        Returns: string | null
      }
    }
  }
}

// Alias pratiques
export type DbProfile     = Database['public']['Tables']['profiles']['Row']
export type DbInstitution = Database['public']['Tables']['institutions']['Row']
export type DbOrgMember   = Database['public']['Tables']['org_members']['Row']
export type DbRoom        = Database['public']['Tables']['rooms']['Row']
export type DbBooking     = Database['public']['Tables']['bookings']['Row']
