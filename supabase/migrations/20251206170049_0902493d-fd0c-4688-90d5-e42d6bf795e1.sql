-- Drop the view and recreate with security_invoker = true
DROP VIEW IF EXISTS public.public_subscription_tiers;

CREATE VIEW public.public_subscription_tiers 
WITH (security_invoker = true) AS
SELECT id, name, display_name, price_monthly, price_yearly, features, limits, sort_order
FROM public.subscription_tiers
WHERE is_active = true;

-- Grant select on the view to authenticated and anon roles
GRANT SELECT ON public.public_subscription_tiers TO authenticated, anon;