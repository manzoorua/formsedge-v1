import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.55.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // This endpoint can be called without auth for public forms
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // Use service role to access form owner info
    );

    const { form_id } = await req.json();

    if (!form_id) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameter: form_id' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Rate limiting: 200 checks per hour per form
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
    const { data: rateLimitAllowed, error: rateLimitError } = await supabase.rpc('check_rate_limit', {
      ip_addr: clientIP,
      endpoint_name: `validate-response-limit:${form_id}`,
      max_requests: 200,
      window_minutes: 60
    });

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError);
    } else if (!rateLimitAllowed) {
      console.warn(`[Rate Limit] Form ${form_id} exceeded validation check rate limit`);
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[validate-response-limit] Checking response limit for form: ${form_id}`);

    // Call the database function to check response limit
    const { data, error } = await supabase.rpc('check_response_limit', {
      form_id_param: form_id
    });

    if (error) {
      console.error('[validate-response-limit] RPC error:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to check response limit' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[validate-response-limit] Result:`, data);

    return new Response(
      JSON.stringify(data),
      { 
        status: 200, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'Cache-Control': 'private, max-age=5' // Very short cache for response limits
        } 
      }
    );

  } catch (error) {
    console.error('[validate-response-limit] Unhandled error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
