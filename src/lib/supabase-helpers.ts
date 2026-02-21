// Typed Supabase helpers for tables/functions not in auto-generated types
import { supabase } from "@/integrations/supabase/client";
import type {
  ReferralRow,
  ReferralSettingRow,
  ReferralRewardRow,
  AdminAuditLogRow,
  IsAdminResult,
  SetupFirstAdminResult,
} from "@/integrations/supabase/types-extension";

// RPC helpers
export async function isAdmin(userId: string): Promise<{ data: IsAdminResult | null; error: Error | null }> {
  const { data, error } = await (supabase.rpc as any)('is_admin', { user_id: userId });
  return { data, error };
}

export async function setupFirstAdmin(adminUserId: string): Promise<{ data: SetupFirstAdminResult | null; error: Error | null }> {
  const { data, error } = await (supabase.rpc as any)('setup_first_admin', { admin_user_id: adminUserId });
  return { data, error };
}

// Table helpers - these return properly typed data
export function referralsTable() {
  return (supabase.from as any)('referrals') as {
    select: (columns?: string) => Promise<{ data: ReferralRow[] | null; error: Error | null }>;
    insert: (data: Partial<ReferralRow> | Partial<ReferralRow>[]) => Promise<{ data: ReferralRow[] | null; error: Error | null }>;
    update: (data: Partial<ReferralRow>) => { eq: (column: string, value: string) => Promise<{ data: ReferralRow[] | null; error: Error | null }> };
    delete: () => { eq: (column: string, value: string) => Promise<{ error: Error | null }> };
  };
}

export function referralSettingsTable() {
  return (supabase.from as any)('referral_settings') as {
    select: (columns?: string) => { eq?: (column: string, value: any) => any; order?: (column: string, options?: any) => any };
    insert: (data: Partial<ReferralSettingRow> | Partial<ReferralSettingRow>[]) => any;
    update: (data: Partial<ReferralSettingRow>) => { eq: (column: string, value: string) => any };
    delete: () => { eq: (column: string, value: string) => any };
  };
}

export function referralRewardsTable() {
  return (supabase.from as any)('referral_rewards') as {
    select: (columns?: string) => any;
    insert: (data: Partial<ReferralRewardRow> | Partial<ReferralRewardRow>[]) => any;
    update: (data: Partial<ReferralRewardRow>) => { eq: (column: string, value: string) => any };
  };
}

export function adminAuditLogTable() {
  return (supabase.from as any)('admin_audit_log') as {
    select: (columns?: string) => { eq?: (column: string, value: any) => any; order?: (column: string, options?: any) => any; limit?: (count: number) => any };
    insert: (data: Partial<AdminAuditLogRow> | Partial<AdminAuditLogRow>[]) => any;
  };
}

// Helper to check if admin_users table has any records
export async function hasAnyAdmins(): Promise<boolean> {
  const { data, error } = await supabase.from('admin_users').select('id').limit(1);
  if (error) return false;
  return (data?.length ?? 0) > 0;
}
