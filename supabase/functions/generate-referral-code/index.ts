import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Security-Policy': "default-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
};

function generateReferralCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}


serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting referral code generation...');
    
    // Create authenticated Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Use service role client for database operations
    const serviceClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get authenticated user using Supabase's built-in method
    console.log('Getting authenticated user...');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    
    if (authError || !user) {
      console.error('Authentication failed:', authError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed', code: 'AUTH_FAILED' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401 
        }
      );
    }

    const userId = user.id;
    console.log('User authenticated successfully:', userId);

    // Check if user already has an active referral code
    console.log('Checking for existing referral codes...');
    const { data: existingCode, error: fetchError } = await serviceClient
      .from('referral_codes')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle();

    if (fetchError) {
      console.error('Error fetching existing code:', fetchError);
      return new Response(
        JSON.stringify({ error: 'An error occurred while checking referral codes', code: 'DB_FETCH_ERROR' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500 
        }
      );
    }

    if (existingCode) {
      console.log('Found existing referral code:', existingCode.code);
      return new Response(
        JSON.stringify({ code: existingCode.code, url: `${req.headers.get('origin')}/auth?ref=${existingCode.code}` }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate new referral code
    console.log('Generating new referral code...');
    let code = generateReferralCode();
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const { data: existingCodeCheck } = await serviceClient
        .from('referral_codes')
        .select('id')
        .eq('code', code)
        .single();

      if (!existingCodeCheck) break;
      
      code = generateReferralCode();
      attempts++;
    }

    if (attempts >= maxAttempts) {
      console.error('Unable to generate unique referral code after', maxAttempts, 'attempts');
      throw new Error('Unable to generate unique referral code');
    }

    // Create new referral code
    console.log('Creating new referral code with user_id:', userId);
    const { data: newCode, error: insertError } = await serviceClient
      .from('referral_codes')
      .insert({
        user_id: userId,
        code: code,
        is_active: true
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error inserting new referral code:', insertError);
      return new Response(
        JSON.stringify({ error: 'An error occurred while creating referral code', code: 'DB_INSERT_ERROR' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500 
        }
      );
    }

    console.log('Successfully created referral code:', newCode.code);

    return new Response(
      JSON.stringify({ 
        code: newCode.code, 
        url: `${req.headers.get('origin')}/auth?ref=${newCode.code}` 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Unexpected error generating referral code:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error details:', errorMessage);
    
    return new Response(
      JSON.stringify({ 
        error: 'An error occurred. Please try again.', 
        code: 'INTERNAL_ERROR'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});