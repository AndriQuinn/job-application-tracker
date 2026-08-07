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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          application_id: string
          company: string | null
          date_added: string | null
          date_applied: string | null
          employment_type:
            | Database["public"]["Enums"]["employment_type_enum"]
            | null
          followup_date: string | null
          info: string | null
          job_source: string | null
          job_url: string | null
          location: string | null
          position: string | null
          recruit_email: string | null
          recruit_name: string | null
          referral: string | null
          salary_range: string | null
          status: Database["public"]["Enums"]["application_status"] | null
          user_id: string
        }
        Insert: {
          application_id?: string
          company?: string | null
          date_added?: string | null
          date_applied?: string | null
          employment_type?:
            | Database["public"]["Enums"]["employment_type_enum"]
            | null
          followup_date?: string | null
          info?: string | null
          job_source?: string | null
          job_url?: string | null
          location?: string | null
          position?: string | null
          recruit_email?: string | null
          recruit_name?: string | null
          referral?: string | null
          salary_range?: string | null
          status?: Database["public"]["Enums"]["application_status"] | null
          user_id?: string
        }
        Update: {
          application_id?: string
          company?: string | null
          date_added?: string | null
          date_applied?: string | null
          employment_type?:
            | Database["public"]["Enums"]["employment_type_enum"]
            | null
          followup_date?: string | null
          info?: string | null
          job_source?: string | null
          job_url?: string | null
          location?: string | null
          position?: string | null
          recruit_email?: string | null
          recruit_name?: string | null
          referral?: string | null
          salary_range?: string | null
          status?: Database["public"]["Enums"]["application_status"] | null
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          first_name: string | null
          last_name: string | null
          name: string | null
          password: string | null
          provider: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          last_name?: string | null
          name?: string | null
          password?: string | null
          provider?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          last_name?: string | null
          name?: string | null
          password?: string | null
          provider?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_application_stats: {
        Args: never
        Returns: {
          applied: number
          interview: number
          offer: number
          rejected: number
          total: number
        }[]
      }
      get_applications_by_status: {
        Args: { p_status: Database["public"]["Enums"]["application_status"] }
        Returns: {
          application_id: string
          company: string | null
          date_added: string | null
          date_applied: string | null
          employment_type:
            | Database["public"]["Enums"]["employment_type_enum"]
            | null
          followup_date: string | null
          info: string | null
          job_source: string | null
          job_url: string | null
          location: string | null
          position: string | null
          recruit_email: string | null
          recruit_name: string | null
          referral: string | null
          salary_range: string | null
          status: Database["public"]["Enums"]["application_status"] | null
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "applications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_applied_applications: {
        Args: never
        Returns: {
          application_id: string
          company: string | null
          date_added: string | null
          date_applied: string | null
          employment_type:
            | Database["public"]["Enums"]["employment_type_enum"]
            | null
          followup_date: string | null
          info: string | null
          job_source: string | null
          job_url: string | null
          location: string | null
          position: string | null
          recruit_email: string | null
          recruit_name: string | null
          referral: string | null
          salary_range: string | null
          status: Database["public"]["Enums"]["application_status"] | null
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "applications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_recent_applications: {
        Args: never
        Returns: {
          application_id: string
          company: string | null
          date_added: string | null
          date_applied: string | null
          employment_type:
            | Database["public"]["Enums"]["employment_type_enum"]
            | null
          followup_date: string | null
          info: string | null
          job_source: string | null
          job_url: string | null
          location: string | null
          position: string | null
          recruit_email: string | null
          recruit_name: string | null
          referral: string | null
          salary_range: string | null
          status: Database["public"]["Enums"]["application_status"] | null
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "applications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
    }
    Enums: {
      application_status: "applied" | "interview" | "offer" | "rejected"
      employment_type_enum:
        | "Full-Time"
        | "Part-Time"
        | "Contract"
        | "Freelance"
        | "Internship"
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
      application_status: ["applied", "interview", "offer", "rejected"],
      employment_type_enum: [
        "Full-Time",
        "Part-Time",
        "Contract",
        "Freelance",
        "Internship",
      ],
    },
  },
} as const
