-- Create system_config table for admin system configuration
CREATE TABLE public.system_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key TEXT NOT NULL UNIQUE,
  config_value TEXT,
  category TEXT DEFAULT 'general',
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage system config" ON public.system_config
  FOR ALL USING (public.is_admin(auth.uid()));

-- Create system_config_audit table for tracking changes
CREATE TABLE public.system_config_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_id UUID NOT NULL REFERENCES public.system_config(id) ON DELETE CASCADE,
  old_value TEXT,
  new_value TEXT,
  changed_by UUID REFERENCES auth.users(id),
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.system_config_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view config audit" ON public.system_config_audit
  FOR SELECT USING (public.is_admin(auth.uid()));

-- Create subscription_tiers table for pricing configuration
CREATE TABLE public.subscription_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  price_monthly DECIMAL(10, 2) DEFAULT 0,
  price_yearly DECIMAL(10, 2) DEFAULT 0,
  stripe_price_id_monthly TEXT,
  stripe_price_id_yearly TEXT,
  features JSONB DEFAULT '[]',
  limits JSONB DEFAULT '{}',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.subscription_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active subscription tiers" ON public.subscription_tiers
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage subscription tiers" ON public.subscription_tiers
  FOR ALL USING (public.is_admin(auth.uid()));

-- Insert default subscription tiers
INSERT INTO public.subscription_tiers (name, display_name, price_monthly, price_yearly, features, limits, sort_order) VALUES
('free', 'Free', 0, 0, '["3 forms", "100 responses/month", "Basic analytics"]', '{"forms": 3, "responses_per_month": 100}', 1),
('pro', 'Pro', 19, 190, '["Unlimited forms", "1000 responses/month", "Advanced analytics", "Priority support"]', '{"forms": -1, "responses_per_month": 1000}', 2),
('enterprise', 'Enterprise', 49, 490, '["Unlimited forms", "Unlimited responses", "White-label", "Custom domain", "Dedicated support"]', '{"forms": -1, "responses_per_month": -1}', 3);

-- Create a public view for subscription tiers (for non-admin access)
CREATE VIEW public.public_subscription_tiers AS
SELECT id, name, display_name, price_monthly, price_yearly, features, limits, sort_order
FROM public.subscription_tiers
WHERE is_active = true;

-- Grant select on the view to authenticated and anon roles
GRANT SELECT ON public.public_subscription_tiers TO authenticated, anon;