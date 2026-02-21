-- Add admin SELECT policies for statistics access

-- 1. Profiles table - allow admins to view all profiles
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_admin(auth.uid()));

-- 2. Forms table - allow admins to view all forms
CREATE POLICY "Admins can view all forms" ON public.forms
  FOR SELECT USING (public.is_admin(auth.uid()));

-- 3. Form responses table - allow admins to view all responses
CREATE POLICY "Admins can view all responses" ON public.form_responses
  FOR SELECT USING (public.is_admin(auth.uid()));

-- 4. Referral codes table - allow admins to view all referral codes
CREATE POLICY "Admins can view all referral codes" ON public.referral_codes
  FOR SELECT USING (public.is_admin(auth.uid()));

-- 5. Referrals table - allow admins to view all referrals
CREATE POLICY "Admins can view all referrals" ON public.referrals
  FOR SELECT USING (public.is_admin(auth.uid()));

-- 6. Referral rewards table - allow admins to view all rewards
CREATE POLICY "Admins can view all rewards" ON public.referral_rewards
  FOR SELECT USING (public.is_admin(auth.uid()));