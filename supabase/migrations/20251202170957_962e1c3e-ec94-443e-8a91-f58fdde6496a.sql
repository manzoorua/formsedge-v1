-- Add missing field types to support AI-generated complex forms
ALTER TYPE field_type ADD VALUE IF NOT EXISTS 'heading';
ALTER TYPE field_type ADD VALUE IF NOT EXISTS 'paragraph';
ALTER TYPE field_type ADD VALUE IF NOT EXISTS 'calculated';
ALTER TYPE field_type ADD VALUE IF NOT EXISTS 'address';
ALTER TYPE field_type ADD VALUE IF NOT EXISTS 'url';
ALTER TYPE field_type ADD VALUE IF NOT EXISTS 'hidden';