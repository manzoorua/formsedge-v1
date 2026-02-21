-- Phase 1: Create missing tables and add columns

-- 1.1 Create subscribers table for subscription tracking
CREATE TABLE public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_tier TEXT DEFAULT 'free',
  subscription_status TEXT DEFAULT 'inactive',
  subscription_end TIMESTAMPTZ,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscription" ON public.subscribers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all subscriptions" ON public.subscribers
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can manage subscriptions" ON public.subscribers
  FOR ALL USING (public.is_admin(auth.uid()));

-- 1.2 Create user_support_notes table
CREATE TABLE public.user_support_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES auth.users(id),
  note TEXT NOT NULL,
  priority TEXT DEFAULT 'low',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_support_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage support notes" ON public.user_support_notes
  FOR ALL USING (public.is_admin(auth.uid()));

-- 1.3 Create user_notifications table
CREATE TABLE public.user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT DEFAULT 'message',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  priority TEXT DEFAULT 'normal',
  is_read BOOLEAN DEFAULT FALSE,
  action_url TEXT,
  action_text TEXT,
  metadata JSONB DEFAULT '{}',
  sent_by UUID REFERENCES auth.users(id),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON public.user_notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON public.user_notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notifications" ON public.user_notifications
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Admins can insert notifications" ON public.user_notifications
  FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

-- 1.4 Add role column to admin_users if not exists
ALTER TABLE public.admin_users 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'admin';

-- 1.5 Add last_access_at to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS last_access_at TIMESTAMPTZ;

-- Create trigger to update last_access_at on profile access
CREATE OR REPLACE FUNCTION public.update_last_access()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles 
  SET last_access_at = NOW() 
  WHERE user_id = NEW.id;
  RETURN NEW;
END;
$$;