-- Create enum for test status
CREATE TYPE public.ab_test_status AS ENUM ('draft', 'running', 'paused', 'completed');

-- Create A/B tests table
CREATE TABLE public.funnel_ab_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funnel_id UUID NOT NULL REFERENCES public.funnels(id) ON DELETE CASCADE,
  step_id UUID NOT NULL REFERENCES public.funnel_steps(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status ab_test_status NOT NULL DEFAULT 'draft',
  winner_variant_id UUID,
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(step_id)
);

-- Create A/B test variants table
CREATE TABLE public.funnel_ab_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.funnel_ab_tests(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Variant',
  traffic_percentage INTEGER NOT NULL DEFAULT 50 CHECK (traffic_percentage >= 0 AND traffic_percentage <= 100),
  variant_config JSONB NOT NULL DEFAULT '{}',
  is_control BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create visitor variant assignments table
CREATE TABLE public.funnel_ab_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.funnel_ab_tests(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.funnel_ab_variants(id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(test_id, visitor_id)
);

-- Enable RLS
ALTER TABLE public.funnel_ab_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funnel_ab_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funnel_ab_assignments ENABLE ROW LEVEL SECURITY;

-- RLS policies for funnel_ab_tests
CREATE POLICY "Users can view own funnel tests"
ON public.funnel_ab_tests FOR SELECT
USING (EXISTS (
  SELECT 1 FROM funnels WHERE funnels.id = funnel_ab_tests.funnel_id AND funnels.owner_id = auth.uid()
));

CREATE POLICY "Users can create tests for own funnels"
ON public.funnel_ab_tests FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM funnels WHERE funnels.id = funnel_ab_tests.funnel_id AND funnels.owner_id = auth.uid()
));

CREATE POLICY "Users can update own funnel tests"
ON public.funnel_ab_tests FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM funnels WHERE funnels.id = funnel_ab_tests.funnel_id AND funnels.owner_id = auth.uid()
));

CREATE POLICY "Users can delete own funnel tests"
ON public.funnel_ab_tests FOR DELETE
USING (EXISTS (
  SELECT 1 FROM funnels WHERE funnels.id = funnel_ab_tests.funnel_id AND funnels.owner_id = auth.uid()
));

-- RLS policies for funnel_ab_variants
CREATE POLICY "Users can view variants of own tests"
ON public.funnel_ab_variants FOR SELECT
USING (EXISTS (
  SELECT 1 FROM funnel_ab_tests t
  JOIN funnels f ON f.id = t.funnel_id
  WHERE t.id = funnel_ab_variants.test_id AND f.owner_id = auth.uid()
));

CREATE POLICY "Users can create variants for own tests"
ON public.funnel_ab_variants FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM funnel_ab_tests t
  JOIN funnels f ON f.id = t.funnel_id
  WHERE t.id = funnel_ab_variants.test_id AND f.owner_id = auth.uid()
));

CREATE POLICY "Users can update own test variants"
ON public.funnel_ab_variants FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM funnel_ab_tests t
  JOIN funnels f ON f.id = t.funnel_id
  WHERE t.id = funnel_ab_variants.test_id AND f.owner_id = auth.uid()
));

CREATE POLICY "Users can delete own test variants"
ON public.funnel_ab_variants FOR DELETE
USING (EXISTS (
  SELECT 1 FROM funnel_ab_tests t
  JOIN funnels f ON f.id = t.funnel_id
  WHERE t.id = funnel_ab_variants.test_id AND f.owner_id = auth.uid()
));

-- RLS policies for funnel_ab_assignments (public insert for visitor tracking)
CREATE POLICY "Anyone can create assignments for running tests"
ON public.funnel_ab_assignments FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM funnel_ab_tests t
  JOIN funnels f ON f.id = t.funnel_id
  WHERE t.id = funnel_ab_assignments.test_id 
  AND t.status = 'running'
  AND f.status = 'published'
));

CREATE POLICY "Users can view assignments for own tests"
ON public.funnel_ab_assignments FOR SELECT
USING (EXISTS (
  SELECT 1 FROM funnel_ab_tests t
  JOIN funnels f ON f.id = t.funnel_id
  WHERE t.id = funnel_ab_assignments.test_id AND f.owner_id = auth.uid()
));

-- Public read for variants of running tests (needed for visitor assignment)
CREATE POLICY "Public can view variants of running tests"
ON public.funnel_ab_variants FOR SELECT
USING (EXISTS (
  SELECT 1 FROM funnel_ab_tests t
  JOIN funnels f ON f.id = t.funnel_id
  WHERE t.id = funnel_ab_variants.test_id 
  AND t.status = 'running'
  AND f.status = 'published'
));

-- Public read for running tests on published funnels
CREATE POLICY "Public can view running tests on published funnels"
ON public.funnel_ab_tests FOR SELECT
USING (EXISTS (
  SELECT 1 FROM funnels f
  WHERE f.id = funnel_ab_tests.funnel_id 
  AND funnel_ab_tests.status = 'running'
  AND f.status = 'published'
));

-- Indexes
CREATE INDEX idx_ab_tests_step ON public.funnel_ab_tests(step_id);
CREATE INDEX idx_ab_tests_funnel ON public.funnel_ab_tests(funnel_id);
CREATE INDEX idx_ab_variants_test ON public.funnel_ab_variants(test_id);
CREATE INDEX idx_ab_assignments_test ON public.funnel_ab_assignments(test_id);
CREATE INDEX idx_ab_assignments_visitor ON public.funnel_ab_assignments(visitor_id);

-- Trigger for updated_at
CREATE TRIGGER update_ab_tests_updated_at
BEFORE UPDATE ON public.funnel_ab_tests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();