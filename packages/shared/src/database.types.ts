/**
 * Hand-written mirror of supabase/migrations/0001_init.sql (as amended by
 * 0002-0004). Row shapes use the DB's snake_case column names; app code maps
 * these to the camelCase domain types in types.ts at the data-access boundary.
 */
export interface Database {
  public: {
    Tables: {
      kitchens: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          currency: string;
          default_overhead_percent: number;
          default_labor_hourly_rate: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          currency?: string;
          default_overhead_percent?: number;
          default_labor_hourly_rate?: number;
        };
        Update: Partial<Database["public"]["Tables"]["kitchens"]["Insert"]>;
        Relationships: [];
      };
      ingredients: {
        Row: {
          id: string;
          kitchen_id: string;
          name: string;
          purchase_unit: string;
          package_size: number;
          package_cost: number;
          waste_percent: number;
          supplier: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          kitchen_id: string;
          name: string;
          purchase_unit: string;
          package_size: number;
          package_cost: number;
          waste_percent?: number;
          supplier?: string | null;
          notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["ingredients"]["Insert"]>;
        Relationships: [];
      };
      recipes: {
        Row: {
          id: string;
          kitchen_id: string;
          name: string;
          category: string | null;
          yield_quantity: number;
          yield_unit: string;
          labor_minutes: number;
          labor_hourly_rate: number;
          overhead_percent: number;
          packaging_cost: number;
          target_margin_percent: number;
          selling_price: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          kitchen_id: string;
          name: string;
          category?: string | null;
          yield_quantity: number;
          yield_unit: string;
          labor_minutes?: number;
          labor_hourly_rate?: number;
          overhead_percent?: number;
          packaging_cost?: number;
          target_margin_percent?: number;
          selling_price?: number | null;
          notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["recipes"]["Insert"]>;
        Relationships: [];
      };
      recipe_ingredients: {
        Row: {
          id: string;
          recipe_id: string;
          ingredient_id: string;
          quantity: number;
          unit: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          ingredient_id: string;
          quantity: number;
          unit: string;
        };
        Update: Partial<Database["public"]["Tables"]["recipe_ingredients"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
