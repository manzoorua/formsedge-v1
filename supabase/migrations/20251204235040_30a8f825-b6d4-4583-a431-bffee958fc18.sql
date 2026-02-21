-- Update profiles table with missing columns
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'free';

-- Update forms table with missing columns
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false;
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS accept_responses BOOLEAN DEFAULT true;
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS primary_color TEXT DEFAULT '#6366f1';
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS secondary_color TEXT DEFAULT '#8b5cf6';
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS font_family TEXT DEFAULT 'Inter';
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS background_image TEXT;
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS custom_css TEXT;
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS redirect_url TEXT;
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS thank_you_message TEXT DEFAULT 'Thank you for your submission!';
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS url_params_config JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS layout JSONB DEFAULT '{"columns": 1, "grid_gap": "md", "responsive": true}'::jsonb;
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS background JSONB DEFAULT '{}'::jsonb;

-- Update form_fields table with missing columns
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS validation_rules JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS conditional_logic JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS calculations JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS styling JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS logic_conditions JSONB DEFAULT '{}'::jsonb;

-- Rename field_type to type for compatibility (add alias column)
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS type TEXT;
UPDATE public.form_fields SET type = field_type WHERE type IS NULL;

-- Create admin_users table for admin checks
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  is_admin BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view admin_users" ON public.admin_users FOR SELECT USING (true);

-- Create team_members table
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID NOT NULL REFERENCES public.forms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'viewer',
  invited_by UUID REFERENCES auth.users(id),
  invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(form_id, user_id)
);

ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Form owners can manage team members" ON public.team_members FOR ALL 
  USING (EXISTS (SELECT 1 FROM public.forms WHERE forms.id = team_members.form_id AND forms.owner_id = auth.uid()));
CREATE POLICY "Team members can view own membership" ON public.team_members FOR SELECT 
  USING (auth.uid() = user_id);

-- Create referral_codes table
CREATE TABLE IF NOT EXISTS public.referral_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  uses_count INTEGER DEFAULT 0,
  max_uses INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own referral codes" ON public.referral_codes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own referral codes" ON public.referral_codes FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Update handle_new_user function to include new fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name, first_name, last_name, subscription_plan)
  VALUES (
    NEW.id, 
    NEW.email, 
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    'free'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;