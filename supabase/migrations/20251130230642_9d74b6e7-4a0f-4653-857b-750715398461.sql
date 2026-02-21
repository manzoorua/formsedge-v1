-- Insert conversational form template to showcase the feature
INSERT INTO form_templates (
  id,
  title,
  description,
  category,
  is_featured,
  tags,
  template_data
) VALUES (
  gen_random_uuid(),
  'Conversational Survey',
  'A one-question-at-a-time survey experience. Engages respondents with a modern, Typeform-style flow that increases completion rates.',
  'Survey',
  true,
  ARRAY['conversational', 'survey', 'engagement', 'typeform-style', 'featured'],
  '{
    "form": {
      "title": "Quick Feedback Survey",
      "description": "Share your thoughts with us - just a few quick questions!",
      "presentation_mode": "conversational",
      "primary_color": "#6366f1",
      "secondary_color": "#8b5cf6",
      "font_family": "Inter",
      "thank_you_message": "Thank you for your valuable feedback! Your responses help us improve.",
      "enable_partial_save": true
    },
    "fields": [
      {
        "type": "text",
        "label": "What is your name?",
        "placeholder": "Enter your full name",
        "required": true,
        "ref": "name"
      },
      {
        "type": "email",
        "label": "What is your email address?",
        "placeholder": "you@example.com",
        "required": true,
        "ref": "email"
      },
      {
        "type": "rating",
        "label": "How would you rate your overall experience?",
        "description": "1 = Very Poor, 5 = Excellent",
        "required": true,
        "ref": "rating"
      },
      {
        "type": "radio",
        "label": "How likely are you to recommend us?",
        "required": true,
        "options": ["Very Likely", "Likely", "Neutral", "Unlikely", "Very Unlikely"],
        "ref": "nps"
      },
      {
        "type": "textarea",
        "label": "What could we do better?",
        "placeholder": "Share your suggestions...",
        "description": "Your feedback helps us improve our service",
        "required": false,
        "ref": "feedback"
      },
      {
        "type": "select",
        "label": "How did you hear about us?",
        "required": false,
        "options": ["Google Search", "Social Media", "Friend/Colleague", "Advertisement", "Other"],
        "ref": "source"
      }
    ]
  }'::jsonb
);