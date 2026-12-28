export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      activity_events: {
        Row: {
          created_at: string
          episode_number: number | null
          following_id: string | null
          id: string
          kind: string
          media_type: string | null
          season_number: number | null
          target_id: string | null
          tmdb_id: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          episode_number?: number | null
          following_id?: string | null
          id?: string
          kind: string
          media_type?: string | null
          season_number?: number | null
          target_id?: string | null
          tmdb_id?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          episode_number?: number | null
          following_id?: string | null
          id?: string
          kind?: string
          media_type?: string | null
          season_number?: number | null
          target_id?: string | null
          tmdb_id?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_events_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          body: string
          created_at: string
          has_spoiler: boolean
          id: string
          is_deleted: boolean
          parent_id: string | null
          target_id: string
          target_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          has_spoiler?: boolean
          id?: string
          is_deleted?: boolean
          parent_id?: string | null
          target_id: string
          target_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          has_spoiler?: boolean
          id?: string
          is_deleted?: boolean
          parent_id?: string | null
          target_id?: string
          target_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_logs: {
        Row: {
          comment: string | null
          created_at: string
          episode_number: number
          has_spoiler: boolean
          id: string
          rating: number | null
          season_number: number
          tmdb_show_id: number
          user_id: string
          watched_on: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          episode_number: number
          has_spoiler?: boolean
          id?: string
          rating?: number | null
          season_number: number
          tmdb_show_id: number
          user_id: string
          watched_on?: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          episode_number?: number
          has_spoiler?: boolean
          id?: string
          rating?: number | null
          season_number?: number
          tmdb_show_id?: number
          user_id?: string
          watched_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          media_type: string
          position: number
          tmdb_id: number
          user_id: string
        }
        Insert: {
          media_type?: string
          position: number
          tmdb_id: number
          user_id: string
        }
        Update: {
          media_type?: string
          position?: number
          tmdb_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_tmdb_id_media_type_fkey"
            columns: ["tmdb_id", "media_type"]
            isOneToOne: false
            referencedRelation: "titles"
            referencedColumns: ["tmdb_id", "media_type"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      list_items: {
        Row: {
          id: string
          list_id: string
          media_type: string
          note: string
          position: number
          tmdb_id: number
        }
        Insert: {
          id?: string
          list_id: string
          media_type: string
          note?: string
          position: number
          tmdb_id: number
        }
        Update: {
          id?: string
          list_id?: string
          media_type?: string
          note?: string
          position?: number
          tmdb_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "list_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "list_items_tmdb_id_media_type_fkey"
            columns: ["tmdb_id", "media_type"]
            isOneToOne: false
            referencedRelation: "titles"
            referencedColumns: ["tmdb_id", "media_type"]
          },
        ]
      }
      lists: {
        Row: {
          created_at: string
          description: string
          id: string
          is_public: boolean
          is_ranked: boolean
          slug: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          is_public?: boolean
          is_ranked?: boolean
          slug: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_public?: boolean
          is_ranked?: boolean
          slug?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      logs: {
        Row: {
          created_at: string
          has_spoiler: boolean
          id: string
          is_rewatch: boolean
          liked: boolean
          media_type: string
          rating: number | null
          review_text: string | null
          tmdb_id: number
          user_id: string
          watched_on: string
        }
        Insert: {
          created_at?: string
          has_spoiler?: boolean
          id?: string
          is_rewatch?: boolean
          liked?: boolean
          media_type: string
          rating?: number | null
          review_text?: string | null
          tmdb_id: number
          user_id: string
          watched_on?: string
        }
        Update: {
          created_at?: string
          has_spoiler?: boolean
          id?: string
          is_rewatch?: boolean
          liked?: boolean
          media_type?: string
          rating?: number | null
          review_text?: string | null
          tmdb_id?: number
          user_id?: string
          watched_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "logs_tmdb_id_media_type_fkey"
            columns: ["tmdb_id", "media_type"]
            isOneToOne: false
            referencedRelation: "titles"
            referencedColumns: ["tmdb_id", "media_type"]
          },
          {
            foreignKeyName: "logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string
          created_at: string
          display_name: string
          id: string
          locale: string | null
          username: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string
          created_at?: string
          display_name?: string
          id: string
          locale?: string | null
          username: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string
          created_at?: string
          display_name?: string
          id?: string
          locale?: string | null
          username?: string
        }
        Relationships: []
      }
      reactions: {
        Row: {
          created_at: string
          emoji: string
          target_id: string
          target_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          emoji: string
          target_id: string
          target_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          target_id?: string
          target_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      release_reminders: {
        Row: {
          created_at: string
          release_date: string
          tmdb_id: number
          user_id: string
        }
        Insert: {
          created_at?: string
          release_date: string
          tmdb_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          release_date?: string
          tmdb_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "release_reminders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      social_likes: {
        Row: {
          created_at: string
          target_id: string
          target_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          target_id: string
          target_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          target_id?: string
          target_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      titles: {
        Row: {
          backdrop_path: string | null
          details: Json | null
          genres: Json
          localized_details: Json
          media_type: string
          overview: string
          poster_path: string | null
          title: string
          tmdb_id: number
          updated_at: string
          year: number | null
        }
        Insert: {
          backdrop_path?: string | null
          details?: Json | null
          genres?: Json
          localized_details?: Json
          media_type: string
          overview?: string
          poster_path?: string | null
          title: string
          tmdb_id: number
          updated_at?: string
          year?: number | null
        }
        Update: {
          backdrop_path?: string | null
          details?: Json | null
          genres?: Json
          localized_details?: Json
          media_type?: string
          overview?: string
          poster_path?: string | null
          title?: string
          tmdb_id?: number
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      tmdb_catalog_cache: {
        Row: {
          localized_entries: Json
          section: string
          titles: Json
          updated_at: string
        }
        Insert: {
          localized_entries?: Json
          section: string
          titles?: Json
          updated_at?: string
        }
        Update: {
          localized_entries?: Json
          section?: string
          titles?: Json
          updated_at?: string
        }
        Relationships: []
      }
      tmdb_releases_cache: {
        Row: {
          locale: string
          titles: Json
          updated_at: string
        }
        Insert: {
          locale: string
          titles?: Json
          updated_at?: string
        }
        Update: {
          locale?: string
          titles?: Json
          updated_at?: string
        }
        Relationships: []
      }
      tmdb_season_cache: {
        Row: {
          details: Json
          localized_entries: Json
          season_number: number
          tmdb_show_id: number
          updated_at: string
        }
        Insert: {
          details: Json
          localized_entries?: Json
          season_number: number
          tmdb_show_id: number
          updated_at?: string
        }
        Update: {
          details?: Json
          localized_entries?: Json
          season_number?: number
          tmdb_show_id?: number
          updated_at?: string
        }
        Relationships: []
      }
      tmdb_translation_cache: {
        Row: {
          locale: string
          resource_key: string
          source_text: string
          translated_text: string
          updated_at: string
        }
        Insert: {
          locale: string
          resource_key: string
          source_text: string
          translated_text: string
          updated_at?: string
        }
        Update: {
          locale?: string
          resource_key?: string
          source_text?: string
          translated_text?: string
          updated_at?: string
        }
        Relationships: []
      }
      watchlist: {
        Row: {
          added_at: string
          media_type: string
          tmdb_id: number
          user_id: string
        }
        Insert: {
          added_at?: string
          media_type: string
          tmdb_id: number
          user_id: string
        }
        Update: {
          added_at?: string
          media_type?: string
          tmdb_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watchlist_tmdb_id_media_type_fkey"
            columns: ["tmdb_id", "media_type"]
            isOneToOne: false
            referencedRelation: "titles"
            referencedColumns: ["tmdb_id", "media_type"]
          },
          {
            foreignKeyName: "watchlist_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      reorder_list_items: {
        Args: { p_ids: string[]; p_list: string }
        Returns: undefined
      }
      social_target_owner: { Args: { i: string; t: string }; Returns: boolean }
      social_target_visible: {
        Args: { i: string; t: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
