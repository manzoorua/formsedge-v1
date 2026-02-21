-- Create form_integrations table
CREATE TABLE public.form_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID NOT NULL REFERENCES public.forms(id) ON DELETE CASCADE,
  integration_type TEXT NOT NULL,
  name TEXT NOT NULL,
  configuration JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  status TEXT DEFAULT 'connected',
  last_triggered_at TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID NOT NULL
);

-- Create webhook_delivery_logs table
CREATE TABLE public.webhook_delivery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id UUID NOT NULL REFERENCES public.form_integrations(id) ON DELETE CASCADE,
  form_id UUID NOT NULL REFERENCES public.forms(id) ON DELETE CASCADE,
  response_id UUID,
  event_type TEXT NOT NULL,
  request_url TEXT NOT NULL,
  request_headers JSONB,
  request_body JSONB,
  response_status INTEGER,
  response_body TEXT,
  success BOOLEAN DEFAULT false,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  delivered_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE public.form_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_delivery_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies for form_integrations
CREATE POLICY "Users can view integrations of own forms"
ON public.form_integrations FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.forms
  WHERE forms.id = form_integrations.form_id
  AND forms.owner_id = auth.uid()
));

CREATE POLICY "Users can create integrations for own forms"
ON public.form_integrations FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.forms
  WHERE forms.id = form_integrations.form_id
  AND forms.owner_id = auth.uid()
));

CREATE POLICY "Users can update integrations of own forms"
ON public.form_integrations FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.forms
  WHERE forms.id = form_integrations.form_id
  AND forms.owner_id = auth.uid()
));

CREATE POLICY "Users can delete integrations of own forms"
ON public.form_integrations FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.forms
  WHERE forms.id = form_integrations.form_id
  AND forms.owner_id = auth.uid()
));

-- RLS policies for webhook_delivery_logs
CREATE POLICY "Users can view webhook logs of own forms"
ON public.webhook_delivery_logs FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.forms
  WHERE forms.id = webhook_delivery_logs.form_id
  AND forms.owner_id = auth.uid()
));

CREATE POLICY "Users can create webhook logs for own forms"
ON public.webhook_delivery_logs FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.forms
  WHERE forms.id = webhook_delivery_logs.form_id
  AND forms.owner_id = auth.uid()
));

-- Create indexes for performance
CREATE INDEX idx_form_integrations_form_id ON public.form_integrations(form_id);
CREATE INDEX idx_webhook_delivery_logs_integration_id ON public.webhook_delivery_logs(integration_id);
CREATE INDEX idx_webhook_delivery_logs_created_at ON public.webhook_delivery_logs(created_at DESC);

-- Create trigger for updated_at
CREATE TRIGGER update_form_integrations_updated_at
BEFORE UPDATE ON public.form_integrations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();