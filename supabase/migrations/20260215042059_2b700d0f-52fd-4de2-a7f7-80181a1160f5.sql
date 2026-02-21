
-- Fix: Remove overly permissive RLS policies on referrals table
-- Service role bypasses RLS entirely, so these policies are unnecessary
-- and dangerously grant INSERT/UPDATE to ALL authenticated users

DROP POLICY IF EXISTS "Service role can insert referrals" ON public.referrals;
DROP POLICY IF EXISTS "Service role can update referrals" ON public.referrals;

-- Fix: Remove overly permissive RLS policies on referral_rewards table
DROP POLICY IF EXISTS "Service role can insert rewards" ON public.referral_rewards;
DROP POLICY IF EXISTS "Service role can update rewards" ON public.referral_rewards;
