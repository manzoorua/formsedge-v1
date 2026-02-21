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
      admin_audit_log: {
        Row: {
          action: string
          admin_user_id: string
          created_at: string | null
          id: string
          new_value: Json | null
          old_value: Json | null
          target_id: string | null
          target_table: string | null
        }
        Insert: {
          action: string
          admin_user_id: string
          created_at?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          admin_user_id?: string
          created_at?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string | null
          id: string
          is_admin: boolean | null
          role: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_admin?: boolean | null
          role?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_admin?: boolean | null
          role?: string | null
          user_id?: string
        }
        Relationships: []
      }
      chatbot_settings: {
        Row: {
          created_at: string | null
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          setting_key: string
          setting_value?: Json
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string | null
        }
        Relationships: []
      }
      form_fields: {
        Row: {
          calculations: Json | null
          conditional_logic: Json | null
          created_at: string | null
          description: string | null
          field_type: string
          form_id: string
          id: string
          label: string
          logic_conditions: Json | null
          options: Json | null
          order_index: number | null
          placeholder: string | null
          ref: string | null
          required: boolean | null
          settings: Json | null
          styling: Json | null
          type: string | null
          updated_at: string | null
          validation: Json | null
          validation_rules: Json | null
          width: string | null
        }
        Insert: {
          calculations?: Json | null
          conditional_logic?: Json | null
          created_at?: string | null
          description?: string | null
          field_type: string
          form_id: string
          id?: string
          label: string
          logic_conditions?: Json | null
          options?: Json | null
          order_index?: number | null
          placeholder?: string | null
          ref?: string | null
          required?: boolean | null
          settings?: Json | null
          styling?: Json | null
          type?: string | null
          updated_at?: string | null
          validation?: Json | null
          validation_rules?: Json | null
          width?: string | null
        }
        Update: {
          calculations?: Json | null
          conditional_logic?: Json | null
          created_at?: string | null
          description?: string | null
          field_type?: string
          form_id?: string
          id?: string
          label?: string
          logic_conditions?: Json | null
          options?: Json | null
          order_index?: number | null
          placeholder?: string | null
          ref?: string | null
          required?: boolean | null
          settings?: Json | null
          styling?: Json | null
          type?: string | null
          updated_at?: string | null
          validation?: Json | null
          validation_rules?: Json | null
          width?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_fields_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_fields_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "published_forms_public"
            referencedColumns: ["id"]
          },
        ]
      }
      form_integrations: {
        Row: {
          configuration: Json | null
          created_at: string | null
          created_by: string
          form_id: string
          id: string
          integration_type: string
          is_active: boolean | null
          last_error: string | null
          last_triggered_at: string | null
          name: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          configuration?: Json | null
          created_at?: string | null
          created_by: string
          form_id: string
          id?: string
          integration_type: string
          is_active?: boolean | null
          last_error?: string | null
          last_triggered_at?: string | null
          name: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          configuration?: Json | null
          created_at?: string | null
          created_by?: string
          form_id?: string
          id?: string
          integration_type?: string
          is_active?: boolean | null
          last_error?: string | null
          last_triggered_at?: string | null
          name?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_integrations_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_integrations_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "published_forms_public"
            referencedColumns: ["id"]
          },
        ]
      }
      form_responses: {
        Row: {
          created_at: string | null
          data: Json | null
          form_id: string
          id: string
          metadata: Json | null
          respondent_id: string | null
          submitted_at: string | null
        }
        Insert: {
          created_at?: string | null
          data?: Json | null
          form_id: string
          id?: string
          metadata?: Json | null
          respondent_id?: string | null
          submitted_at?: string | null
        }
        Update: {
          created_at?: string | null
          data?: Json | null
          form_id?: string
          id?: string
          metadata?: Json | null
          respondent_id?: string | null
          submitted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_responses_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_responses_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "published_forms_public"
            referencedColumns: ["id"]
          },
        ]
      }
      form_templates: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_featured: boolean | null
          tags: string[] | null
          template_data: Json
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_featured?: boolean | null
          tags?: string[] | null
          template_data?: Json
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_featured?: boolean | null
          tags?: string[] | null
          template_data?: Json
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      forms: {
        Row: {
          accept_responses: boolean | null
          auto_save_interval: number | null
          background: Json | null
          background_image: string | null
          created_at: string | null
          custom_css: string | null
          description: string | null
          enable_analytics: boolean | null
          enable_partial_save: boolean | null
          font_family: string | null
          id: string
          is_public: boolean | null
          layout: Json | null
          logo_url: string | null
          organization_id: string | null
          owner_id: string
          presentation_mode: string | null
          primary_color: string | null
          published_at: string | null
          redirect_url: string | null
          secondary_color: string | null
          settings: Json | null
          status: string | null
          thank_you_message: string | null
          title: string
          updated_at: string | null
          url_params_config: Json | null
        }
        Insert: {
          accept_responses?: boolean | null
          auto_save_interval?: number | null
          background?: Json | null
          background_image?: string | null
          created_at?: string | null
          custom_css?: string | null
          description?: string | null
          enable_analytics?: boolean | null
          enable_partial_save?: boolean | null
          font_family?: string | null
          id?: string
          is_public?: boolean | null
          layout?: Json | null
          logo_url?: string | null
          organization_id?: string | null
          owner_id: string
          presentation_mode?: string | null
          primary_color?: string | null
          published_at?: string | null
          redirect_url?: string | null
          secondary_color?: string | null
          settings?: Json | null
          status?: string | null
          thank_you_message?: string | null
          title?: string
          updated_at?: string | null
          url_params_config?: Json | null
        }
        Update: {
          accept_responses?: boolean | null
          auto_save_interval?: number | null
          background?: Json | null
          background_image?: string | null
          created_at?: string | null
          custom_css?: string | null
          description?: string | null
          enable_analytics?: boolean | null
          enable_partial_save?: boolean | null
          font_family?: string | null
          id?: string
          is_public?: boolean | null
          layout?: Json | null
          logo_url?: string | null
          organization_id?: string | null
          owner_id?: string
          presentation_mode?: string | null
          primary_color?: string | null
          published_at?: string | null
          redirect_url?: string | null
          secondary_color?: string | null
          settings?: Json | null
          status?: string | null
          thank_you_message?: string | null
          title?: string
          updated_at?: string | null
          url_params_config?: Json | null
        }
        Relationships: []
      }
      funnel_ab_assignments: {
        Row: {
          created_at: string
          id: string
          session_id: string
          test_id: string
          variant_id: string
          visitor_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          session_id: string
          test_id: string
          variant_id: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          session_id?: string
          test_id?: string
          variant_id?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "funnel_ab_assignments_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "funnel_ab_tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_ab_assignments_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "funnel_ab_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_ab_tests: {
        Row: {
          created_at: string
          ended_at: string | null
          funnel_id: string
          id: string
          name: string
          started_at: string | null
          status: Database["public"]["Enums"]["ab_test_status"]
          step_id: string
          updated_at: string
          winner_variant_id: string | null
        }
        Insert: {
          created_at?: string
          ended_at?: string | null
          funnel_id: string
          id?: string
          name: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["ab_test_status"]
          step_id: string
          updated_at?: string
          winner_variant_id?: string | null
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          funnel_id?: string
          id?: string
          name?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["ab_test_status"]
          step_id?: string
          updated_at?: string
          winner_variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funnel_ab_tests_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_ab_tests_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: true
            referencedRelation: "funnel_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_ab_variants: {
        Row: {
          created_at: string
          id: string
          is_control: boolean
          name: string
          test_id: string
          traffic_percentage: number
          variant_config: Json
        }
        Insert: {
          created_at?: string
          id?: string
          is_control?: boolean
          name?: string
          test_id: string
          traffic_percentage?: number
          variant_config?: Json
        }
        Update: {
          created_at?: string
          id?: string
          is_control?: boolean
          name?: string
          test_id?: string
          traffic_percentage?: number
          variant_config?: Json
        }
        Relationships: [
          {
            foreignKeyName: "funnel_ab_variants_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "funnel_ab_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_analytics: {
        Row: {
          created_at: string
          event_type: string
          funnel_id: string
          id: string
          metadata: Json | null
          session_id: string
          step_id: string
          visitor_id: string | null
        }
        Insert: {
          created_at?: string
          event_type: string
          funnel_id: string
          id?: string
          metadata?: Json | null
          session_id: string
          step_id: string
          visitor_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          funnel_id?: string
          id?: string
          metadata?: Json | null
          session_id?: string
          step_id?: string
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funnel_analytics_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_analytics_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "funnel_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_steps: {
        Row: {
          created_at: string | null
          funnel_id: string
          id: string
          name: string
          order_index: number
          step_config: Json | null
          step_type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          funnel_id: string
          id?: string
          name: string
          order_index?: number
          step_config?: Json | null
          step_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          funnel_id?: string
          id?: string
          name?: string
          order_index?: number
          step_config?: Json | null
          step_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funnel_steps_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      funnels: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          organization_id: string | null
          owner_id: string
          published_at: string | null
          settings: Json | null
          slug: string
          status: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          organization_id?: string | null
          owner_id: string
          published_at?: string | null
          settings?: Json | null
          slug: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          organization_id?: string | null
          owner_id?: string
          published_at?: string | null
          settings?: Json | null
          slug?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          company_name: string | null
          created_at: string | null
          email: string | null
          first_name: string | null
          full_name: string | null
          id: string
          last_access_at: string | null
          last_name: string | null
          subscription_plan: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          company_name?: string | null
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          last_access_at?: string | null
          last_name?: string | null
          subscription_plan?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          company_name?: string | null
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          last_access_at?: string | null
          last_name?: string | null
          subscription_plan?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string | null
          id: string
          is_active: boolean | null
          max_uses: number | null
          user_id: string
          uses_count: number | null
        }
        Insert: {
          code: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          user_id: string
          uses_count?: number | null
        }
        Update: {
          code?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          user_id?: string
          uses_count?: number | null
        }
        Relationships: []
      }
      referral_rewards: {
        Row: {
          amount: number | null
          claimed_at: string | null
          created_at: string | null
          id: string
          paid_at: string | null
          referral_id: string | null
          reward_type: string
          reward_value: string | null
          status: string | null
          user_id: string | null
        }
        Insert: {
          amount?: number | null
          claimed_at?: string | null
          created_at?: string | null
          id?: string
          paid_at?: string | null
          referral_id?: string | null
          reward_type: string
          reward_value?: string | null
          status?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number | null
          claimed_at?: string | null
          created_at?: string | null
          id?: string
          paid_at?: string | null
          referral_id?: string | null
          reward_type?: string
          reward_value?: string | null
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referral_rewards_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_settings: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          last_modified_by: string | null
          setting_key: string
          setting_value: string | null
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          last_modified_by?: string | null
          setting_key: string
          setting_value?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          last_modified_by?: string | null
          setting_key?: string
          setting_value?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string
          referral_code: string
          referral_code_id: string | null
          referred_id: string | null
          referrer_id: string
          reward_amount: number | null
          reward_earned: boolean | null
          status: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          referral_code: string
          referral_code_id?: string | null
          referred_id?: string | null
          referrer_id: string
          reward_amount?: number | null
          reward_earned?: boolean | null
          status?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          referral_code?: string
          referral_code_id?: string | null
          referred_id?: string | null
          referrer_id?: string
          reward_amount?: number | null
          reward_earned?: boolean | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referral_code_id_fkey"
            columns: ["referral_code_id"]
            isOneToOne: false
            referencedRelation: "referral_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      subscribers: {
        Row: {
          created_at: string | null
          id: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_end: string | null
          subscription_status: string | null
          subscription_tier: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_end?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_end?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subscription_tiers: {
        Row: {
          created_at: string | null
          display_name: string
          features: Json | null
          id: string
          is_active: boolean | null
          limits: Json | null
          name: string
          price_monthly: number | null
          price_yearly: number | null
          sort_order: number | null
          stripe_price_id_monthly: string | null
          stripe_price_id_yearly: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          display_name: string
          features?: Json | null
          id?: string
          is_active?: boolean | null
          limits?: Json | null
          name: string
          price_monthly?: number | null
          price_yearly?: number | null
          sort_order?: number | null
          stripe_price_id_monthly?: string | null
          stripe_price_id_yearly?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_name?: string
          features?: Json | null
          id?: string
          is_active?: boolean | null
          limits?: Json | null
          name?: string
          price_monthly?: number | null
          price_yearly?: number | null
          sort_order?: number | null
          stripe_price_id_monthly?: string | null
          stripe_price_id_yearly?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      system_config: {
        Row: {
          category: string | null
          config_key: string
          config_value: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          category?: string | null
          config_key: string
          config_value?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          category?: string | null
          config_key?: string
          config_value?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      system_config_audit: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          config_id: string
          id: string
          new_value: string | null
          old_value: string | null
        }
        Insert: {
          changed_at?: string | null
          changed_by?: string | null
          config_id: string
          id?: string
          new_value?: string | null
          old_value?: string | null
        }
        Update: {
          changed_at?: string | null
          changed_by?: string | null
          config_id?: string
          id?: string
          new_value?: string | null
          old_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "system_config_audit_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "system_config"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          accepted_at: string | null
          created_at: string | null
          email: string
          form_id: string
          id: string
          invited_at: string | null
          invited_by: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string | null
          email: string
          form_id: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string | null
          email?: string
          form_id?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "published_forms_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_notifications: {
        Row: {
          action_text: string | null
          action_url: string | null
          created_at: string | null
          expires_at: string | null
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          priority: string | null
          read_at: string | null
          sent_by: string | null
          title: string
          type: string | null
          user_id: string
        }
        Insert: {
          action_text?: string | null
          action_url?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          priority?: string | null
          read_at?: string | null
          sent_by?: string | null
          title: string
          type?: string | null
          user_id: string
        }
        Update: {
          action_text?: string | null
          action_url?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          priority?: string | null
          read_at?: string | null
          sent_by?: string | null
          title?: string
          type?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_support_notes: {
        Row: {
          admin_id: string
          created_at: string | null
          id: string
          note: string
          priority: string | null
          user_id: string
        }
        Insert: {
          admin_id: string
          created_at?: string | null
          id?: string
          note: string
          priority?: string | null
          user_id: string
        }
        Update: {
          admin_id?: string
          created_at?: string | null
          id?: string
          note?: string
          priority?: string | null
          user_id?: string
        }
        Relationships: []
      }
      webhook_delivery_logs: {
        Row: {
          created_at: string | null
          delivered_at: string | null
          error_message: string | null
          event_type: string
          form_id: string
          id: string
          integration_id: string
          request_body: Json | null
          request_headers: Json | null
          request_url: string
          response_body: string | null
          response_id: string | null
          response_status: number | null
          success: boolean | null
        }
        Insert: {
          created_at?: string | null
          delivered_at?: string | null
          error_message?: string | null
          event_type: string
          form_id: string
          id?: string
          integration_id: string
          request_body?: Json | null
          request_headers?: Json | null
          request_url: string
          response_body?: string | null
          response_id?: string | null
          response_status?: number | null
          success?: boolean | null
        }
        Update: {
          created_at?: string | null
          delivered_at?: string | null
          error_message?: string | null
          event_type?: string
          form_id?: string
          id?: string
          integration_id?: string
          request_body?: Json | null
          request_headers?: Json | null
          request_url?: string
          response_body?: string | null
          response_id?: string | null
          response_status?: number | null
          success?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "webhook_delivery_logs_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webhook_delivery_logs_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "published_forms_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webhook_delivery_logs_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "form_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_subscription_tiers: {
        Row: {
          display_name: string | null
          features: Json | null
          id: string | null
          limits: Json | null
          name: string | null
          price_monthly: number | null
          price_yearly: number | null
          sort_order: number | null
        }
        Insert: {
          display_name?: string | null
          features?: Json | null
          id?: string | null
          limits?: Json | null
          name?: string | null
          price_monthly?: number | null
          price_yearly?: number | null
          sort_order?: number | null
        }
        Update: {
          display_name?: string | null
          features?: Json | null
          id?: string | null
          limits?: Json | null
          name?: string | null
          price_monthly?: number | null
          price_yearly?: number | null
          sort_order?: number | null
        }
        Relationships: []
      }
      published_forms_public: {
        Row: {
          accept_responses: boolean | null
          auto_save_interval: number | null
          background: Json | null
          background_image: string | null
          created_at: string | null
          custom_css: string | null
          description: string | null
          enable_analytics: boolean | null
          enable_partial_save: boolean | null
          font_family: string | null
          id: string | null
          is_public: boolean | null
          layout: Json | null
          logo_url: string | null
          presentation_mode: string | null
          primary_color: string | null
          published_at: string | null
          redirect_url: string | null
          secondary_color: string | null
          settings: Json | null
          status: string | null
          thank_you_message: string | null
          title: string | null
          updated_at: string | null
          url_params_config: Json | null
        }
        Insert: {
          accept_responses?: boolean | null
          auto_save_interval?: number | null
          background?: Json | null
          background_image?: string | null
          created_at?: string | null
          custom_css?: string | null
          description?: string | null
          enable_analytics?: boolean | null
          enable_partial_save?: boolean | null
          font_family?: string | null
          id?: string | null
          is_public?: boolean | null
          layout?: Json | null
          logo_url?: string | null
          presentation_mode?: string | null
          primary_color?: string | null
          published_at?: string | null
          redirect_url?: string | null
          secondary_color?: string | null
          settings?: Json | null
          status?: string | null
          thank_you_message?: string | null
          title?: string | null
          updated_at?: string | null
          url_params_config?: Json | null
        }
        Update: {
          accept_responses?: boolean | null
          auto_save_interval?: number | null
          background?: Json | null
          background_image?: string | null
          created_at?: string | null
          custom_css?: string | null
          description?: string | null
          enable_analytics?: boolean | null
          enable_partial_save?: boolean | null
          font_family?: string | null
          id?: string | null
          is_public?: boolean | null
          layout?: Json | null
          logo_url?: string | null
          presentation_mode?: string | null
          primary_color?: string | null
          published_at?: string | null
          redirect_url?: string | null
          secondary_color?: string | null
          settings?: Json | null
          status?: string | null
          thank_you_message?: string | null
          title?: string | null
          updated_at?: string | null
          url_params_config?: Json | null
        }
        Relationships: []
      }
    }
    Functions: {
      can_access_form: {
        Args: { form_id: string; user_id: string }
        Returns: boolean
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      is_form_owner: {
        Args: { form_id: string; user_id: string }
        Returns: boolean
      }
      setup_first_admin: { Args: { admin_user_id: string }; Returns: boolean }
    }
    Enums: {
      ab_test_status: "draft" | "running" | "paused" | "completed"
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
      ab_test_status: ["draft", "running", "paused", "completed"],
    },
  },
} as const
