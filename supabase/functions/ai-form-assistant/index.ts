import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.55.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Module-level cache (persists across requests in same isolate)
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache: {
  featureEnabled?: CacheEntry<boolean>;
  generationLimits?: CacheEntry<Record<string, number>>;
  aiConfig?: CacheEntry<{ system_prompt: string; knowledge_base: any; model: string }>;
} = {};

const CACHE_TTL = {
  featureEnabled: 5 * 60 * 1000,    // 5 minutes
  generationLimits: 5 * 60 * 1000,  // 5 minutes  
  aiConfig: 10 * 60 * 1000,         // 10 minutes (larger payload)
};

function getCached<T>(key: keyof typeof cache): T | null {
  const entry = cache[key] as CacheEntry<T> | undefined;
  if (entry && Date.now() < entry.expiresAt) {
    return entry.data;
  }
  return null;
}

function setCache<T>(key: keyof typeof cache, data: T, ttl: number): void {
  (cache as any)[key] = { data, expiresAt: Date.now() + ttl };
}

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface GeneratedForm {
  title: string;
  description?: string;
  presentation_mode: 'classic' | 'conversational';
  primary_color?: string;
  secondary_color?: string;
  font_family?: string;
  logo_url?: string;
  background?: {
    type: 'color' | 'gradient' | 'image';
    value: string;
    opacity?: number;
  };
  layout?: {
    columns: number;
    grid_gap: string;
    responsive: boolean;
  };
  thank_you_message?: string;
  redirect_url?: string;
  enable_partial_save?: boolean;
  url_params_config?: Array<{
    name: string;
    label?: string;
    description?: string;
    default_value?: string;
    include_in_responses?: boolean;
    show_in_export?: boolean;
  }>;
  fields: Array<{
    type: string;
    label: string;
    required?: boolean;
    placeholder?: string;
    description?: string;
    options?: string[] | { rows: string[]; columns: string[]; inputType: string };
    width?: 'full' | 'half' | 'quarter';
    ref?: string;
    alignment?: 'left' | 'center' | 'right';
    validation_rules?: Array<{
      type: string;
      value?: string | number;
      message?: string;
    }>;
    logic_conditions?: {
      action: 'show' | 'hide';
      conditions: Array<{
        fieldRef: string;
        operator: string;
        value?: string;
        logicOperator?: 'AND' | 'OR';
      }>;
    };
    calculations?: {
      expression: string;
      format?: 'number' | 'currency' | 'percentage';
      decimalPlaces?: number;
    };
    qrcode_options?: {
      dataSource: 'static' | 'urlParam' | 'fieldRef';
      staticValue?: string;
      urlParamName?: string;
      fieldRef?: string;
      size?: 'small' | 'medium' | 'large';
      frameStyle?: 'none' | 'simple' | 'button' | 'shopping_bag';
      frameLabel?: string;
      errorLevel?: 'L' | 'M' | 'Q' | 'H';
    };
  }>;
}

// Funnel generation tool schema
const generateFunnelTool = {
  type: "function",
  function: {
    name: "generate_funnel",
    description: "Generate a complete marketing funnel structure with steps, landing pages, and settings. Use this when the user wants to create a funnel.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "The name of the funnel" },
        description: { type: "string", description: "A brief description of the funnel's purpose" },
        settings: {
          type: "object",
          properties: {
            brandColor: { type: "string", description: "Primary brand color in hex format" },
            secondaryColor: { type: "string", description: "Secondary color in hex format" },
            fontFamily: { type: "string", enum: ["Inter", "Roboto", "Open Sans", "Poppins", "Montserrat"] },
            buttonStyle: { type: "string", enum: ["solid", "outline", "gradient", "rounded"] },
            seoTitle: { type: "string", description: "SEO title for the funnel" },
            seoDescription: { type: "string", description: "SEO meta description" }
          }
        },
        steps: {
          type: "array",
          description: "Array of funnel steps",
          items: {
            type: "object",
            properties: {
              name: { type: "string", description: "Step name" },
              step_type: { type: "string", enum: ["landing_page", "form", "thank_you", "redirect", "booking"] },
              step_config: {
                type: "object",
                properties: {
                  sections: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        type: { type: "string", enum: ["hero", "features", "testimonials", "cta", "form_embed", "text", "image", "video", "qrcode"] },
                        config: { type: "object", description: "Section-specific configuration" }
                      },
                      required: ["type", "config"]
                    }
                  },
                  headline: { type: "string" },
                  message: { type: "string" },
                  redirectUrl: { type: "string" }
                }
              }
            },
            required: ["name", "step_type", "step_config"]
          }
        }
      },
      required: ["name", "steps"]
    }
  }
};

