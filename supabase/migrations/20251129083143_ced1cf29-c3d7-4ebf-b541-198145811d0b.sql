-- ===========================================
-- Phase 1: Server-Side Form & Response Limit Enforcement
-- ===========================================

-- Function to get user's form limit based on subscription tier
CREATE OR REPLACE FUNCTION public.get_user_form_limit(user_id_param uuid)
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT st.max_forms 
     FROM subscribers s 
     JOIN subscription_tiers st ON s.subscription_tier = st.name
     WHERE s.user_id = user_id_param
     LIMIT 1),
    -- Default to free tier limit if no subscription found
    (SELECT max_forms FROM subscription_tiers WHERE name = 'free' LIMIT 1),
    3 -- Hardcoded fallback
  );
$$;

-- Function to get user's response limit per form based on subscription tier
CREATE OR REPLACE FUNCTION public.get_user_response_limit(user_id_param uuid)
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT st.max_responses_per_form 
     FROM subscribers s 
     JOIN subscription_tiers st ON s.subscription_tier = st.name
     WHERE s.user_id = user_id_param
     LIMIT 1),
    -- Default to free tier limit if no subscription found
    (SELECT max_responses_per_form FROM subscription_tiers WHERE name = 'free' LIMIT 1),
    100 -- Hardcoded fallback
  );
$$;

-- Function to count user's forms
CREATE OR REPLACE FUNCTION public.count_user_forms(user_id_param uuid)
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer FROM forms WHERE owner_id = user_id_param;
$$;

-- Function to count form responses
CREATE OR REPLACE FUNCTION public.count_form_responses(form_id_param uuid)
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer FROM form_responses WHERE form_id = form_id_param AND is_partial = false;
$$;

-- ===========================================
-- Trigger: Enforce form creation limit
-- ===========================================
CREATE OR REPLACE FUNCTION public.validate_form_creation_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  max_allowed integer;
  current_count integer;
  is_admin boolean;
