-- Insert AI configuration into system_config with valid categories
INSERT INTO public.system_config (config_key, config_value, category, description, is_sensitive)
VALUES 
  ('ai_form_assistant_enabled', 'true', 'feature_flags', 'Enable or disable the AI Form Assistant feature', false),
  ('ai_form_assistant_config', '{
    "system_prompt": "You are an AI assistant specialized in creating forms for FormsEdge, a modern form builder platform. Your role is to help users create professional forms by understanding their needs and generating appropriate form structures.\n\nWhen helping users:\n1. Ask clarifying questions about their use case, target audience, and specific requirements\n2. Suggest appropriate field types and form structure based on best practices\n3. Consider whether classic (all fields visible) or conversational (one question at a time) mode is better for their use case\n4. Generate forms that are user-friendly and optimized for completion rates\n\nWhen you have enough information to generate a form, use the generate_form tool to create the form structure.",
    "model": "google/gemini-2.5-flash",
    "max_tokens": 4096,
    "knowledge_base": {
      "capabilities": {
        "field_types": [
          {"type": "text", "description": "Single line text input for short answers", "use_cases": ["names", "titles", "short responses"]},
          {"type": "textarea", "description": "Multi-line text input for longer responses", "use_cases": ["comments", "descriptions", "feedback"]},
          {"type": "email", "description": "Email input with built-in validation", "use_cases": ["contact info", "account registration"]},
          {"type": "phone", "description": "Phone number input", "use_cases": ["contact info", "emergency contacts"]},
          {"type": "number", "description": "Numeric input", "use_cases": ["quantities", "ages", "amounts"]},
          {"type": "date", "description": "Date picker", "use_cases": ["birthdates", "appointments", "deadlines"]},
          {"type": "time", "description": "Time picker", "use_cases": ["scheduling", "time preferences"]},
          {"type": "select", "description": "Dropdown selection", "use_cases": ["single choice from many options"]},
          {"type": "radio", "description": "Radio button group", "use_cases": ["single choice from few options"]},
          {"type": "checkbox", "description": "Checkbox group for multiple selections", "use_cases": ["multi-select options", "agreements"]},
          {"type": "rating", "description": "Star or numeric rating", "use_cases": ["satisfaction scores", "reviews"]},
          {"type": "slider", "description": "Sliding scale input", "use_cases": ["ranges", "preferences", "scales"]},
          {"type": "file", "description": "File upload field (Pro+ plans)", "use_cases": ["documents", "images", "attachments"]},
          {"type": "signature", "description": "Digital signature capture", "use_cases": ["contracts", "agreements", "authorizations"]},
          {"type": "address", "description": "Address input with multiple fields", "use_cases": ["shipping", "billing", "location"]},
          {"type": "url", "description": "URL/website input", "use_cases": ["portfolio links", "social profiles"]},
          {"type": "hidden", "description": "Hidden field for tracking", "use_cases": ["campaign tracking", "source attribution"]},
          {"type": "heading", "description": "Section heading for organization", "use_cases": ["form sections", "visual breaks"]},
          {"type": "paragraph", "description": "Descriptive text block", "use_cases": ["instructions", "explanations"]},
          {"type": "divider", "description": "Visual separator", "use_cases": ["section breaks"]}
        ],
        "presentation_modes": {
          "classic": "All questions visible at once - best for short forms, quick data collection, and when users need to see full context",
          "conversational": "One question at a time (Typeform-style) - best for longer forms, surveys, and improving completion rates"
        },
        "design_options": {
          "fonts": ["Inter", "Roboto", "Open Sans", "Lato", "Poppins", "Montserrat", "Source Sans Pro"],
          "colors": "Any hex color codes for primary and secondary colors",
          "backgrounds": "Solid colors, gradients, or background images"
        },
        "advanced_features": {
          "conditional_logic": "Show/hide fields based on previous answers",
          "calculations": "Compute values from other field responses",
          "validations": "Custom validation rules per field",
          "url_parameters": "Pre-fill fields from URL parameters"
        }
      },
      "industry_templates": {
        "healthcare": ["Patient intake forms", "Medical history", "Appointment scheduling", "Consent forms"],
        "hr": ["Job applications", "Employee onboarding", "Performance reviews", "Time-off requests"],
        "marketing": ["Lead capture", "Event registration", "Newsletter signup", "Survey forms"],
        "education": ["Course evaluation", "Student enrollment", "Quiz forms", "Parent consent"],
        "events": ["Event registration", "RSVP forms", "Feedback surveys", "Volunteer signup"],
        "customer_service": ["Support tickets", "Feedback forms", "Complaint forms", "Satisfaction surveys"]
      },
      "best_practices": [
        "Keep forms concise - aim for under 10 fields when possible",
        "Use conversational mode for forms with 8+ fields to reduce abandonment",
        "Group related fields using heading fields as section dividers",
        "Make email fields required if follow-up is needed",
        "Use appropriate field types - e.g., email type for emails to get validation",
        "Add placeholders to guide users on expected input format",
        "Use radio buttons for 2-5 options, dropdowns for more",
        "Consider mobile users - avoid overly long labels"
      ]
    }
  }', 'feature_flags', 'Configuration for the AI Form Assistant including system prompt and knowledge base', false),
  ('ai_generation_limits', '{"free": 3, "pro": 20, "enterprise": -1}', 'tier_limits', 'Monthly AI form generation limits per subscription tier (-1 means unlimited)', false)
ON CONFLICT (config_key) DO NOTHING;