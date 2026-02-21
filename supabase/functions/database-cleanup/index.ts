import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cleanup-key',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const startTime = Date.now();
    let triggeredBy: string | null = null;
    let triggerType = 'api';
    
    // Security: Verify cleanup key OR admin authentication
    const cleanupKey = req.headers.get('x-cleanup-key');
    const expectedKey = Deno.env.get('CLEANUP_API_KEY');
    
    // If cleanup key is set, verify it
    if (expectedKey && cleanupKey !== expectedKey) {
      // Fall back to admin authentication check
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      // Verify user is admin
      const supabaseClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
      );
      
      const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
      if (authError || !user) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      // Check admin status
      const { data: isAdmin } = await supabaseClient.rpc('check_is_admin', {
        user_id_param: user.id
      });
      
      if (!isAdmin) {
        return new Response(
          JSON.stringify({ error: 'Admin access required' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      triggeredBy = user.id;
      triggerType = 'manual';
    } else if (cleanupKey === expectedKey) {
      triggerType = 'scheduled';
    }
    
    // Use service role for cleanup operations
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get table sizes BEFORE cleanup
    console.log('Fetching table sizes before cleanup...');
    const [
      rateLimitsCount,
      securityLogsCount,
      webhookLogsCount,
      formLocksCount,
      partialSubmissionsCount
    ] = await Promise.all([
      supabase.from('rate_limits').select('*', { count: 'exact', head: true }),
      supabase.from('security_audit_log').select('*', { count: 'exact', head: true }),
      supabase.from('webhook_delivery_logs').select('*', { count: 'exact', head: true }),
      supabase.from('form_edit_locks').select('*', { count: 'exact', head: true }),
      supabase.from('partial_submissions').select('*', { count: 'exact', head: true })
    ]);

    const tableSizesBefore = {
      rate_limits: rateLimitsCount.count ?? 0,
      security_audit_log: securityLogsCount.count ?? 0,
      webhook_delivery_logs: webhookLogsCount.count ?? 0,
      form_edit_locks: formLocksCount.count ?? 0,
      partial_submissions: partialSubmissionsCount.count ?? 0
    };

    console.log('Table sizes before cleanup:', tableSizesBefore);

    const results: Record<string, any> = {};

    // 1. Cleanup expired rate limits
    console.log('Running cleanup_expired_rate_limits...');
    const { data: rateLimitsDeleted, error: rateLimitsError } = await supabase
      .rpc('cleanup_expired_rate_limits');
    results.rate_limits = {
      deleted: rateLimitsDeleted ?? 0,
      error: rateLimitsError?.message ?? null
    };

    // 2. Cleanup old security logs (older than 90 days)
    console.log('Running cleanup_old_security_logs...');
    const { data: securityLogsDeleted, error: securityLogsError } = await supabase
      .rpc('cleanup_old_security_logs');
    results.security_logs = {
      deleted: securityLogsDeleted ?? 0,
      error: securityLogsError?.message ?? null
    };

    // 3. Cleanup old webhook logs (successful deliveries older than 30 days)
    console.log('Running cleanup_old_webhook_logs...');
    const { data: webhookLogsDeleted, error: webhookLogsError } = await supabase
      .rpc('cleanup_old_webhook_logs');
    results.webhook_logs = {
      deleted: webhookLogsDeleted ?? 0,
      error: webhookLogsError?.message ?? null
    };

    // 4. Cleanup expired form locks
    console.log('Running cleanup_expired_form_locks...');
    const { error: formLocksError } = await supabase
      .rpc('cleanup_expired_form_locks');
    
    // Calculate form locks deleted by comparing before/after
    const { count: formLocksAfter } = await supabase
      .from('form_edit_locks')
      .select('*', { count: 'exact', head: true });
    const formLocksDeleted = Math.max(0, (tableSizesBefore.form_edit_locks) - (formLocksAfter ?? 0));
    
    results.form_locks = {
      deleted: formLocksDeleted,
      status: formLocksError ? 'error' : 'success',
      error: formLocksError?.message ?? null
    };

    // 5. Cleanup expired partial submissions
    console.log('Running cleanup_expired_partial_submissions...');
    const { error: partialSubmissionsError } = await supabase
      .rpc('cleanup_expired_partial_submissions');
    
    // Calculate partial submissions deleted by comparing before/after
    const { count: partialSubmissionsAfter } = await supabase
      .from('partial_submissions')
      .select('*', { count: 'exact', head: true });
    const partialSubmissionsDeleted = Math.max(0, (tableSizesBefore.partial_submissions) - (partialSubmissionsAfter ?? 0));
    
    results.partial_submissions = {
      deleted: partialSubmissionsDeleted,
      status: partialSubmissionsError ? 'error' : 'success',
      error: partialSubmissionsError?.message ?? null
    };

    const duration = Date.now() - startTime;
    
    // Calculate totals
    const totalDeleted = 
      (results.rate_limits.deleted || 0) + 
      (results.security_logs.deleted || 0) + 
      (results.webhook_logs.deleted || 0) +
      (results.form_locks.deleted || 0) +
      (results.partial_submissions.deleted || 0);
    
    const hasErrors = Object.values(results).some((r: any) => r.error !== null);

    // Collect errors for logging
    const errors = hasErrors ? Object.fromEntries(
      Object.entries(results)
        .filter(([_, v]: [string, any]) => v.error)
        .map(([k, v]: [string, any]) => [k, v.error])
    ) : null;

    console.log('Cleanup completed:', { results, duration, totalDeleted });

    // Persist cleanup history
    console.log('Persisting cleanup history...');
    const { error: historyError } = await supabase
      .from('cleanup_history')
      .insert({
        duration_ms: duration,
        total_records_deleted: totalDeleted,
        triggered_by: triggeredBy,
        trigger_type: triggerType,
        rate_limits_deleted: results.rate_limits.deleted || 0,
        security_logs_deleted: results.security_logs.deleted || 0,
        webhook_logs_deleted: results.webhook_logs.deleted || 0,
        form_locks_deleted: results.form_locks.deleted || 0,
        partial_submissions_deleted: results.partial_submissions.deleted || 0,
        table_sizes_before: tableSizesBefore,
        errors: errors,
        success: !hasErrors
      });

    if (historyError) {
      console.error('Failed to persist cleanup history:', historyError);
    }

    return new Response(
      JSON.stringify({
        success: !hasErrors,
        timestamp: new Date().toISOString(),
        duration_ms: duration,
        total_records_deleted: totalDeleted,
        table_sizes_before: tableSizesBefore,
        details: results
      }),
      { 
        status: hasErrors ? 207 : 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Cleanup error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