const generateFormTool = {
  type: "function",
  function: {
    name: "generate_form",
    description: "Generate a complete form structure with fields, settings, and design. Use this when you have enough information to create the form.",
    parameters: {
      type: "object",
      properties: {
        title: { 
          type: "string", 
          description: "The title of the form" 
        },
        description: { 
          type: "string", 
          description: "A brief description of the form's purpose" 
        },
        presentation_mode: { 
          type: "string", 
          enum: ["classic", "conversational"],
          description: "classic = all questions visible at once, conversational = one question at a time (Typeform-style)" 
        },
        primary_color: { 
          type: "string", 
          description: "Primary color for the form in hex format (e.g., #3b82f6)" 
        },
        font_family: { 
          type: "string", 
          enum: ["Inter", "Roboto", "Open Sans", "Lato", "Poppins", "Montserrat"],
          description: "Font family for the form" 
        },
        secondary_color: { 
          type: "string", 
          description: "Secondary accent color in hex format (e.g., #64748b)" 
        },
        logo_url: { 
          type: "string", 
          description: "URL to form logo image to display at top of form" 
        },
        background: {
          type: "object",
          description: "Form background styling",
          properties: {
            type: { 
              type: "string", 
              enum: ["color", "gradient", "image"], 
              description: "Background type: solid color, gradient, or image" 
            },
            value: { 
              type: "string", 
              description: "Color hex (#ffffff), gradient CSS (linear-gradient(...)), or image URL" 
            },
            opacity: { 
              type: "number", 
              description: "Overlay opacity for images (0-100), allows text visibility over images" 
            }
          }
        },
        layout: {
          type: "object",
          description: "Grid layout configuration for classic mode",
          properties: {
            columns: { 
              type: "number", 
              enum: [1, 2, 3, 4], 
              description: "Number of grid columns: 1=single column, 2=two columns (compact), 3-4=multi-column (very compact)" 
            },
            grid_gap: { 
              type: "string", 
              enum: ["gap-2", "gap-4", "gap-6", "gap-8"], 
              description: "Spacing between fields: gap-2=tight, gap-4=normal, gap-6=spacious, gap-8=very spacious" 
            },
            responsive: { 
              type: "boolean", 
              description: "Auto-stack fields on mobile devices for better mobile experience" 
            }
          }
        },
        thank_you_message: { 
          type: "string", 
          description: "Custom message shown after form submission. Can include Recall tokens like {{field_name}} to personalize with submitted values" 
        },
        redirect_url: { 
          type: "string", 
          description: "URL to redirect user to after submission (e.g., pricing page, thank you page, external URL)" 
        },
        enable_partial_save: { 
          type: "boolean", 
          description: "Allow users to save progress and continue later. Useful for longer forms." 
        },
        url_params_config: {
          type: "array",
          description: "URL parameters for tracking (UTM codes, user IDs, campaign codes, etc.)",
          items: {
            type: "object",
            properties: {
              name: { 
                type: "string", 
                description: "Parameter name (e.g., utm_source, utm_campaign, user_id)" 
              },
              label: { 
                type: "string", 
                description: "Human-readable label for the parameter" 
              },
              description: { 
                type: "string", 
                description: "Help text explaining what this parameter tracks" 
              },
              default_value: { 
                type: "string", 
                description: "Default value if parameter not provided in URL" 
              },
              include_in_responses: { 
                type: "boolean", 
                description: "Include parameter value when viewing response data" 
              },
              show_in_export: { 
                type: "boolean", 
                description: "Include parameter in exported CSV/Excel files" 
              }
            },
            required: ["name"]
          }
        },
        fields: {
          type: "array",
          description: "Array of form fields",
          items: {
            type: "object",
            properties: {
              type: { 
                type: "string", 
                enum: ["text", "textarea", "email", "phone", "number", "date", "time", "select", "radio", "checkbox", "multiselect", "rating", "slider", "file", "signature", "matrix", "pagebreak", "section", "calculated", "html", "divider", "address", "url", "hidden", "heading", "paragraph", "qrcode"],
                description: "The type of form field"
              },
              label: { 
                type: "string", 
                description: "The label/question for the field" 
              },
              required: { 
                type: "boolean", 
                description: "Whether the field is required" 
              },
              placeholder: { 
                type: "string", 
                description: "Placeholder text for the field" 
              },
              description: { 
                type: "string", 
                description: "Help text for the field" 
              },
              options: { 
                type: ["array", "object"],
                items: { type: ["string", "object"] },
                description: "For select/radio/checkbox/multiselect: array of string options. For matrix: object with {rows: string[], columns: string[], inputType: 'radio'|'checkbox'|'text'}"
              },
              width: {
                type: "string",
                enum: ["full", "half", "quarter"],
                description: "Field width in grid layout: full=100%, half=50%, quarter=25%"
              },
              ref: {
                type: "string",
                description: "Stable reference key for field (e.g., 'full_name', 'email'). Used for Recall tokens in thank you messages and for conditional logic references between fields."
              },
              validation_rules: {
                type: "array",
                description: "Validation rules for the field",
                items: {
                  type: "object",
                  properties: {
                    type: { 
                      type: "string", 
                      enum: ["required", "minLength", "maxLength", "pattern", "min", "max", "fileSize", "fileTypes"],
                      description: "Validation type"
                    },
                    value: { 
                      type: ["string", "number"],
                      description: "Validation value (min length, max value, regex pattern, file size in MB)"
                    },
                    message: {
                      type: "string",
                      description: "Custom error message when validation fails"
                    }
                  },
                  required: ["type"]
                }
              },
              logic_conditions: {
                type: "object",
                description: "Conditional show/hide logic based on other field values. Use field 'ref' values to reference fields.",
                properties: {
                  action: { 
                    type: "string", 
                    enum: ["show", "hide"],
                    description: "Whether to show or hide this field when conditions are met"
                  },
                  conditions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        fieldRef: { 
                          type: "string", 
                          description: "The 'ref' value of the field to check (not fieldId)"
                        },
                        operator: { 
                          type: "string", 
                          enum: ["equals", "not_equals", "contains", "greater_than", "less_than", "is_empty", "is_not_empty"]
                        },
                        value: { 
                          type: "string",
                          description: "Value to compare against"
                        },
                        logicOperator: {
                          type: "string",
                          enum: ["AND", "OR"],
                          description: "How to combine with next condition"
                        }
                      },
                      required: ["fieldRef", "operator"]
                    }
                  }
                }
              },
              calculations: {
                type: "object",
                description: "Formula for calculated fields. Only use for type='calculated' or type='number' fields.",
                properties: {
                  expression: { 
                    type: "string", 
                    description: "Mathematical expression using {Field Label} references, e.g., '{Quantity} * {Price}'"
                  },
                  format: { 
                    type: "string", 
                    enum: ["number", "currency", "percentage"],
                    description: "How to format the calculated result"
                  },
                  decimalPlaces: { 
                    type: "number",
                    description: "Number of decimal places (0-4)"
                  }
                }
              },
              alignment: {
                type: "string",
                enum: ["left", "center", "right"],
                description: "Horizontal alignment for display-only fields (qrcode, heading, paragraph, rating, calculated)"
              },
              qrcode_options: {
                type: "object",
                description: "Configuration for QR code fields (only when type='qrcode')",
                properties: {
                  dataSource: { 
                    type: "string", 
                    enum: ["static", "urlParam", "fieldRef"],
                    description: "Data source for QR code: static value, URL parameter, or field reference"
                  },
                  staticValue: { 
                    type: "string", 
                    description: "Static value/URL to encode when dataSource is 'static'" 
                  },
                  urlParamName: { 
                    type: "string", 
                    description: "URL parameter name when dataSource is 'urlParam'" 
                  },
                  fieldRef: { 
                    type: "string", 
                    description: "Field ref to pull value from when dataSource is 'fieldRef'" 
                  },
                  size: { 
                    type: "string", 
                    enum: ["small", "medium", "large"],
                    description: "QR code size: small=64px, medium=128px, large=256px"
                  },
                  frameStyle: { 
                    type: "string", 
                    enum: ["none", "simple", "button", "shopping_bag"],
                    description: "Decorative frame around QR code"
                  },
                  frameLabel: { 
                    type: "string", 
                    description: "Label text for frame (e.g., 'SCAN ME')" 
                  },
                  errorLevel: { 
                    type: "string", 
                    enum: ["L", "M", "Q", "H"],
                    description: "Error correction: L=7%, M=15%, Q=25%, H=30% damage recovery"
                  }
                }
              }
            },
            required: ["type", "label"]
          }
        }
      },
      required: ["title", "presentation_mode", "fields"]
    }
  }
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY is not configured');
      throw new Error('AI service is not configured');
    }

    // Get authorization token
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const startTime = performance.now();

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Check for cache-bust header (admin can force refresh)
    const bustCache = req.headers.get('X-Cache-Bust') === 'true';
    if (bustCache) {
      delete cache.featureEnabled;
      delete cache.generationLimits;
      delete cache.aiConfig;
      console.log('[Cache] Cache cleared via X-Cache-Bust header');
    }

    // Verify user (MUST be first - provides user.id)
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Invalid authorization' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authTime = performance.now();
    console.log(`[Perf] Auth: ${(authTime - startTime).toFixed(2)}ms`);
    console.log('User authenticated:', user.id);

    // Rate limiting: 10 requests per hour per user
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
    const { data: rateLimitAllowed, error: rateLimitError } = await supabase.rpc('check_rate_limit', {
      ip_addr: clientIP,
      endpoint_name: `ai-form-assistant:${user.id}`,
      max_requests: 10,
      window_minutes: 60
    });

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError);
    } else if (!rateLimitAllowed) {
      console.warn(`[Rate Limit] User ${user.id} exceeded rate limit for ai-form-assistant`);
      await supabase.rpc('log_security_event', {
        event_type_param: 'rate_limit_exceeded',
        user_id_param: user.id,
        ip_address_param: clientIP,
        endpoint_param: 'ai-form-assistant',
        risk_level_param: 'medium'
      });
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please wait before making more requests.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Execute parallel queries for data fetching
    const currentMonth = new Date().toISOString().slice(0, 7);

    // Check cache first for system configs
    let featureEnabled = getCached<boolean>('featureEnabled');
    let generationLimits = getCached<Record<string, number>>('generationLimits');
    let aiConfig = getCached<any>('aiConfig');

    // Build list of queries needed
    const queries: PromiseLike<any>[] = [];
    const queryKeys: string[] = [];

    // Always fetch user-specific data (not cached)
    queries.push(
      supabase.from('subscribers')
        .select('subscription_tier')
        .eq('user_id', user.id)
        .single()
    );
    queryKeys.push('subscriber');

    queries.push(
      supabase.from('ai_generation_usage')
        .select('generation_count')
        .eq('user_id', user.id)
        .eq('month_year', currentMonth)
        .single()
    );
    queryKeys.push('usage');

    // Only fetch system configs if not cached
    if (featureEnabled === null) {
      queries.push(
        supabase.from('system_config')
          .select('config_value')
          .eq('config_key', 'ai_form_assistant_enabled')
          .single()
      );
      queryKeys.push('enabled');
    }

    if (generationLimits === null) {
      queries.push(
        supabase.from('system_config')
          .select('config_value')
          .eq('config_key', 'ai_generation_limits')
          .single()
      );
      queryKeys.push('limits');
    }

    if (aiConfig === null) {
      queries.push(
        supabase.from('system_config')
          .select('config_value')
          .eq('config_key', 'ai_form_assistant_config')
          .single()
      );
      queryKeys.push('config');
    }

    // Execute all queries in parallel
    const results = await Promise.all(queries);

    // Map results back to variables
    const resultMap: Record<string, any> = {};
    queryKeys.forEach((key, i) => {
      resultMap[key] = results[i];
    });

    const queryTime = performance.now();
    console.log(`[Perf] Parallel queries: ${(queryTime - authTime).toFixed(2)}ms`);
    console.log(`[Cache] Hits: enabled=${featureEnabled !== null}, limits=${generationLimits !== null}, config=${aiConfig !== null}`);

    // Extract user-specific data
    const subscriber = resultMap.subscriber?.data;
    const usageData = resultMap.usage?.data;

    // Extract and cache system configs
    if (resultMap.enabled) {
      const enabledVal = resultMap.enabled.data?.config_value;
      // Default to enabled if config doesn't exist
      if (enabledVal === undefined || enabledVal === null) {
        featureEnabled = true;
      } else {
        featureEnabled = enabledVal === true || enabledVal === 'true' || enabledVal?.enabled === true;
      }
      setCache('featureEnabled', featureEnabled, CACHE_TTL.featureEnabled);
    } else if (featureEnabled === null) {
      // No cache and no query result - default to enabled
      featureEnabled = true;
    }

    if (resultMap.limits) {
      generationLimits = resultMap.limits.data?.config_value || { free: 3, pro: 20, enterprise: -1 };
      setCache('generationLimits', generationLimits, CACHE_TTL.generationLimits);
    }

    if (resultMap.config) {
      aiConfig = resultMap.config.data?.config_value || {};
      setCache('aiConfig', aiConfig, CACHE_TTL.aiConfig);
    }

    // Check if feature is enabled
    if (!featureEnabled) {
      console.log('AI Form Assistant disabled');
      return new Response(
        JSON.stringify({ error: 'AI Form Assistant is currently disabled' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('AI Form Assistant enabled, proceeding...');

    // Get tier and limits
    const tier = subscriber?.subscription_tier || 'free';
    const userLimit = generationLimits![tier] ?? 3;
    const currentUsage = usageData?.generation_count || 0;

    console.log('User tier:', tier, '| Limit:', userLimit, '| Usage:', currentUsage);

    // Parse request body
    const { messages, action, mode } = await req.json();

    // Handle usage check action
    if (action === 'check_usage') {
      return new Response(
        JSON.stringify({
          used: currentUsage,
          limit: userLimit,
          remaining: userLimit === -1 ? -1 : Math.max(0, userLimit - currentUsage),
          canGenerate: userLimit === -1 || currentUsage < userLimit
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check usage limit before generation
    if (userLimit !== -1 && currentUsage >= userLimit) {
      return new Response(
        JSON.stringify({ 
          error: `You've reached your monthly limit of ${userLimit} AI generations. Upgrade your plan for more.`,
          code: 'LIMIT_EXCEEDED'
        }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get AI config values (already cached/fetched)
    const config = aiConfig || {};
    const systemPrompt = config.system_prompt || 'You are a helpful assistant for creating forms and funnels.';
    const knowledgeBase = config.knowledge_base || {};
    const model = config.model || 'google/gemini-2.5-flash';

    // Build mode-specific context
    const modeContext = mode === 'funnel' 
      ? '\n\nIMPORTANT: The user wants to create a MARKETING FUNNEL. Use the generate_funnel tool. A funnel consists of steps like landing pages, forms, and thank you pages.' 
      : '';

    // Build the full system message with RAG context
    const ragContext = `
## FormsEdge Knowledge Base

### Available Field Types:
${JSON.stringify(knowledgeBase.capabilities?.field_types || [], null, 2)}

### Presentation Modes:
${JSON.stringify(knowledgeBase.capabilities?.presentation_modes || {}, null, 2)}

### Design Options:
${JSON.stringify(knowledgeBase.capabilities?.design_options || {}, null, 2)}

### Industry Templates Reference:
${JSON.stringify(knowledgeBase.industry_templates || {}, null, 2)}

### Best Practices:
${(knowledgeBase.best_practices || []).map((p: string) => `- ${p}`).join('\n')}
`;

    const fullSystemPrompt = `${systemPrompt}\n\n${ragContext}${modeContext}`;

    // Determine which tools to use based on mode
    const tools = mode === 'funnel' ? [generateFunnelTool] : [generateFormTool];

    // Build messages array
    const apiMessages: Message[] = [
      { role: 'system', content: fullSystemPrompt },
      ...(messages || [])
    ];

    const preAITime = performance.now();
    console.log(`[Perf] Total pre-AI: ${(preAITime - startTime).toFixed(2)}ms`);
    console.log('Calling Lovable AI with model:', model, 'mode:', mode || 'form');

    // Call Lovable AI Gateway
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: apiMessages,
        tools,
        tool_choice: 'auto',
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'AI service rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI service credits exhausted. Please contact support.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    // Return the streaming response
    return new Response(response.body, {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      },
    });

  } catch (error) {
    console.error('AI Form Assistant error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unexpected error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
