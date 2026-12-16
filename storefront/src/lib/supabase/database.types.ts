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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_path: string | null
          is_published: boolean
          name: string
          parent_category_id: string | null
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          is_published?: boolean
          name: string
          parent_category_id?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          is_published?: boolean
          name?: string
          parent_category_id?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_category_id_fkey"
            columns: ["parent_category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_products: {
        Row: {
          category_id: string
          created_at: string
          product_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          product_id: string
          sort_order?: number
        }
        Update: {
          category_id?: string
          created_at?: string
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "category_products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "storefront_products"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_collection_products: {
        Row: {
          created_at: string
          editorial_collection_id: string
          product_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          editorial_collection_id: string
          product_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          editorial_collection_id?: string
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "editorial_collection_products_editorial_collection_id_fkey"
            columns: ["editorial_collection_id"]
            isOneToOne: false
            referencedRelation: "editorial_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "editorial_collection_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "editorial_collection_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "storefront_products"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_collections: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_path: string | null
          is_published: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          is_published?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          is_published?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      homepage_sections: {
        Row: {
          category_id: string | null
          created_at: string
          editorial_collection_id: string | null
          id: string
          section_type: string
          sort_order: number
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          editorial_collection_id?: string | null
          id?: string
          section_type: string
          sort_order?: number
        }
        Update: {
          category_id?: string | null
          created_at?: string
          editorial_collection_id?: string | null
          id?: string
          section_type?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "homepage_sections_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "homepage_sections_editorial_collection_id_fkey"
            columns: ["editorial_collection_id"]
            isOneToOne: false
            referencedRelation: "editorial_collections"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          city: string
          created_at: string
          customer_name: string
          delivery_notes: string | null
          governorate: string
          id: string
          idempotency_key: string
          payment_method: string
          phone: string
          shipping_fee_yer: number | null
          status: string
          subtotal_yer: number
          updated_at: string
        }
        Insert: {
          address: string
          city: string
          created_at?: string
          customer_name: string
          delivery_notes?: string | null
          governorate: string
          id?: string
          idempotency_key: string
          payment_method?: string
          phone: string
          shipping_fee_yer?: number | null
          status?: string
          subtotal_yer: number
          updated_at?: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          customer_name?: string
          delivery_notes?: string | null
          governorate?: string
          id?: string
          idempotency_key?: string
          payment_method?: string
          phone?: string
          shipping_fee_yer?: number | null
          status?: string
          subtotal_yer?: number
          updated_at?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_author: string | null
          product_cover_path: string | null
          product_id: string | null
          product_slug: string
          product_title: string
          sort_order: number
          quantity: number
          unit_price_yer: number
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_author?: string | null
          product_cover_path?: string | null
          product_id?: string | null
          product_slug: string
          product_title: string
          sort_order: number
          quantity: number
          unit_price_yer: number
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_author?: string | null
          product_cover_path?: string | null
          product_id?: string | null
          product_slug?: string
          product_title?: string
          sort_order?: number
          quantity?: number
          unit_price_yer?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          author: string | null
          base_price_yer: number
          cover_path: string | null
          created_at: string
          description: string | null
          discount_percent: number
          id: string
          is_available: boolean
          is_published: boolean
          page_count: number | null
          product_type: string
          promo_badge_label: string | null
          publication_year: number | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          base_price_yer: number
          cover_path?: string | null
          created_at?: string
          description?: string | null
          discount_percent?: number
          id?: string
          is_available?: boolean
          is_published?: boolean
          page_count?: number | null
          product_type: string
          promo_badge_label?: string | null
          publication_year?: number | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string | null
          base_price_yer?: number
          cover_path?: string | null
          created_at?: string
          description?: string | null
          discount_percent?: number
          id?: string
          is_available?: boolean
          is_published?: boolean
          page_count?: number | null
          product_type?: string
          promo_badge_label?: string | null
          publication_year?: number | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      storefront_products: {
        Row: {
          author: string | null
          base_price_yer: number | null
          cover_path: string | null
          created_at: string | null
          description: string | null
          discount_percent: number | null
          final_price_yer: number | null
          id: string | null
          is_available: boolean | null
          is_published: boolean | null
          page_count: number | null
          product_type: string | null
          promo_badge_label: string | null
          publication_year: number | null
          slug: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          base_price_yer?: number | null
          cover_path?: string | null
          created_at?: string | null
          description?: string | null
          discount_percent?: number | null
          final_price_yer?: never
          id?: string | null
          is_available?: boolean | null
          is_published?: boolean | null
          page_count?: number | null
          product_type?: string | null
          promo_badge_label?: never
          publication_year?: number | null
          slug?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          author?: string | null
          base_price_yer?: number | null
          cover_path?: string | null
          created_at?: string | null
          description?: string | null
          discount_percent?: number | null
          final_price_yer?: never
          id?: string | null
          is_available?: boolean | null
          is_published?: boolean | null
          page_count?: number | null
          product_type?: string | null
          promo_badge_label?: never
          publication_year?: number | null
          slug?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      is_store_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      set_product_categories: {
        Args: {
          p_category_ids: string[]
          p_product_id: string
        }
        Returns: undefined
      }
      set_editorial_collection_products: {
        Args: {
          p_collection_id: string
          p_product_ids: string[]
        }
        Returns: undefined
      }
      set_homepage_section_order: {
        Args: {
          p_section_ids: string[]
        }
        Returns: undefined
      }
      create_storefront_order: {
        Args: {
          p_address: string
          p_city: string
          p_customer_name: string
          p_delivery_notes: string
          p_governorate: string
          p_idempotency_key: string
          p_items: Json
          p_phone: string
        }
        Returns: string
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
