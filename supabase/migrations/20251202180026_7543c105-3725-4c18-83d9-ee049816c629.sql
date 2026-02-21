-- =====================================================
-- SCALABILITY OPTIMIZATIONS: Cleanup Functions & Indexes
-- =====================================================

-- 1. Cleanup Functions
-- ---------------------

-- Clean up rate_limits older than 24 hours (updated version returns count)
CREATE OR REPLACE FUNCTION public.cleanup_expired_rate_limits()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM public.rate_limits
  WHERE window_start < now() - interval '24 hours';
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

-- Clean up security audit logs older than 90 days
CREATE OR REPLACE FUNCTION public.cleanup_old_security_logs()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM public.security_audit_log
  WHERE created_at < now() - interval '90 days';
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

-- Clean up successful webhook logs older than 30 days
CREATE OR REPLACE FUNCTION public.cleanup_old_webhook_logs()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM public.webhook_delivery_logs
  WHERE created_at < now() - interval '30 days'
    AND status = 'success';
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

-- 2. Performance Indexes
-- ----------------------

-- Rate limits cleanup index
CREATE INDEX IF NOT EXISTS idx_rate_limits_window_start 
ON public.rate_limits(window_start);

-- Rate limits lookup index (composite for check_rate_limit function)
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_endpoint_window 
ON public.rate_limits(ip_address, endpoint, window_start);

-- Security audit log indexes
CREATE INDEX IF NOT EXISTS idx_security_audit_log_created_at 
ON public.security_audit_log(created_at);

CREATE INDEX IF NOT EXISTS idx_security_audit_log_event_type 
ON public.security_audit_log(event_type);

CREATE INDEX IF NOT EXISTS idx_security_audit_log_user_id 
ON public.security_audit_log(user_id);

-- Webhook delivery logs indexes
CREATE INDEX IF NOT EXISTS idx_webhook_delivery_logs_created_at 
ON public.webhook_delivery_logs(created_at);

CREATE INDEX IF NOT EXISTS idx_webhook_delivery_logs_status_created 
ON public.webhook_delivery_logs(status, created_at);

-- Forms table indexes for common queries
CREATE INDEX IF NOT EXISTS idx_forms_owner_id_created 
ON public.forms(owner_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_forms_status_public 
ON public.forms(status, is_public) WHERE is_public = true;

-- Form responses indexes
CREATE INDEX IF NOT EXISTS idx_form_responses_form_id_partial 
ON public.form_responses(form_id, is_partial);