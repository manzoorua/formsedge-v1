-- Create cleanup_history table for tracking maintenance operations
CREATE TABLE public.cleanup_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  executed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  duration_ms INTEGER NOT NULL,
  total_records_deleted INTEGER NOT NULL DEFAULT 0,
  triggered_by UUID, -- NULL for scheduled/API cleanups
  trigger_type TEXT NOT NULL DEFAULT 'manual', -- 'manual', 'scheduled', 'api'
  
  -- Per-operation details
  rate_limits_deleted INTEGER DEFAULT 0,
  security_logs_deleted INTEGER DEFAULT 0,
  webhook_logs_deleted INTEGER DEFAULT 0,
  form_locks_deleted INTEGER DEFAULT 0,
  partial_submissions_deleted INTEGER DEFAULT 0,
  
  -- Table sizes BEFORE cleanup (for trend tracking)
  table_sizes_before JSONB DEFAULT '{}'::jsonb,
  
  errors JSONB, -- Any errors that occurred
  success BOOLEAN NOT NULL DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for efficient querying
CREATE INDEX idx_cleanup_history_executed_at ON cleanup_history(executed_at DESC);

-- Enable RLS
ALTER TABLE public.cleanup_history ENABLE ROW LEVEL SECURITY;

-- Only admins can view cleanup history
CREATE POLICY "Admins can view cleanup history"
ON public.cleanup_history
FOR SELECT
USING (check_is_admin(auth.uid()));

-- System can insert cleanup history (service role)
CREATE POLICY "System can insert cleanup history"
ON public.cleanup_history
FOR INSERT
WITH CHECK (true);

-- Add comment for documentation
COMMENT ON TABLE public.cleanup_history IS 'Tracks database maintenance cleanup operations and their results';