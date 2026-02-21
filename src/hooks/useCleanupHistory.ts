import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface CleanupHistoryEntry {
  id: string;
  executed_at: string;
  duration_ms: number;
  total_records_deleted: number;
  triggered_by: string | null;
  trigger_type: string;
  rate_limits_deleted: number;
  security_logs_deleted: number;
  webhook_logs_deleted: number;
  form_locks_deleted: number;
  partial_submissions_deleted: number;
  table_sizes_before: {
    rate_limits: number;
    security_audit_log: number;
    webhook_delivery_logs: number;
    form_edit_locks: number;
    partial_submissions: number;
  };
  errors: Record<string, string> | null;
  success: boolean;
  created_at: string;
}

export interface TableSizes {
  rate_limits: number;
  security_audit_log: number;
  webhook_delivery_logs: number;
  form_edit_locks: number;
  partial_submissions: number;
}

export interface CleanupStats {
  totalCleanups: number;
  deletedToday: number;
  lastCleanup: CleanupHistoryEntry | null;
  tableSizes: TableSizes;
}

export function useCleanupHistory() {
  const [history, setHistory] = useState<CleanupHistoryEntry[]>([]);
  const [stats, setStats] = useState<CleanupStats>({
    totalCleanups: 0,
    deletedToday: 0,
    lastCleanup: null,
    tableSizes: {
      rate_limits: 0,
      security_audit_log: 0,
      webhook_delivery_logs: 0,
      form_edit_locks: 0,
      partial_submissions: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch cleanup history (last 30 entries)
      const { data: historyData, error: historyError } = await (supabase.from as any)('cleanup_history')
        .select('*')
        .order('executed_at', { ascending: false })
        .limit(30);

      if (historyError) throw historyError;

      // Fetch current table sizes - these tables may not exist, so we handle errors gracefully
      const fetchCount = async (tableName: string) => {
        try {
          const result = await (supabase.from as any)(tableName).select('*', { count: 'exact', head: true });
          return result.count ?? 0;
        } catch {
          return 0;
        }
      };

      const [
        rateLimitsCount,
        securityLogsCount,
        webhookLogsCount,
        formLocksCount,
        partialSubmissionsCount
      ] = await Promise.all([
        fetchCount('rate_limits'),
        fetchCount('security_audit_log'),
        fetchCount('webhook_delivery_logs'),
        fetchCount('form_edit_locks'),
        fetchCount('partial_submissions')
      ]);

      const tableSizes: TableSizes = {
        rate_limits: rateLimitsCount,
        security_audit_log: securityLogsCount,
        webhook_delivery_logs: webhookLogsCount,
        form_edit_locks: formLocksCount,
        partial_submissions: partialSubmissionsCount
      };

      // Calculate today's deletions
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const rawHistory = (historyData || []) as any[];
      const deletedToday = rawHistory
        .filter(h => new Date(h.executed_at) >= today)
        .reduce((sum, h) => sum + (h.total_records_deleted || 0), 0);

      // Type-cast the history data to our interface
      const typedHistory = rawHistory.map(h => ({
        ...h,
        table_sizes_before: (h.table_sizes_before as TableSizes) || {
          rate_limits: 0,
          security_audit_log: 0,
          webhook_delivery_logs: 0,
          form_edit_locks: 0,
          partial_submissions: 0
        },
        errors: h.errors as Record<string, string> | null
      })) as CleanupHistoryEntry[];

      setHistory(typedHistory);
      setStats({
        totalCleanups: typedHistory.length,
        deletedToday,
        lastCleanup: typedHistory[0] || null,
        tableSizes
      });

    } catch (err: any) {
      console.error('Error fetching cleanup history:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return {
    history,
    stats,
    loading,
    error,
    refetch: fetchHistory
  };
}
