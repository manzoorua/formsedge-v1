-- Create function to check if user is form owner
CREATE OR REPLACE FUNCTION public.is_form_owner(form_id uuid, user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.forms 
    WHERE forms.id = $1 AND forms.owner_id = $2
  );
$$;

-- Create function to check if user can access form (owner OR accepted team member)
CREATE OR REPLACE FUNCTION public.can_access_form(form_id uuid, user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT 
    public.is_form_owner($1, $2) OR 
    EXISTS (
      SELECT 1 FROM public.team_members 
      WHERE team_members.form_id = $1 
      AND team_members.user_id = $2 
      AND accepted_at IS NOT NULL
    );
$$;