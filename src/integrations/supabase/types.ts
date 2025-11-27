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
      farms: {
        Row: {
          county: string
          created_at: string | null
          farm_name: string
          id: string
          latitude: number | null
          longitude: number | null
          sub_county: string | null
          total_area_hectares: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          county: string
          created_at?: string | null
          farm_name: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          sub_county?: string | null
          total_area_hectares?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          county?: string
          created_at?: string | null
          farm_name?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          sub_county?: string | null
          total_area_hectares?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "farms_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          confidence_score: number | null
          created_at: string | null
          crop_type: string
          farm_id: string | null
          id: string
          planting_area_hectares: number | null
          predicted_yield: number | null
          predicted_yield_unit: string | null
          prediction_date: string | null
          season: string
          soil_data: Json | null
          user_id: string | null
          weather_data: Json | null
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string | null
          crop_type: string
          farm_id?: string | null
          id?: string
          planting_area_hectares?: number | null
          predicted_yield?: number | null
          predicted_yield_unit?: string | null
          prediction_date?: string | null
          season: string
          soil_data?: Json | null
          user_id?: string | null
          weather_data?: Json | null
        }
        Update: {
          confidence_score?: number | null
          created_at?: string | null
          crop_type?: string
          farm_id?: string | null
          id?: string
          planting_area_hectares?: number | null
          predicted_yield?: number | null
          predicted_yield_unit?: string | null
          prediction_date?: string | null
          season?: string
          soil_data?: Json | null
          user_id?: string | null
          weather_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "predictions_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "predictions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          role: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          role?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      recommendations: {
        Row: {
          created_at: string | null
          estimated_cost: number | null
          expected_revenue: number | null
          farm_id: string | null
          fertilizer_amount: number | null
          fertilizer_type: string | null
          fertilizer_unit: string | null
          id: string
          irrigation_recommendation: string | null
          pest_control: string | null
          planting_date: string | null
          prediction_id: string | null
        }
        Insert: {
          created_at?: string | null
          estimated_cost?: number | null
          expected_revenue?: number | null
          farm_id?: string | null
          fertilizer_amount?: number | null
          fertilizer_type?: string | null
          fertilizer_unit?: string | null
          id?: string
          irrigation_recommendation?: string | null
          pest_control?: string | null
          planting_date?: string | null
          prediction_id?: string | null
        }
        Update: {
          created_at?: string | null
          estimated_cost?: number | null
          expected_revenue?: number | null
          farm_id?: string | null
          fertilizer_amount?: number | null
          fertilizer_type?: string | null
          fertilizer_unit?: string | null
          id?: string
          irrigation_recommendation?: string | null
          pest_control?: string | null
          planting_date?: string | null
          prediction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recommendations_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recommendations_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      soil_data: {
        Row: {
          created_at: string | null
          farm_id: string | null
          id: string
          moisture_content: number | null
          nitrogen: number | null
          organic_matter: number | null
          ph_level: number | null
          phosphorus: number | null
          potassium: number | null
          soil_type: string
          tested_date: string | null
        }
        Insert: {
          created_at?: string | null
          farm_id?: string | null
          id?: string
          moisture_content?: number | null
          nitrogen?: number | null
          organic_matter?: number | null
          ph_level?: number | null
          phosphorus?: number | null
          potassium?: number | null
          soil_type: string
          tested_date?: string | null
        }
        Update: {
          created_at?: string | null
          farm_id?: string | null
          id?: string
          moisture_content?: number | null
          nitrogen?: number | null
          organic_matter?: number | null
          ph_level?: number | null
          phosphorus?: number | null
          potassium?: number | null
          soil_type?: string
          tested_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "soil_data_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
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
    Enums: {},
  },
} as const
