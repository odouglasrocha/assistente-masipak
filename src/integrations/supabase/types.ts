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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      components: {
        Row: {
          common_issues: string[] | null
          created_at: string
          description: string
          id: string
          image_url: string | null
          machine_model: Database["public"]["Enums"]["machine_model"]
          maintenance_interval_hours: number | null
          name: string
          part_number: string | null
          replacement_steps: string[] | null
          specifications: Json | null
          type: Database["public"]["Enums"]["component_type"]
        }
        Insert: {
          common_issues?: string[] | null
          created_at?: string
          description: string
          id?: string
          image_url?: string | null
          machine_model: Database["public"]["Enums"]["machine_model"]
          maintenance_interval_hours?: number | null
          name: string
          part_number?: string | null
          replacement_steps?: string[] | null
          specifications?: Json | null
          type: Database["public"]["Enums"]["component_type"]
        }
        Update: {
          common_issues?: string[] | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          machine_model?: Database["public"]["Enums"]["machine_model"]
          maintenance_interval_hours?: number | null
          name?: string
          part_number?: string | null
          replacement_steps?: string[] | null
          specifications?: Json | null
          type?: Database["public"]["Enums"]["component_type"]
        }
        Relationships: []
      }
      diagnostic_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          metadata: Json | null
          role: Database["public"]["Enums"]["message_role"]
          session_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role: Database["public"]["Enums"]["message_role"]
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role?: Database["public"]["Enums"]["message_role"]
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diagnostic_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "diagnostic_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      diagnostic_sessions: {
        Row: {
          created_at: string
          id: string
          machine_model: Database["public"]["Enums"]["machine_model"]
          resolved: boolean | null
          severity: Database["public"]["Enums"]["problem_severity"] | null
          solution_id: string | null
          status: string
          title: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          machine_model: Database["public"]["Enums"]["machine_model"]
          resolved?: boolean | null
          severity?: Database["public"]["Enums"]["problem_severity"] | null
          solution_id?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          machine_model?: Database["public"]["Enums"]["machine_model"]
          resolved?: boolean | null
          severity?: Database["public"]["Enums"]["problem_severity"] | null
          solution_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diagnostic_sessions_solution_id_fkey"
            columns: ["solution_id"]
            isOneToOne: false
            referencedRelation: "solutions"
            referencedColumns: ["id"]
          },
        ]
      }
      machine_models: {
        Row: {
          created_at: string
          description: string | null
          id: string
          manual_url: string | null
          model: Database["public"]["Enums"]["machine_model"]
          name: string
          specifications: Json | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          manual_url?: string | null
          model: Database["public"]["Enums"]["machine_model"]
          name: string
          specifications?: Json | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          manual_url?: string | null
          model?: Database["public"]["Enums"]["machine_model"]
          name?: string
          specifications?: Json | null
        }
        Relationships: []
      }
      maintenance_history: {
        Row: {
          action: string
          component_id: string | null
          id: string
          machine_model: Database["public"]["Enums"]["machine_model"]
          notes: string | null
          performed_at: string
          user_id: string | null
        }
        Insert: {
          action: string
          component_id?: string | null
          id?: string
          machine_model: Database["public"]["Enums"]["machine_model"]
          notes?: string | null
          performed_at?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          component_id?: string | null
          id?: string
          machine_model?: Database["public"]["Enums"]["machine_model"]
          notes?: string | null
          performed_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_history_component_id_fkey"
            columns: ["component_id"]
            isOneToOne: false
            referencedRelation: "components"
            referencedColumns: ["id"]
          },
        ]
      }
      solutions: {
        Row: {
          component_id: string | null
          created_at: string
          estimated_time_minutes: number | null
          id: string
          keywords: string[]
          machine_model: Database["public"]["Enums"]["machine_model"]
          problem_description: string
          safety_warnings: string[] | null
          severity: Database["public"]["Enums"]["problem_severity"]
          solution_steps: string[]
          title: string
          tools_required: string[] | null
          updated_at: string
        }
        Insert: {
          component_id?: string | null
          created_at?: string
          estimated_time_minutes?: number | null
          id?: string
          keywords: string[]
          machine_model: Database["public"]["Enums"]["machine_model"]
          problem_description: string
          safety_warnings?: string[] | null
          severity: Database["public"]["Enums"]["problem_severity"]
          solution_steps: string[]
          title: string
          tools_required?: string[] | null
          updated_at?: string
        }
        Update: {
          component_id?: string | null
          created_at?: string
          estimated_time_minutes?: number | null
          id?: string
          keywords?: string[]
          machine_model?: Database["public"]["Enums"]["machine_model"]
          problem_description?: string
          safety_warnings?: string[] | null
          severity?: Database["public"]["Enums"]["problem_severity"]
          solution_steps?: string[]
          title?: string
          tools_required?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "solutions_component_id_fkey"
            columns: ["component_id"]
            isOneToOne: false
            referencedRelation: "components"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      component_type:
        | "correia"
        | "faca"
        | "mordente"
        | "motor"
        | "sensor"
        | "cilindro"
        | "outro"
      machine_model: "VS_300" | "VS_240"
      message_role: "user" | "assistant" | "system"
      problem_severity: "baixa" | "media" | "alta" | "critica"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      component_type: [
        "correia",
        "faca",
        "mordente",
        "motor",
        "sensor",
        "cilindro",
        "outro",
      ],
      machine_model: ["VS_300", "VS_240"],
      message_role: ["user", "assistant", "system"],
      problem_severity: ["baixa", "media", "alta", "critica"],
    },
  },
} as const
