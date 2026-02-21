-- Create chatbot_settings table
CREATE TABLE public.chatbot_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Insert required seed data
INSERT INTO public.chatbot_settings (setting_key, setting_value)
VALUES 
  ('chatbot_enabled', '{"enabled": false}'::jsonb),
  ('chatbot_config', '{"widgetId": "widget_7243353be9689ba901ea6816", "mode": "app", "initialState": "closed"}'::jsonb);

-- Enable RLS
ALTER TABLE public.chatbot_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings (needed for chatbot visibility check on all pages)
CREATE POLICY "Anyone can read chatbot settings"
  ON public.chatbot_settings FOR SELECT
  USING (true);

-- Only admins can modify settings  
CREATE POLICY "Admins can update chatbot settings"
  ON public.chatbot_settings FOR UPDATE
  USING (public.is_admin(auth.uid()));

-- Add updated_at trigger
CREATE TRIGGER set_chatbot_settings_updated_at
  BEFORE UPDATE ON public.chatbot_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable Realtime for live settings sync
ALTER PUBLICATION supabase_realtime ADD TABLE public.chatbot_settings;