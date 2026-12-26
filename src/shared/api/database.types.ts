export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.2';
  };
  public: {
    Tables: {
      customers: {
        Row: {
          address: string | null;
          city: string | null;
          code: string;
          created_at: string;
          email: string | null;
          first_name: string;
          id: string;
          last_name: string;
          notes: string | null;
          phone: string;
          registered_on: string;
          updated_at: string;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          city?: string | null;
          code: string;
          created_at?: string;
          email?: string | null;
          first_name: string;
          id?: string;
          last_name: string;
          notes?: string | null;
          phone: string;
          registered_on: string;
          updated_at?: string;
          workshop_id: string;
        };
        Update: {
          address?: string | null;
          city?: string | null;
          code?: string;
          created_at?: string;
          email?: string | null;
          first_name?: string;
          id?: string;
          last_name?: string;
          notes?: string | null;
          phone?: string;
          registered_on?: string;
          updated_at?: string;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'customers_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
        ];
      };
      document_counters: {
        Row: {
          document_type: string;
          last_number: number;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          document_type: string;
          last_number: number;
          workshop_id: string;
        };
        Update: {
          document_type?: string;
          last_number?: number;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'document_counters_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
        ];
      };
      employees: {
        Row: {
          archived_at: string | null;
          availability: Database['public']['Enums']['employee_availability'];
          code: string;
          created_at: string;
          email: string;
          first_name: string;
          id: string;
          last_name: string;
          phone: string;
          specialization: string;
          updated_at: string;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          availability?: Database['public']['Enums']['employee_availability'];
          code: string;
          created_at?: string;
          email: string;
          first_name: string;
          id?: string;
          last_name: string;
          phone: string;
          specialization: string;
          updated_at?: string;
          workshop_id: string;
        };
        Update: {
          archived_at?: string | null;
          availability?: Database['public']['Enums']['employee_availability'];
          code?: string;
          created_at?: string;
          email?: string;
          first_name?: string;
          id?: string;
          last_name?: string;
          phone?: string;
          specialization?: string;
          updated_at?: string;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'employees_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
        ];
      };
      payments: {
        Row: {
          amount: number;
          id: string;
          idempotency_key: string;
          method: Database['public']['Enums']['payment_method'];
          paid_at: string;
          received_by: string;
          reference: string | null;
          work_order_id: string;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          id?: string;
          idempotency_key: string;
          method: Database['public']['Enums']['payment_method'];
          paid_at?: string;
          received_by: string;
          reference?: string | null;
          work_order_id: string;
          workshop_id: string;
        };
        Update: {
          amount?: number;
          id?: string;
          idempotency_key?: string;
          method?: Database['public']['Enums']['payment_method'];
          paid_at?: string;
          received_by?: string;
          reference?: string | null;
          work_order_id?: string;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'payments_workshop_id_received_by_fkey';
            columns: ['workshop_id', 'received_by'];
            isOneToOne: false;
            referencedRelation: 'workshop_members';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'payments_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_list';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'payments_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_payment_summary';
            referencedColumns: ['workshop_id', 'work_order_id'];
          },
          {
            foreignKeyName: 'payments_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_totals';
            referencedColumns: ['workshop_id', 'work_order_id'];
          },
          {
            foreignKeyName: 'payments_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_orders';
            referencedColumns: ['workshop_id', 'id'];
          },
        ];
      };
      vehicles: {
        Row: {
          archived_at: string | null;
          created_at: string;
          engine: string;
          fuel: Database['public']['Enums']['fuel_type'];
          id: string;
          make: string;
          mileage_km: number;
          model: string;
          notes: string | null;
          owner_id: string;
          registration: string;
          transmission: Database['public']['Enums']['transmission_type'];
          updated_at: string;
          vin: string;
          workshop_id: string;
          year: number;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          created_at?: string;
          engine: string;
          fuel: Database['public']['Enums']['fuel_type'];
          id?: string;
          make: string;
          mileage_km: number;
          model: string;
          notes?: string | null;
          owner_id: string;
          registration: string;
          transmission: Database['public']['Enums']['transmission_type'];
          updated_at?: string;
          vin: string;
          workshop_id: string;
          year: number;
        };
        Update: {
          archived_at?: string | null;
          created_at?: string;
          engine?: string;
          fuel?: Database['public']['Enums']['fuel_type'];
          id?: string;
          make?: string;
          mileage_km?: number;
          model?: string;
          notes?: string | null;
          owner_id?: string;
          registration?: string;
          transmission?: Database['public']['Enums']['transmission_type'];
          updated_at?: string;
          vin?: string;
          workshop_id?: string;
          year?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'vehicles_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'vehicles_workshop_id_owner_id_fkey';
            columns: ['workshop_id', 'owner_id'];
            isOneToOne: false;
            referencedRelation: 'customer_summary';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'vehicles_workshop_id_owner_id_fkey';
            columns: ['workshop_id', 'owner_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['workshop_id', 'id'];
          },
        ];
      };
      work_order_items: {
        Row: {
          created_at: string;
          id: string;
          kind: Database['public']['Enums']['order_item_type'];
          name: string;
          position: number;
          quantity: number;
          unit_price: number;
          work_order_id: string;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          kind: Database['public']['Enums']['order_item_type'];
          name: string;
          position: number;
          quantity: number;
          unit_price: number;
          work_order_id: string;
          workshop_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          kind?: Database['public']['Enums']['order_item_type'];
          name?: string;
          position?: number;
          quantity?: number;
          unit_price?: number;
          work_order_id?: string;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'work_order_items_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_list';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_order_items_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_payment_summary';
            referencedColumns: ['workshop_id', 'work_order_id'];
          },
          {
            foreignKeyName: 'work_order_items_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_totals';
            referencedColumns: ['workshop_id', 'work_order_id'];
          },
          {
            foreignKeyName: 'work_order_items_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_orders';
            referencedColumns: ['workshop_id', 'id'];
          },
        ];
      };
      work_order_notes: {
        Row: {
          author_id: string;
          body: string;
          created_at: string;
          id: string;
          work_order_id: string;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          author_id: string;
          body: string;
          created_at?: string;
          id?: string;
          work_order_id: string;
          workshop_id: string;
        };
        Update: {
          author_id?: string;
          body?: string;
          created_at?: string;
          id?: string;
          work_order_id?: string;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'work_order_notes_workshop_id_author_id_fkey';
            columns: ['workshop_id', 'author_id'];
            isOneToOne: false;
            referencedRelation: 'workshop_members';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_order_notes_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_list';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_order_notes_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_payment_summary';
            referencedColumns: ['workshop_id', 'work_order_id'];
          },
          {
            foreignKeyName: 'work_order_notes_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_totals';
            referencedColumns: ['workshop_id', 'work_order_id'];
          },
          {
            foreignKeyName: 'work_order_notes_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_orders';
            referencedColumns: ['workshop_id', 'id'];
          },
        ];
      };
      work_order_status_history: {
        Row: {
          changed_at: string;
          changed_by: string;
          id: number;
          new_status: Database['public']['Enums']['work_order_status'];
          previous_status:
            Database['public']['Enums']['work_order_status'] | null;
          work_order_id: string;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          changed_at?: string;
          changed_by: string;
          id?: never;
          new_status: Database['public']['Enums']['work_order_status'];
          previous_status?:
            Database['public']['Enums']['work_order_status'] | null;
          work_order_id: string;
          workshop_id: string;
        };
        Update: {
          changed_at?: string;
          changed_by?: string;
          id?: never;
          new_status?: Database['public']['Enums']['work_order_status'];
          previous_status?:
            Database['public']['Enums']['work_order_status'] | null;
          work_order_id?: string;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'work_order_status_history_workshop_id_changed_by_fkey';
            columns: ['workshop_id', 'changed_by'];
            isOneToOne: false;
            referencedRelation: 'workshop_members';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_order_status_history_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_list';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_order_status_history_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_payment_summary';
            referencedColumns: ['workshop_id', 'work_order_id'];
          },
          {
            foreignKeyName: 'work_order_status_history_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_order_totals';
            referencedColumns: ['workshop_id', 'work_order_id'];
          },
          {
            foreignKeyName: 'work_order_status_history_workshop_id_work_order_id_fkey';
            columns: ['workshop_id', 'work_order_id'];
            isOneToOne: false;
            referencedRelation: 'work_orders';
            referencedColumns: ['workshop_id', 'id'];
          },
        ];
      };
      work_orders: {
        Row: {
          completed_on: string | null;
          created_at: string;
          created_by: string;
          customer_id: string;
          customer_name: string;
          customer_phone: string;
          deadline: string | null;
          description: string;
          id: string;
          idempotency_key: string;
          mechanic_id: string | null;
          mileage_at_intake_km: number | null;
          order_number: string;
          priority: Database['public']['Enums']['work_order_priority'];
          registration: string;
          request_hash: string;
          service: string;
          start_date: string;
          status: Database['public']['Enums']['work_order_status'];
          updated_at: string;
          vehicle_id: string;
          vehicle_name: string;
          version: number;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_on?: string | null;
          created_at?: string;
          created_by: string;
          customer_id: string;
          customer_name: string;
          customer_phone: string;
          deadline?: string | null;
          description: string;
          id?: string;
          idempotency_key: string;
          mechanic_id?: string | null;
          mileage_at_intake_km?: number | null;
          order_number: string;
          priority?: Database['public']['Enums']['work_order_priority'];
          registration: string;
          request_hash: string;
          service: string;
          start_date: string;
          status?: Database['public']['Enums']['work_order_status'];
          updated_at?: string;
          vehicle_id: string;
          vehicle_name: string;
          version?: number;
          workshop_id: string;
        };
        Update: {
          completed_on?: string | null;
          created_at?: string;
          created_by?: string;
          customer_id?: string;
          customer_name?: string;
          customer_phone?: string;
          deadline?: string | null;
          description?: string;
          id?: string;
          idempotency_key?: string;
          mechanic_id?: string | null;
          mileage_at_intake_km?: number | null;
          order_number?: string;
          priority?: Database['public']['Enums']['work_order_priority'];
          registration?: string;
          request_hash?: string;
          service?: string;
          start_date?: string;
          status?: Database['public']['Enums']['work_order_status'];
          updated_at?: string;
          vehicle_id?: string;
          vehicle_name?: string;
          version?: number;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'work_orders_workshop_id_created_by_fkey';
            columns: ['workshop_id', 'created_by'];
            isOneToOne: false;
            referencedRelation: 'workshop_members';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_customer_id_fkey';
            columns: ['workshop_id', 'customer_id'];
            isOneToOne: false;
            referencedRelation: 'customer_summary';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_customer_id_fkey';
            columns: ['workshop_id', 'customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_mechanic_id_fkey';
            columns: ['workshop_id', 'mechanic_id'];
            isOneToOne: false;
            referencedRelation: 'employee_summary';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_mechanic_id_fkey';
            columns: ['workshop_id', 'mechanic_id'];
            isOneToOne: false;
            referencedRelation: 'employees';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_vehicle_id_customer_id_fkey';
            columns: ['workshop_id', 'vehicle_id', 'customer_id'];
            isOneToOne: false;
            referencedRelation: 'vehicle_summary';
            referencedColumns: ['workshop_id', 'id', 'owner_id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_vehicle_id_customer_id_fkey';
            columns: ['workshop_id', 'vehicle_id', 'customer_id'];
            isOneToOne: false;
            referencedRelation: 'vehicles';
            referencedColumns: ['workshop_id', 'id', 'owner_id'];
          },
        ];
      };
      workshop_members: {
        Row: {
          created_at: string;
          employee_id: string | null;
          id: string;
          is_active: boolean;
          role: Database['public']['Enums']['workshop_role'];
          updated_at: string;
          user_id: string;
          workshop_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          employee_id?: string | null;
          id?: string;
          is_active?: boolean;
          role: Database['public']['Enums']['workshop_role'];
          updated_at?: string;
          user_id: string;
          workshop_id: string;
        };
        Update: {
          created_at?: string;
          employee_id?: string | null;
          id?: string;
          is_active?: boolean;
          role?: Database['public']['Enums']['workshop_role'];
          updated_at?: string;
          user_id?: string;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'workshop_members_workshop_id_employee_id_fkey';
            columns: ['workshop_id', 'employee_id'];
            isOneToOne: true;
            referencedRelation: 'employee_summary';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'workshop_members_workshop_id_employee_id_fkey';
            columns: ['workshop_id', 'employee_id'];
            isOneToOne: true;
            referencedRelation: 'employees';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'workshop_members_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
        ];
      };
      workshops: {
        Row: {
          address: string;
          created_at: string;
          currency: string;
          email: string;
          id: string;
          name: string;
          phone: string;
          timezone: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          created_at?: string;
          currency?: string;
          email: string;
          id?: string;
          name: string;
          phone: string;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          address?: string;
          created_at?: string;
          currency?: string;
          email?: string;
          id?: string;
          name?: string;
          phone?: string;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      customer_summary: {
        Row: {
          active_count: number | null;
          address: string | null;
          city: string | null;
          code: string | null;
          completed_count: number | null;
          created_at: string | null;
          email: string | null;
          first_name: string | null;
          id: string | null;
          last_name: string | null;
          notes: string | null;
          order_count: number | null;
          phone: string | null;
          registered_on: string | null;
          total_spending: number | null;
          updated_at: string | null;
          vehicle_count: number | null;
          workshop_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'customers_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
        ];
      };
      daily_revenue: {
        Row: {
          date: string | null;
          revenue: number | null;
          workshop_id: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      employee_summary: {
        Row: {
          active_count: number | null;
          archived_at: string | null;
          availability:
            Database['public']['Enums']['employee_availability'] | null;
          code: string | null;
          completed_count: number | null;
          created_at: string | null;
          email: string | null;
          first_name: string | null;
          id: string | null;
          last_name: string | null;
          phone: string | null;
          specialization: string | null;
          updated_at: string | null;
          workshop_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'employees_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
        ];
      };
      vehicle_summary: {
        Row: {
          archived_at: string | null;
          created_at: string | null;
          engine: string | null;
          fuel: Database['public']['Enums']['fuel_type'] | null;
          id: string | null;
          last_service: string | null;
          make: string | null;
          mileage_km: number | null;
          model: string | null;
          notes: string | null;
          order_count: number | null;
          owner: Json | null;
          owner_id: string | null;
          registration: string | null;
          repair_costs: number | null;
          status: string | null;
          transmission: Database['public']['Enums']['transmission_type'] | null;
          updated_at: string | null;
          vin: string | null;
          workshop_id: string | null;
          year: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'vehicles_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'vehicles_workshop_id_owner_id_fkey';
            columns: ['workshop_id', 'owner_id'];
            isOneToOne: false;
            referencedRelation: 'customer_summary';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'vehicles_workshop_id_owner_id_fkey';
            columns: ['workshop_id', 'owner_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['workshop_id', 'id'];
          },
        ];
      };
      work_order_list: {
        Row: {
          completed_on: string | null;
          created_at: string | null;
          customer: string | null;
          customer_id: string | null;
          deadline: string | null;
          description: string | null;
          id: string | null;
          labor_cost: number | null;
          mechanic: string | null;
          mechanic_id: string | null;
          mileage_at_intake_km: number | null;
          order_number: string | null;
          parts_cost: number | null;
          phone: string | null;
          priority: Database['public']['Enums']['work_order_priority'] | null;
          registration: string | null;
          service: string | null;
          start_date: string | null;
          status: Database['public']['Enums']['work_order_status'] | null;
          total_cost: number | null;
          updated_at: string | null;
          vehicle: string | null;
          vehicle_id: string | null;
          version: number | null;
          workshop_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'work_orders_workshop_id_customer_id_fkey';
            columns: ['workshop_id', 'customer_id'];
            isOneToOne: false;
            referencedRelation: 'customer_summary';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_customer_id_fkey';
            columns: ['workshop_id', 'customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_mechanic_id_fkey';
            columns: ['workshop_id', 'mechanic_id'];
            isOneToOne: false;
            referencedRelation: 'employee_summary';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_mechanic_id_fkey';
            columns: ['workshop_id', 'mechanic_id'];
            isOneToOne: false;
            referencedRelation: 'employees';
            referencedColumns: ['workshop_id', 'id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_vehicle_id_customer_id_fkey';
            columns: ['workshop_id', 'vehicle_id', 'customer_id'];
            isOneToOne: false;
            referencedRelation: 'vehicle_summary';
            referencedColumns: ['workshop_id', 'id', 'owner_id'];
          },
          {
            foreignKeyName: 'work_orders_workshop_id_vehicle_id_customer_id_fkey';
            columns: ['workshop_id', 'vehicle_id', 'customer_id'];
            isOneToOne: false;
            referencedRelation: 'vehicles';
            referencedColumns: ['workshop_id', 'id', 'owner_id'];
          },
        ];
      };
      work_order_payment_summary: {
        Row: {
          balance_due: number | null;
          is_paid: boolean | null;
          paid_amount: number | null;
          payment_date: string | null;
          total_cost: number | null;
          work_order_id: string | null;
          workshop_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'work_orders_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
        ];
      };
      work_order_totals: {
        Row: {
          labor_cost: number | null;
          parts_cost: number | null;
          total_cost: number | null;
          work_order_id: string | null;
          workshop_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'work_orders_workshop_id_fkey';
            columns: ['workshop_id'];
            isOneToOne: false;
            referencedRelation: 'workshops';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Functions: {
      create_work_order: {
        Args: {
          p_data: Json;
          p_idempotency_key: string;
          p_workshop_id: string;
        };
        Returns: string;
      };
      create_workshop: {
        Args: {
          p_address: string;
          p_email: string;
          p_name: string;
          p_phone: string;
        };
        Returns: string;
      };
      get_dashboard_statistics: {
        Args: { p_from: string; p_to: string; p_workshop_id: string };
        Returns: {
          active_work_orders: number;
          completed_jobs: number;
          status_counts: Json;
          total_revenue: number;
          vehicles_in_service: number;
        }[];
      };
      get_revenue_series: {
        Args: { p_from: string; p_to: string; p_workshop_id: string };
        Returns: {
          date: string;
          revenue: number;
        }[];
      };
      get_work_order_details: {
        Args: { p_order_id: string; p_workshop_id: string };
        Returns: Json;
      };
      register_payment: {
        Args: {
          p_amount: number;
          p_idempotency_key: string;
          p_method: Database['public']['Enums']['payment_method'];
          p_order_id: string;
          p_reference?: string;
          p_workshop_id: string;
        };
        Returns: string;
      };
      update_work_order: {
        Args: {
          p_changes: Json;
          p_order_id: string;
          p_version: number;
          p_workshop_id: string;
        };
        Returns: number;
      };
    };
    Enums: {
      employee_availability: 'available' | 'busy' | 'on_leave';
      fuel_type: 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'lpg';
      order_item_type: 'service' | 'part';
      payment_method: 'cash' | 'card' | 'bank_transfer' | 'other';
      transmission_type: 'manual' | 'automatic';
      work_order_priority: 'normal' | 'high' | 'urgent';
      work_order_status:
        | 'draft'
        | 'pending'
        | 'scheduled'
        | 'in_progress'
        | 'awaiting_parts'
        | 'quality_check'
        | 'completed'
        | 'cancelled';
      workshop_role: 'owner' | 'manager' | 'mechanic' | 'viewer';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      employee_availability: ['available', 'busy', 'on_leave'],
      fuel_type: ['petrol', 'diesel', 'hybrid', 'electric', 'lpg'],
      order_item_type: ['service', 'part'],
      payment_method: ['cash', 'card', 'bank_transfer', 'other'],
      transmission_type: ['manual', 'automatic'],
      work_order_priority: ['normal', 'high', 'urgent'],
      work_order_status: [
        'draft',
        'pending',
        'scheduled',
        'in_progress',
        'awaiting_parts',
        'quality_check',
        'completed',
        'cancelled',
      ],
      workshop_role: ['owner', 'manager', 'mechanic', 'viewer'],
    },
  },
} as const;
