-- Fix overly permissive RLS policy on admin_users table
-- The old policy allowed ANY authenticated user to see all admin user IDs

-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;

-- Create a new policy that only allows admins to view admin_users
-- Using the existing is_admin() function to check admin status safely
CREATE POLICY "Only admins can view admin_users" ON public.admin_users
  FOR SELECT 
  USING (public.is_admin(auth.uid()));