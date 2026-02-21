-- Create a secure view for public form access that excludes sensitive columns
CREATE VIEW public.published_forms_public AS
SELECT 
  id,
  title,
  description,
  status,
  is_public,
  accept_responses,
  primary_color,
  secondary_color,
  logo_url,
  thank_you_message,
  redirect_url,
  custom_css,
  background_image,
  font_family,
  presentation_mode,
  enable_analytics,
  background,
  layout,
  url_params_config,
  settings,
  auto_save_interval,
  enable_partial_save,
  created_at,
  updated_at,
  published_at
FROM forms 
WHERE status = 'published';

-- Enable RLS on the view
ALTER VIEW public.published_forms_public SET (security_invoker = true);

-- Grant SELECT to anon and authenticated roles
GRANT SELECT ON public.published_forms_public TO anon;
GRANT SELECT ON public.published_forms_public TO authenticated;