-- Add missing read_at column to user_notifications table
ALTER TABLE public.user_notifications 
ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ;

-- Enable realtime for user_notifications table
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_notifications;