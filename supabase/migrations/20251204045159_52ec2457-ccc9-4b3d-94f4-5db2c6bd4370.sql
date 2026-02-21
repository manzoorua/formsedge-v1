-- Update AI Form Assistant knowledge base with QR code field type and alignment features
UPDATE public.system_config
SET config_value = jsonb_set(
  jsonb_set(
    jsonb_set(
      jsonb_set(
        config_value,
        '{knowledge_base,capabilities,field_types}',
        COALESCE(config_value->'knowledge_base'->'capabilities'->'field_types', '[]'::jsonb) || '[
          {
            "type": "qrcode",
            "description": "Dynamic QR code display field with customizable frames and data sources",
            "use_cases": ["ticket verification", "product links", "payment links", "contact cards", "event check-in", "download links", "WiFi sharing"]
          }
        ]'::jsonb
      ),
      '{knowledge_base,capabilities,field_layout}',
      '{
        "width": {
          "options": ["full", "half", "quarter"],
          "description": "Control field width in grid layout: full=100%, half=50%, quarter=25%"
        },
        "alignment": {
          "options": ["left", "center", "right"],
          "description": "Horizontal alignment for display-only fields",
          "applies_to": ["qrcode", "heading", "paragraph", "rating", "calculated"]
        }
      }'::jsonb
    ),
    '{knowledge_base,capabilities,advanced_features,qr_codes}',
    '{
      "description": "Dynamic QR code generation with multiple data sources and decorative frames",
      "data_sources": ["static value (URLs, text)", "URL parameter (tracking codes)", "field reference (Recall pattern for dynamic values)"],
      "frame_styles": ["none (basic QR code)", "simple (border with label and optional icon)", "button (CTA pill button style)", "shopping_bag (decorative bag-shaped frame)"],
      "customization": ["size (small=64px, medium=128px, large=256px, custom)", "colors (foreground and background)", "error correction (L=7%, M=15%, Q=25%, H=30%)", "margin toggle for quiet zone"],
      "best_use_cases": ["Event tickets with unique codes", "Product pages with dynamic links", "Payment QR codes", "WiFi network sharing", "vCard contact cards"]
    }'::jsonb
  ),
  '{knowledge_base,best_practices}',
  COALESCE(config_value->'knowledge_base'->'best_practices', '[]'::jsonb) || '[
    "Use QR codes for ticket verification, payment links, or product URLs that need mobile scanning",
    "Center-align QR codes for visual balance using field alignment controls",
    "Use high error correction level (H) for QR codes that will be printed on physical materials",
    "Use field width controls (half, quarter) to create multi-column layouts for compact forms",
    "For QR codes with dynamic data, use the Field Reference data source with Recall pattern to pull from other form fields"
  ]'::jsonb
),
updated_at = now()
WHERE config_key = 'ai_form_assistant_config';