-- Create storage bucket for funnel assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('funnel-assets', 'funnel-assets', true);

-- Allow authenticated users to upload to their folder
CREATE POLICY "Users can upload funnel assets"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'funnel-assets' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow authenticated users to update their own files
CREATE POLICY "Users can update own funnel assets"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'funnel-assets' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow authenticated users to delete their own files
CREATE POLICY "Users can delete own funnel assets"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'funnel-assets' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow public read access to funnel assets
CREATE POLICY "Public can view funnel assets"
ON storage.objects
FOR SELECT
USING (bucket_id = 'funnel-assets');