-- Add missing columns to forms table for AI form assistant
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS logo_url text;
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS presentation_mode text DEFAULT 'classic';