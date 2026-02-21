// Type extensions for tables/functions not yet in auto-generated types.ts
// This file provides type safety until types.ts is fully synced

export interface ReferralRow {
  id: string;
  referrer_id: string;
  referred_id: string | null;
  referral_code: string;
  status: string;
  reward_earned: boolean;
  created_at: string;
}

export interface ReferralSettingRow {
  id: string;
  setting_key: string;
  setting_value: string | null;
  description: string | null;
  is_active: boolean;
  category: string | null;
  last_modified_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReferralRewardRow {
  id: string;
  referral_id: string | null;
  reward_type: string;
  reward_value: string | null;
  claimed_at: string | null;
  created_at: string;
}

export interface AdminAuditLogRow {
  id: string;
  admin_user_id: string;
  action: string;
  target_table: string | null;
  target_id: string | null;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  created_at: string;
}

// Extended Form type with columns that may be missing from types.ts
export interface ExtendedFormColumns {
  enable_partial_save?: boolean;
  auto_save_interval?: number;
  enable_analytics?: boolean;
}

// RPC function return types
export type IsAdminResult = boolean;
export type SetupFirstAdminResult = boolean;
