import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface FormLimitResult {
  allowed: boolean;
  current: number;
  limit: number;
  remaining: number;
  is_admin: boolean;
}

interface ResponseLimitResult {
  allowed: boolean;
  current: number;
  limit: number;
  remaining: number;
  is_admin: boolean;
  error?: string;
}

export function useFormLimits() {
  const [isChecking, setIsChecking] = useState(false);

  /**
   * Check if the current user can create a new form
   * Uses the database function check_form_limit via RPC
   */
  const checkFormLimit = useCallback(async (): Promise<FormLimitResult | null> => {
    setIsChecking(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return null;
      }

      const { data, error } = await (supabase.rpc as any)('check_form_limit', {
        user_id_param: user.id
      });

      if (error) {
        console.error('[useFormLimits] Error checking form limit:', error);
        // On error, allow creation (fail open) - the database trigger will enforce
        return { allowed: true, current: 0, limit: -1, remaining: -1, is_admin: false };
      }

      return data as unknown as FormLimitResult;
    } catch (error) {
      console.error('[useFormLimits] Unexpected error:', error);
      return { allowed: true, current: 0, limit: -1, remaining: -1, is_admin: false };
    } finally {
      setIsChecking(false);
    }
  }, []);

  /**
   * Check if a form can accept more responses
   * Uses the database function check_response_limit via RPC
   */
  const checkResponseLimit = useCallback(async (formId: string): Promise<ResponseLimitResult | null> => {
    setIsChecking(true);
    try {
      const { data, error } = await (supabase.rpc as any)('check_response_limit', {
        form_id_param: formId
      });

      if (error) {
        console.error('[useFormLimits] Error checking response limit:', error);
        // On error, allow submission (fail open) - the database trigger will enforce
        return { allowed: true, current: 0, limit: -1, remaining: -1, is_admin: false };
      }

      return data as unknown as ResponseLimitResult;
    } catch (error) {
      console.error('[useFormLimits] Unexpected error:', error);
      return { allowed: true, current: 0, limit: -1, remaining: -1, is_admin: false };
    } finally {
      setIsChecking(false);
    }
  }, []);

  return {
    checkFormLimit,
    checkResponseLimit,
    isChecking
  };
}
