-- Add ref column for Recall feature (allows referencing field values in other fields)
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS ref text;

-- Add width column for layout feature with default 'full'
ALTER TABLE public.form_fields ADD COLUMN IF NOT EXISTS width text DEFAULT 'full';

-- Add comments for documentation
COMMENT ON COLUMN public.form_fields.ref IS 'Stable reference for Recall tokens (e.g., full_name, company)';
COMMENT ON COLUMN public.form_fields.width IS 'Field width: full, half, or quarter';