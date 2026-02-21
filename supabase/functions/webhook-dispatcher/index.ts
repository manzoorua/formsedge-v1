import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.55.0';
import { buildResponsePayload } from '../_shared/buildResponsePayload.ts';
import { generateHmacSignature } from '../_shared/hmac.ts';
import { FormsEdgeWebhookEvent } from '../_shared/types.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface DispatchRequest {
  formId: string;
  responseId: string;
}

interface UrlValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Server-side webhook URL validation to prevent SSRF attacks
 * Blocks private IP ranges, localhost, and metadata endpoints
 */
function validateWebhookUrl(url: string): UrlValidationResult {
  try {
    const parsed = new URL(url);
    
    // Only allow HTTPS protocol
    if (parsed.protocol !== 'https:') {
      return { isValid: false, error: 'Only HTTPS URLs are allowed' };
    }
    
    const hostname = parsed.hostname.toLowerCase();
    
    // Block localhost and loopback
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
      return { isValid: false, error: 'Localhost URLs are not allowed' };
    }
    
    // Block AWS/cloud metadata endpoint
    if (hostname === '169.254.169.254' || hostname.includes('metadata')) {
      return { isValid: false, error: 'Metadata endpoints are not allowed' };
    }
    
    // Block private IP ranges (10.x.x.x, 172.16-31.x.x, 192.168.x.x)
    const privateIpPattern = /^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/;
    if (privateIpPattern.test(hostname)) {
      return { isValid: false, error: 'Private IP addresses are not allowed' };
    }
    
    // Block link-local addresses
    if (hostname.startsWith('169.254.')) {
      return { isValid: false, error: 'Link-local addresses are not allowed' };
    }
    
    // Block IPv6 loopback and link-local
    if (hostname === '[::1]' || hostname.startsWith('fe80:') || hostname.startsWith('[fe80:')) {
      return { isValid: false, error: 'IPv6 local addresses are not allowed' };
    }
    
    // Block common internal hostnames
    const blockedHostnames = ['internal', 'intranet', 'corp', 'private', 'local'];
    if (blockedHostnames.some(blocked => hostname.includes(blocked))) {
      return { isValid: false, error: 'Internal hostnames are not allowed' };
    }
    
    return { isValid: true };
  } catch {
    return { isValid: false, error: 'Invalid URL format' };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify user authentication and form ownership
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('[webhook-dispatcher] Missing authorization header');
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      console.error('[webhook-dispatcher] Auth error:', authError?.message);
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { formId, responseId }: DispatchRequest = await req.json();

    console.log(`[webhook-dispatcher] Processing form ${formId}, response ${responseId} for user ${user.id}`);

    // Verify form ownership before allowing webhook dispatch
    const { data: form, error: formError } = await supabase
      .from('forms')
      .select('owner_id')
      .eq('id', formId)
      .single();

    if (formError || !form) {
      console.error('[webhook-dispatcher] Form not found:', formId);
      return new Response(
        JSON.stringify({ success: false, error: 'Form not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (form.owner_id !== user.id) {
      console.warn(`[webhook-dispatcher] User ${user.id} attempted to dispatch webhooks for form ${formId} owned by ${form.owner_id}`);
      return new Response(
        JSON.stringify({ success: false, error: 'Forbidden - you do not own this form' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Rate limiting: 100 webhooks per hour per form
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
    const { data: rateLimitAllowed, error: rateLimitError } = await supabase.rpc('check_rate_limit', {
      ip_addr: clientIP,
      endpoint_name: `webhook-dispatcher:${formId}`,
      max_requests: 100,
      window_minutes: 60
    });

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError);
    } else if (!rateLimitAllowed) {
      console.warn(`[Rate Limit] Form ${formId} exceeded webhook rate limit`);
      return new Response(
        JSON.stringify({ success: false, error: 'Webhook rate limit exceeded for this form' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: integrations, error: integrationsError } = await supabase
      .from('form_integrations')
      .select('*')
      .eq('form_id', formId)
      .in('integration_type', ['webhook', 'n8n', 'zapier'])
      .eq('is_active', true);

    if (integrationsError) {
      console.error('Error fetching integrations:', integrationsError);
      throw integrationsError;
    }

    if (!integrations || integrations.length === 0) {
      console.log('[webhook-dispatcher] No active webhook integrations found');
      return new Response(
        JSON.stringify({ success: true, message: 'No webhooks to dispatch' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const responsePayload = await buildResponsePayload(supabase, responseId);
    
    if (!responsePayload) {
      console.error('[webhook-dispatcher] Failed to build response payload');
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to build payload' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results = await Promise.allSettled(
      integrations.map(async (integration) => {
        const webhookUrl = integration.configuration?.webhook_url || integration.configuration?.url;
        const webhookSecret = integration.configuration?.secret;

        // Server-side URL validation to prevent SSRF
        const urlValidation = validateWebhookUrl(webhookUrl);
        if (!urlValidation.isValid) {
          console.error(`[webhook-dispatcher] Invalid webhook URL for integration ${integration.id}: ${urlValidation.error}`);
          
          await supabase
            .from('form_integrations')
            .update({
              status: 'error',
              last_error: `Invalid webhook URL: ${urlValidation.error}`
            })
            .eq('id', integration.id);
          
          throw new Error(`Invalid webhook URL: ${urlValidation.error}`);
        }

        const eventId = crypto.randomUUID();
        const event: FormsEdgeWebhookEvent = {
          event_id: eventId,
          event_type: 'form_response',
          created_at: new Date().toISOString(),
          form_response: responsePayload
        };

        const body = JSON.stringify(event);

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'User-Agent': 'FormsEdge-Webhook/1.0'
        };

        if (webhookSecret) {
          const signature = await generateHmacSignature(webhookSecret, body);
          headers['X-FormsEdge-Signature'] = signature;
        }

        const { data: logEntry } = await supabase
          .from('webhook_delivery_logs')
          .insert({
            form_id: formId,
            integration_id: integration.id,
            response_id: responseId,
            event_id: eventId,
            event_type: 'form_response',
            status: 'pending',
            attempt: 1,
            url: webhookUrl,
            request_body: event
          })
          .select()
          .single();

        try {
          console.log(`[webhook-dispatcher] Sending webhook to ${webhookUrl}`);

          const response = await fetch(webhookUrl, {
            method: 'POST',
            headers,
            body,
            signal: AbortSignal.timeout(30000)
          });

          const responseText = await response.text().catch(() => '');

          await supabase
            .from('webhook_delivery_logs')
            .update({
              status: response.ok ? 'success' : 'failed',
              http_status: response.status,
              error_message: response.ok ? null : `HTTP ${response.status}`,
              response_body: responseText.substring(0, 5000),
              updated_at: new Date().toISOString()
            })
            .eq('id', logEntry.id);

          await supabase
            .from('form_integrations')
            .update({
              last_triggered_at: new Date().toISOString(),
              status: response.ok ? 'connected' : 'error',
              last_error: response.ok ? null : `HTTP ${response.status}`
            })
            .eq('id', integration.id);

          if (!response.ok) {
            console.error(`[webhook-dispatcher] Webhook failed: HTTP ${response.status}`);
            throw new Error(`Webhook returned HTTP ${response.status}`);
          }

          console.log(`[webhook-dispatcher] Webhook delivered successfully`);

        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          console.error(`[webhook-dispatcher] Error sending webhook:`, errorMessage);

          await supabase
            .from('webhook_delivery_logs')
            .update({
              status: 'failed',
              error_message: errorMessage,
              updated_at: new Date().toISOString()
            })
            .eq('id', logEntry.id);

          await supabase
            .from('form_integrations')
            .update({
              status: 'error',
              last_error: errorMessage
            })
            .eq('id', integration.id);

          throw error;
        }
      })
    );

    const successCount = results.filter(r => r.status === 'fulfilled').length;
    const failureCount = results.filter(r => r.status === 'rejected').length;

    console.log(`[webhook-dispatcher] Completed: ${successCount} success, ${failureCount} failed`);

    return new Response(
      JSON.stringify({
        success: true,
        dispatched: integrations.length,
        succeeded: successCount,
        failed: failureCount
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[webhook-dispatcher] Unhandled error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
