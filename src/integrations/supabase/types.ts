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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      match_participants: {
        Row: {
          created_at: string
          id: string
          is_mvp: boolean
          match_id: string
          side: string
          team_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_mvp?: boolean
          match_id: string
          side: string
          team_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_mvp?: boolean
          match_id?: string
          side?: string
          team_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_participants_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "tournament_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_participants_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "tournament_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          discord_username: string | null
          display_name: string
          favorite_game: string | null
          favorite_games: string[]
          id: string
          level: number
          points: number
          social_links: NonNullable<Json>
          updated_at: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          discord_username?: string | null
          display_name: string
          favorite_game?: string | null
          favorite_games?: string[]
          id?: string
          level?: number
          points?: number
          social_links?: NonNullable<Json>
          updated_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          avatar_path?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          discord_username?: string | null
          display_name?: string
          favorite_game?: string | null
          favorite_games?: string[]
          id?: string
          level?: number
          points?: number
          social_links?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      registration_rewards: {
        Row: {
          tournament_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          tournament_id: string
          user_id: string
        }
        Update: {
          tournament_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registration_rewards_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registration_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      shop_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          price_points: number
          stock: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          price_points: number
          stock?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          price_points?: number
          stock?: number
          updated_at?: string
        }
        Relationships: []
      }
      shop_orders: {
        Row: {
          admin_notes: string | null
          created_at: string
          id: string
          item_id: string
          points_spent: number
          status: Database["public"]["Enums"]["shop_order_status"]
          updated_at: string
          user_id: string
          user_notes: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          item_id: string
          points_spent: number
          status?: Database["public"]["Enums"]["shop_order_status"]
          updated_at?: string
          user_id: string
          user_notes?: string | null
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          item_id?: string
          points_spent?: number
          status?: Database["public"]["Enums"]["shop_order_status"]
          updated_at?: string
          user_id?: string
          user_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_orders_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "shop_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      site_data: {
        Row: {
          data: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      tournament_matches: {
        Row: {
          created_at: string
          id: string
          match_order: number | null
          notes: string | null
          round: string | null
          scheduled_at: string | null
          score_a: number | null
          score_b: number | null
          side_a_team_id: string | null
          side_a_user_id: string | null
          side_b_team_id: string | null
          side_b_user_id: string | null
          status: Database["public"]["Enums"]["match_status"]
          tournament_id: string
          updated_at: string
          winner_side: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          match_order?: number | null
          notes?: string | null
          round?: string | null
          scheduled_at?: string | null
          score_a?: number | null
          score_b?: number | null
          side_a_team_id?: string | null
          side_a_user_id?: string | null
          side_b_team_id?: string | null
          side_b_user_id?: string | null
          status?: Database["public"]["Enums"]["match_status"]
          tournament_id: string
          updated_at?: string
          winner_side?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          match_order?: number | null
          notes?: string | null
          round?: string | null
          scheduled_at?: string | null
          score_a?: number | null
          score_b?: number | null
          side_a_team_id?: string | null
          side_a_user_id?: string | null
          side_b_team_id?: string | null
          side_b_user_id?: string | null
          status?: Database["public"]["Enums"]["match_status"]
          tournament_id?: string
          updated_at?: string
          winner_side?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tournament_matches_side_a_team_id_fkey"
            columns: ["side_a_team_id"]
            isOneToOne: false
            referencedRelation: "tournament_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_matches_side_b_team_id_fkey"
            columns: ["side_b_team_id"]
            isOneToOne: false
            referencedRelation: "tournament_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_matches_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_registrations: {
        Row: {
          admin_notes: string | null
          age: number | null
          created_at: string
          discord_username: string | null
          id: string
          in_game_id: string | null
          notes: string | null
          real_name: string | null
          status: Database["public"]["Enums"]["registration_status"]
          team_id: string | null
          tournament_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          age?: number | null
          created_at?: string
          discord_username?: string | null
          id?: string
          in_game_id?: string | null
          notes?: string | null
          real_name?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          team_id?: string | null
          tournament_id: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          age?: number | null
          created_at?: string
          discord_username?: string | null
          id?: string
          in_game_id?: string | null
          notes?: string | null
          real_name?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          team_id?: string | null
          tournament_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_registrations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "tournament_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_registrations_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      tournament_teams: {
        Row: {
          captain_user_id: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          tournament_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          captain_user_id?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          tournament_id: string
          updated_at?: string
        }
        Update: {
          captain_user_id?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          tournament_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_teams_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          created_at: string
          description: string | null
          game: string
          id: string
          image_url: string | null
          max_participants: number
          prize: string | null
          start_date: string
          status: Database["public"]["Enums"]["tournament_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          game: string
          id?: string
          image_url?: string | null
          max_participants?: number
          prize?: string | null
          start_date: string
          status?: Database["public"]["Enums"]["tournament_status"]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          game?: string
          id?: string
          image_url?: string | null
          max_participants?: number
          prize?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["tournament_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitor_counter: {
        Row: {
          count: number
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          id?: number
          updated_at?: string
        }
        Update: {
          count?: number
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      user_tournament_stats: {
        Row: {
          matches_played: number | null
          matches_won: number | null
          mvp_count: number | null
          tournaments_count: number | null
          tournaments_won: number | null
          user_id: string | null
          win_rate: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      adjust_member_rewards: {
        Args: { _amount: number; _kind: string; _user_id: string }
        Returns: Json
      }
      get_tournament_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          participant_count: number
          tournament_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_visitor_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      redeem_shop_item: {
        Args: { _item_id: string; _user_notes: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      match_status: "scheduled" | "live" | "completed" | "cancelled"
      registration_status: "pending" | "approved" | "rejected"
      shop_order_status: "pending" | "fulfilled" | "cancelled"
      tournament_status:
        | "upcoming"
        | "open"
        | "in_progress"
        | "completed"
        | "cancelled"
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
    Enums: {
      app_role: ["admin", "moderator", "user"],
      match_status: ["scheduled", "live", "completed", "cancelled"],
      registration_status: ["pending", "approved", "rejected"],
      shop_order_status: ["pending", "fulfilled", "cancelled"],
      tournament_status: [
        "upcoming",
        "open",
        "in_progress",
        "completed",
        "cancelled",
      ],
    },
  },
} as const
