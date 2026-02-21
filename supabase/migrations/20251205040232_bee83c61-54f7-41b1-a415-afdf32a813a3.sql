-- Create form_templates table
CREATE TABLE public.form_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'General',
  tags TEXT[] DEFAULT '{}',
  template_data JSONB NOT NULL DEFAULT '{}',
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.form_templates ENABLE ROW LEVEL SECURITY;

-- Public can view all templates (read-only for everyone)
CREATE POLICY "Anyone can view templates"
ON public.form_templates
FOR SELECT
USING (true);

-- Only admins can insert templates
CREATE POLICY "Admins can insert templates"
ON public.form_templates
FOR INSERT
WITH CHECK (public.is_admin(auth.uid()));

-- Only admins can update templates
CREATE POLICY "Admins can update templates"
ON public.form_templates
FOR UPDATE
USING (public.is_admin(auth.uid()));

-- Only admins can delete templates
CREATE POLICY "Admins can delete templates"
ON public.form_templates
FOR DELETE
USING (public.is_admin(auth.uid()));

-- Create trigger for updated_at
CREATE TRIGGER update_form_templates_updated_at
BEFORE UPDATE ON public.form_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample templates
INSERT INTO public.form_templates (title, description, category, tags, is_featured, template_data) VALUES
(
  'Contact Form',
  'A simple contact form with name, email, and message fields.',
  'Contact',
  ARRAY['contact', 'basic', 'support'],
  true,
  '{"form": {"title": "Contact Us", "description": "We''d love to hear from you!", "presentation_mode": "classic"}, "fields": [{"type": "text", "label": "Full Name", "required": true, "placeholder": "Enter your full name"}, {"type": "email", "label": "Email Address", "required": true, "placeholder": "your@email.com"}, {"type": "phone", "label": "Phone Number", "required": false, "placeholder": "(555) 123-4567"}, {"type": "textarea", "label": "Message", "required": true, "placeholder": "How can we help you?"}]}'
),
(
  'Customer Feedback Survey',
  'Collect valuable feedback from your customers with this comprehensive survey.',
  'Survey',
  ARRAY['survey', 'feedback', 'customer'],
  true,
  '{"form": {"title": "Customer Feedback", "description": "Help us improve by sharing your experience", "presentation_mode": "classic"}, "fields": [{"type": "rating", "label": "Overall Satisfaction", "required": true, "settings": {"maxRating": 5}}, {"type": "select", "label": "How did you hear about us?", "required": true, "options": [{"label": "Search Engine", "value": "search"}, {"label": "Social Media", "value": "social"}, {"label": "Friend/Family", "value": "referral"}, {"label": "Advertisement", "value": "ad"}, {"label": "Other", "value": "other"}]}, {"type": "textarea", "label": "What do you like most about our service?", "required": false}, {"type": "textarea", "label": "What could we improve?", "required": false}, {"type": "checkbox", "label": "Would you recommend us to others?", "required": false}]}'
),
(
  'User Registration',
  'Standard user registration form with validation.',
  'Registration',
  ARRAY['registration', 'signup', 'user'],
  true,
  '{"form": {"title": "Create Your Account", "description": "Join us today and get started", "presentation_mode": "classic"}, "fields": [{"type": "text", "label": "First Name", "required": true, "placeholder": "John"}, {"type": "text", "label": "Last Name", "required": true, "placeholder": "Doe"}, {"type": "email", "label": "Email", "required": true, "placeholder": "john@example.com"}, {"type": "phone", "label": "Phone", "required": false}, {"type": "select", "label": "Country", "required": true, "options": [{"label": "United States", "value": "us"}, {"label": "United Kingdom", "value": "uk"}, {"label": "Canada", "value": "ca"}, {"label": "Australia", "value": "au"}, {"label": "Other", "value": "other"}]}, {"type": "checkbox", "label": "I agree to the Terms of Service", "required": true}]}'
),
(
  'Lead Qualification Form',
  'Qualify leads with targeted questions about their needs and budget.',
  'Lead Generation',
  ARRAY['lead', 'sales', 'qualification'],
  true,
  '{"form": {"title": "Tell Us About Your Project", "description": "Help us understand your needs better", "presentation_mode": "classic"}, "fields": [{"type": "text", "label": "Company Name", "required": true}, {"type": "text", "label": "Your Name", "required": true}, {"type": "email", "label": "Work Email", "required": true}, {"type": "phone", "label": "Phone Number", "required": false}, {"type": "select", "label": "Company Size", "required": true, "options": [{"label": "1-10 employees", "value": "1-10"}, {"label": "11-50 employees", "value": "11-50"}, {"label": "51-200 employees", "value": "51-200"}, {"label": "201-500 employees", "value": "201-500"}, {"label": "500+ employees", "value": "500+"}]}, {"type": "select", "label": "Budget Range", "required": true, "options": [{"label": "Under $5,000", "value": "under-5k"}, {"label": "$5,000 - $15,000", "value": "5k-15k"}, {"label": "$15,000 - $50,000", "value": "15k-50k"}, {"label": "$50,000+", "value": "50k+"}]}, {"type": "textarea", "label": "Project Description", "required": true}]}'
),
(
  'Event Registration',
  'Perfect for conferences, workshops, and meetups.',
  'Events',
  ARRAY['event', 'registration', 'conference'],
  true,
  '{"form": {"title": "Event Registration", "description": "Reserve your spot today!", "presentation_mode": "classic"}, "fields": [{"type": "text", "label": "Full Name", "required": true}, {"type": "email", "label": "Email", "required": true}, {"type": "phone", "label": "Phone", "required": false}, {"type": "text", "label": "Company/Organization", "required": false}, {"type": "select", "label": "Ticket Type", "required": true, "options": [{"label": "General Admission", "value": "general"}, {"label": "VIP", "value": "vip"}, {"label": "Student", "value": "student"}]}, {"type": "textarea", "label": "Dietary Requirements", "required": false}, {"type": "checkbox", "label": "I agree to receive event updates via email", "required": false}]}'
),
(
  'Product Feedback with NPS',
  'Measure customer satisfaction with Net Promoter Score.',
  'Survey',
  ARRAY['nps', 'feedback', 'product'],
  false,
  '{"form": {"title": "Product Feedback", "description": "Your feedback helps us build better products", "presentation_mode": "classic"}, "fields": [{"type": "nps", "label": "How likely are you to recommend our product to a friend or colleague?", "required": true}, {"type": "textarea", "label": "What is the primary reason for your score?", "required": true}, {"type": "select", "label": "Which feature do you use most?", "required": false, "options": [{"label": "Dashboard", "value": "dashboard"}, {"label": "Reports", "value": "reports"}, {"label": "Integrations", "value": "integrations"}, {"label": "API", "value": "api"}]}, {"type": "textarea", "label": "Any additional feedback?", "required": false}]}'
),
(
  'Job Application',
  'Streamlined job application form for recruiting.',
  'HR',
  ARRAY['job', 'application', 'hr', 'recruiting'],
  false,
  '{"form": {"title": "Job Application", "description": "We''re excited to learn more about you!", "presentation_mode": "classic"}, "fields": [{"type": "text", "label": "Full Name", "required": true}, {"type": "email", "label": "Email", "required": true}, {"type": "phone", "label": "Phone", "required": true}, {"type": "url", "label": "LinkedIn Profile", "required": false}, {"type": "url", "label": "Portfolio Website", "required": false}, {"type": "textarea", "label": "Why are you interested in this position?", "required": true}, {"type": "textarea", "label": "Relevant Experience", "required": true}, {"type": "select", "label": "When can you start?", "required": true, "options": [{"label": "Immediately", "value": "immediately"}, {"label": "2 weeks notice", "value": "2-weeks"}, {"label": "1 month notice", "value": "1-month"}, {"label": "Other", "value": "other"}]}]}'
),
(
  'Newsletter Signup',
  'Simple newsletter subscription form.',
  'Marketing',
  ARRAY['newsletter', 'email', 'subscription'],
  false,
  '{"form": {"title": "Stay Updated", "description": "Subscribe to our newsletter for the latest updates", "presentation_mode": "classic"}, "fields": [{"type": "text", "label": "First Name", "required": true}, {"type": "email", "label": "Email Address", "required": true}, {"type": "select", "label": "How often would you like to hear from us?", "required": true, "options": [{"label": "Weekly", "value": "weekly"}, {"label": "Monthly", "value": "monthly"}, {"label": "Only important updates", "value": "important"}]}, {"type": "checkbox", "label": "I agree to receive marketing emails", "required": true}]}'
),
(
  'Conversational Contact',
  'A conversational-style contact form for better engagement.',
  'Contact',
  ARRAY['contact', 'conversational', 'recall'],
  true,
  '{"form": {"title": "Let''s Chat", "description": "Tell us about yourself", "presentation_mode": "conversational"}, "fields": [{"type": "text", "label": "What''s your name?", "required": true, "placeholder": "Your name"}, {"type": "email", "label": "And your email?", "required": true, "placeholder": "your@email.com"}, {"type": "select", "label": "What brings you here today?", "required": true, "options": [{"label": "I have a question", "value": "question"}, {"label": "I need support", "value": "support"}, {"label": "I want to give feedback", "value": "feedback"}, {"label": "Just exploring", "value": "exploring"}]}, {"type": "textarea", "label": "Tell us more...", "required": true, "placeholder": "Share your thoughts"}]}'
);