-- Create funnels table
CREATE TABLE public.funnels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  settings JSONB DEFAULT '{}',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for funnels
CREATE INDEX idx_funnels_owner ON public.funnels(owner_id);
CREATE INDEX idx_funnels_org ON public.funnels(organization_id);
CREATE INDEX idx_funnels_slug ON public.funnels(slug);
CREATE INDEX idx_funnels_status ON public.funnels(status);

-- Enable RLS on funnels
ALTER TABLE public.funnels ENABLE ROW LEVEL SECURITY;

-- RLS policies for funnels
CREATE POLICY "Users can view own funnels" ON public.funnels
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can create own funnels" ON public.funnels
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own funnels" ON public.funnels
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete own funnels" ON public.funnels
  FOR DELETE USING (auth.uid() = owner_id);

CREATE POLICY "Public can view published funnels" ON public.funnels
  FOR SELECT USING (status = 'published');

-- Create funnel_steps table
CREATE TABLE public.funnel_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funnel_id UUID NOT NULL REFERENCES public.funnels(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  step_type TEXT NOT NULL CHECK (step_type IN ('landing_page', 'form', 'thank_you', 'redirect', 'booking')),
  step_config JSONB DEFAULT '{}',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for funnel_steps
CREATE INDEX idx_funnel_steps_funnel ON public.funnel_steps(funnel_id);
CREATE INDEX idx_funnel_steps_order ON public.funnel_steps(funnel_id, order_index);

-- Enable RLS on funnel_steps
ALTER TABLE public.funnel_steps ENABLE ROW LEVEL SECURITY;

-- RLS policies for funnel_steps (inherit from parent funnel)
CREATE POLICY "Users can view steps of own funnels" ON public.funnel_steps
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.funnels WHERE funnels.id = funnel_steps.funnel_id AND funnels.owner_id = auth.uid())
  );

CREATE POLICY "Users can create steps in own funnels" ON public.funnel_steps
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.funnels WHERE funnels.id = funnel_steps.funnel_id AND funnels.owner_id = auth.uid())
  );

CREATE POLICY "Users can update steps in own funnels" ON public.funnel_steps
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.funnels WHERE funnels.id = funnel_steps.funnel_id AND funnels.owner_id = auth.uid())
  );

CREATE POLICY "Users can delete steps in own funnels" ON public.funnel_steps
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.funnels WHERE funnels.id = funnel_steps.funnel_id AND funnels.owner_id = auth.uid())
  );

CREATE POLICY "Public can view steps of published funnels" ON public.funnel_steps
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.funnels WHERE funnels.id = funnel_steps.funnel_id AND funnels.status = 'published')
  );

-- Create trigger for auto-updating updated_at
CREATE OR REPLACE FUNCTION public.update_funnel_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_funnels_updated_at
  BEFORE UPDATE ON public.funnels
  FOR EACH ROW EXECUTE FUNCTION public.update_funnel_updated_at();

CREATE TRIGGER trigger_funnel_steps_updated_at
  BEFORE UPDATE ON public.funnel_steps
  FOR EACH ROW EXECUTE FUNCTION public.update_funnel_updated_at();