BEGIN
  -- Check if user is admin (admins have unlimited forms)
  SELECT check_is_admin(NEW.owner_id) INTO is_admin;
  IF is_admin THEN
    RETURN NEW;
  END IF;

  -- Get user's form limit
  SELECT get_user_form_limit(NEW.owner_id) INTO max_allowed;
  
  -- If unlimited (-1), allow creation
  IF max_allowed = -1 THEN
    RETURN NEW;
  END IF;
  
  -- Count existing forms (exclude the current form if it's an update)
  SELECT COUNT(*)::integer INTO current_count 
  FROM forms 
  WHERE owner_id = NEW.owner_id 
    AND (TG_OP = 'INSERT' OR id != NEW.id);
  
  -- Check limit
  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Form limit exceeded. You have reached your plan limit of % forms. Please upgrade your subscription to create more forms.', max_allowed
      USING ERRCODE = 'P0001';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for form creation
DROP TRIGGER IF EXISTS enforce_form_creation_limit ON forms;
CREATE TRIGGER enforce_form_creation_limit
  BEFORE INSERT ON forms
  FOR EACH ROW
  EXECUTE FUNCTION validate_form_creation_limit();

-- ===========================================
-- Trigger: Enforce response submission limit
-- ===========================================
CREATE OR REPLACE FUNCTION public.validate_response_submission_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  form_owner_id uuid;
  max_allowed integer;
  current_count integer;
  is_admin boolean;
BEGIN
  -- Get form owner
  SELECT owner_id INTO form_owner_id FROM forms WHERE id = NEW.form_id;
  
  -- Check if form owner is admin (admins have unlimited responses)
  SELECT check_is_admin(form_owner_id) INTO is_admin;
  IF is_admin THEN
    RETURN NEW;
  END IF;

  -- Get owner's response limit
  SELECT get_user_response_limit(form_owner_id) INTO max_allowed;
  
  -- If unlimited (-1), allow submission
  IF max_allowed = -1 THEN
    RETURN NEW;
  END IF;
  
  -- Only count complete responses (not partial)
  -- Skip check for partial submissions
  IF NEW.is_partial = true THEN
    RETURN NEW;
  END IF;
  
  -- Count existing complete responses
  SELECT COUNT(*)::integer INTO current_count 
  FROM form_responses 
  WHERE form_id = NEW.form_id 
    AND is_partial = false
    AND (TG_OP = 'INSERT' OR id != NEW.id);
  
  -- Check limit
  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Response limit exceeded. This form has reached its limit of % responses. The form owner needs to upgrade their subscription.', max_allowed
      USING ERRCODE = 'P0002';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for response submission
DROP TRIGGER IF EXISTS enforce_response_submission_limit ON form_responses;
CREATE TRIGGER enforce_response_submission_limit
  BEFORE INSERT ON form_responses
  FOR EACH ROW
  EXECUTE FUNCTION validate_response_submission_limit();

-- Also enforce on UPDATE when changing from partial to complete
CREATE OR REPLACE FUNCTION public.validate_response_completion_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  form_owner_id uuid;
  max_allowed integer;
  current_count integer;
  is_admin boolean;
BEGIN
  -- Only check when transitioning from partial to complete
  IF OLD.is_partial = true AND NEW.is_partial = false THEN
    -- Get form owner
    SELECT owner_id INTO form_owner_id FROM forms WHERE id = NEW.form_id;
    
    -- Check if form owner is admin
    SELECT check_is_admin(form_owner_id) INTO is_admin;
    IF is_admin THEN
      RETURN NEW;
    END IF;

    -- Get owner's response limit
    SELECT get_user_response_limit(form_owner_id) INTO max_allowed;
    
    -- If unlimited, allow
    IF max_allowed = -1 THEN
      RETURN NEW;
    END IF;
    
    -- Count existing complete responses (excluding current)
    SELECT COUNT(*)::integer INTO current_count 
    FROM form_responses 
    WHERE form_id = NEW.form_id 
      AND is_partial = false
      AND id != NEW.id;
    
    -- Check limit
    IF current_count >= max_allowed THEN
      RAISE EXCEPTION 'Response limit exceeded. This form has reached its limit of % responses.', max_allowed
        USING ERRCODE = 'P0002';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for response completion
DROP TRIGGER IF EXISTS enforce_response_completion_limit ON form_responses;
CREATE TRIGGER enforce_response_completion_limit
  BEFORE UPDATE ON form_responses
  FOR EACH ROW
  EXECUTE FUNCTION validate_response_completion_limit();

-- ===========================================
-- Helper function for pre-flight validation (used by Edge Functions)
-- ===========================================
CREATE OR REPLACE FUNCTION public.check_form_limit(user_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  max_allowed integer;
  current_count integer;
  is_admin boolean;
BEGIN
  -- Check admin status
  SELECT check_is_admin(user_id_param) INTO is_admin;
  IF is_admin THEN
    RETURN jsonb_build_object(
      'allowed', true,
      'current', 0,
      'limit', -1,
      'remaining', -1,
      'is_admin', true
    );
  END IF;

  SELECT get_user_form_limit(user_id_param) INTO max_allowed;
  SELECT count_user_forms(user_id_param) INTO current_count;
  
  RETURN jsonb_build_object(
    'allowed', max_allowed = -1 OR current_count < max_allowed,
    'current', current_count,
    'limit', max_allowed,
    'remaining', CASE WHEN max_allowed = -1 THEN -1 ELSE GREATEST(0, max_allowed - current_count) END,
    'is_admin', false
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.check_response_limit(form_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  form_owner_id uuid;
  max_allowed integer;
  current_count integer;
  is_admin boolean;
BEGIN
  -- Get form owner
  SELECT owner_id INTO form_owner_id FROM forms WHERE id = form_id_param;
  
  IF form_owner_id IS NULL THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'error', 'Form not found'
    );
  END IF;

  -- Check admin status
  SELECT check_is_admin(form_owner_id) INTO is_admin;
  IF is_admin THEN
    RETURN jsonb_build_object(
      'allowed', true,
      'current', 0,
      'limit', -1,
      'remaining', -1,
      'is_admin', true
    );
  END IF;

  SELECT get_user_response_limit(form_owner_id) INTO max_allowed;
  SELECT count_form_responses(form_id_param) INTO current_count;
  
  RETURN jsonb_build_object(
    'allowed', max_allowed = -1 OR current_count < max_allowed,
    'current', current_count,
    'limit', max_allowed,
    'remaining', CASE WHEN max_allowed = -1 THEN -1 ELSE GREATEST(0, max_allowed - current_count) END,
    'is_admin', false
  );
END;
$$;