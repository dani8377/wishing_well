// Manually maintained until `supabase gen types typescript` can be run against a linked project.

export type Database = {
  public: {
    Tables: {
      fountains: {
        Row: {
          id: string
          slug: string
          name: string
          description: string | null
          is_active: boolean
          geo_lock: Record<string, unknown> | null
          time_lock: Record<string, unknown> | null
          created_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          description?: string | null
          is_active?: boolean
          geo_lock?: Record<string, unknown> | null
          time_lock?: Record<string, unknown> | null
          created_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          description?: string | null
          is_active?: boolean
          geo_lock?: Record<string, unknown> | null
          time_lock?: Record<string, unknown> | null
          created_at?: string
        }
        Relationships: []
      }
      wishes: {
        Row: {
          id: string
          fountain_id: string
          session_token: string
          body: string
          coin_count: number
          is_fulfilled: boolean
          fulfilled_at: string | null
          fulfilled_by: string | null
          is_hidden: boolean
          created_at: string
        }
        Insert: {
          id?: string
          fountain_id: string
          session_token: string
          body: string
          coin_count?: number
          is_fulfilled?: boolean
          fulfilled_at?: string | null
          fulfilled_by?: string | null
          is_hidden?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          fountain_id?: string
          session_token?: string
          body?: string
          coin_count?: number
          is_fulfilled?: boolean
          fulfilled_at?: string | null
          fulfilled_by?: string | null
          is_hidden?: boolean
          created_at?: string
        }
        Relationships: []
      }
      coins: {
        Row: {
          id: string
          wish_id: string
          fountain_id: string
          session_token: string
          amount_cents: number
          payment_id: string | null
          payment_status: 'mock' | 'pending' | 'succeeded' | 'refunded'
          coin_metadata: Record<string, unknown> | null
          created_at: string
        }
        Insert: {
          id?: string
          wish_id: string
          fountain_id: string
          session_token: string
          amount_cents?: number
          payment_id?: string | null
          payment_status?: 'mock' | 'pending' | 'succeeded' | 'refunded'
          coin_metadata?: Record<string, unknown> | null
          created_at?: string
        }
        Update: {
          id?: string
          wish_id?: string
          fountain_id?: string
          session_token?: string
          amount_cents?: number
          payment_id?: string | null
          payment_status?: 'mock' | 'pending' | 'succeeded' | 'refunded'
          coin_metadata?: Record<string, unknown> | null
          created_at?: string
        }
        Relationships: []
      }
      sessions: {
        Row: {
          token_hash: string
          fountain_id: string | null
          first_seen_at: string
          last_seen_at: string
          wish_count: number
          coin_count: number
        }
        Insert: {
          token_hash: string
          fountain_id?: string | null
          first_seen_at?: string
          last_seen_at?: string
          wish_count?: number
          coin_count?: number
        }
        Update: {
          token_hash?: string
          fountain_id?: string | null
          first_seen_at?: string
          last_seen_at?: string
          wish_count?: number
          coin_count?: number
        }
        Relationships: []
      }
      comments: {
        Row: {
          id: string
          wish_id: string
          session_token: string
          body: string
          is_hidden: boolean
          created_at: string
        }
        Insert: {
          id?: string
          wish_id: string
          session_token: string
          body: string
          is_hidden?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          wish_id?: string
          session_token?: string
          body?: string
          is_hidden?: boolean
          created_at?: string
        }
        Relationships: []
      }
      fulfillments: {
        Row: {
          id: string
          wish_id: string
          fulfilled_by: string
          note: string | null
          evidence_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          wish_id: string
          fulfilled_by: string
          note?: string | null
          evidence_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          wish_id?: string
          fulfilled_by?: string
          note?: string | null
          evidence_url?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
