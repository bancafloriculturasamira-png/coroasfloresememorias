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
      contact_submissions: {
        Row: {
          created_at: string
          id: string
          local_entrega: string
          mensagem: string | null
          nome: string
          telefone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          local_entrega: string
          mensagem?: string | null
          nome: string
          telefone: string
        }
        Update: {
          created_at?: string
          id?: string
          local_entrega?: string
          mensagem?: string | null
          nome?: string
          telefone?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          client_token: string
          created_at: string
          delivered_at: string | null
          delivered_to: string | null
          delivery_date: string
          delivery_place: string
          delivery_time: string
          honoree_name: string
          id: string
          notes: string | null
          order_number: number
          phone: string
          product_id: string | null
          product_image: string | null
          product_name: string
          product_price: number | null
          ready_photo_url: string | null
          responsible_name: string
          ribbon_text: string
          seen: boolean
          sender_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          address: string
          client_token: string
          created_at?: string
          delivered_at?: string | null
          delivered_to?: string | null
          delivery_date: string
          delivery_place: string
          delivery_time: string
          honoree_name: string
          id?: string
          notes?: string | null
          order_number?: number
          phone: string
          product_id?: string | null
          product_image?: string | null
          product_name: string
          product_price?: number | null
          ready_photo_url?: string | null
          responsible_name: string
          ribbon_text: string
          seen?: boolean
          sender_name: string
          status?: string
        }
        Update: {
          address?: string
          client_token?: string
          created_at?: string
          delivered_at?: string | null
          delivered_to?: string | null
          delivery_date?: string
          delivery_place?: string
          delivery_time?: string
          honoree_name?: string
          id?: string
          notes?: string | null
          order_number?: number
          phone?: string
          product_id?: string | null
          product_image?: string | null
          product_name?: string
          product_price?: number | null
          ready_photo_url?: string | null
          responsible_name?: string
          ribbon_text?: string
          seen?: boolean
          sender_name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          available: boolean
          created_at: string
          description: string
          id: string
          image_key: string | null
          image_url: string | null
          name: string
          price: number
          promo_price: number | null
          size: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          created_at?: string
          description?: string
          id?: string
          image_key?: string | null
          image_url?: string | null
          name: string
          price?: number
          promo_price?: number | null
          size?: string
          sort_order?: number
        }
        Update: {
          available?: boolean
          created_at?: string
          description?: string
          id?: string
          image_key?: string | null
          image_url?: string | null
          name?: string
          price?: number
          promo_price?: number | null
          size?: string
          sort_order?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_order: {
        Args: {
          _address: string
          _client_token: string
          _delivery_date: string
          _delivery_place: string
          _delivery_time: string
          _honoree_name: string
          _notes: string
          _phone: string
          _product_id: string
          _responsible_name: string
          _ribbon_text: string
          _sender_name: string
        }
        Returns: {
          created_at: string
          image_key: string
          order_number: number
          product_image: string
          product_name: string
          product_price: number
        }[]
      }
      get_order_delivery_tracking: {
        Args: { _token: string }
        Returns: {
          delivered_at: string
          delivered_to: string
          delivery_date: string
          delivery_time: string
          honoree_name: string
          order_number: number
          product_name: string
          ready_photo_url: string
          status: string
        }[]
      }
      get_order_tracking: {
        Args: { _token: string }
        Returns: {
          delivery_date: string
          delivery_time: string
          honoree_name: string
          order_number: number
          product_name: string
          ready_photo_url: string
          status: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
