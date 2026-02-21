-- Create funnel_analytics table for tracking step-level events
CREATE TABLE public.funnel_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  funnel_id UUID NOT NULL REFERENCES public.funnels(id) ON DELETE CASCADE,
  step_id UUID NOT NULL REFERENCES public.funnel_steps(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'completion')),
  session_id TEXT NOT NULL,
  visitor_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for efficient querying
CREATE INDEX idx_funnel_analytics_funnel_id ON public.funnel_analytics(funnel_id);
CREATE INDEX idx_funnel_analytics_step_id ON public.funnel_analytics(step_id);
CREATE INDEX idx_funnel_analytics_created_at ON public.funnel_analytics(created_at);
CREATE INDEX idx_funnel_analytics_event_type ON public.funnel_analytics(event_type);

-- Enable RLS
ALTER TABLE public.funnel_analytics ENABLE ROW LEVEL SECURITY;

-- Anyone can insert analytics (for public funnels)
CREATE POLICY "Anyone can record analytics for published funnels"
ON public.funnel_analytics
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.funnels
    WHERE funnels.id = funnel_analytics.funnel_id
    AND funnels.status = 'published'
  )
);

-- Funnel owners can view their analytics
CREATE POLICY "Funnel owners can view analytics"
ON public.funnel_analytics
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.funnels
    WHERE funnels.id = funnel_analytics.funnel_id
    AND funnels.owner_id = auth.uid()
  )
);

-- Enable realtime for analytics
ALTER PUBLICATION supabase_realtime ADD TABLE public.funnel_analytics;