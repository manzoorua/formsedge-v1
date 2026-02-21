-- Add presentation_mode column to forms table for conversational flow support
ALTER TABLE public.forms 
ADD COLUMN IF NOT EXISTS presentation_mode text DEFAULT 'classic' 
CHECK (presentation_mode IN ('classic', 'conversational'));

COMMENT ON COLUMN public.forms.presentation_mode IS 
  'Form display mode: classic (all fields at once) or conversational (one question at a time, Typeform-style)';