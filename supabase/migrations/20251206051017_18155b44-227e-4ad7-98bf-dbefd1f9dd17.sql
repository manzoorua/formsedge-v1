-- Restrict funnel-assets bucket to only allow safe image formats
UPDATE storage.buckets 
SET allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
WHERE id = 'funnel-assets';