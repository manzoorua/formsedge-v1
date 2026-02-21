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

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[TRACK-REFERRAL] ${step}${detailsStr}`);
};

// Input validation
function validateReferralCode(code: string): boolean {
  // Referral codes should be 8 alphanumeric characters
  const codeRegex = /^[A-Za-z0-9]{8}$/;
  return codeRegex.test(code);
}

function validateUserId(userId: string): boolean {
  // UUID format validation
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(userId);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body = await req.json();
    const { referralCode, newUserId } = body;
    logStep("Request body parsed", { referralCode, newUserId });

    if (!referralCode || !newUserId) {
      logStep("Missing required fields");
      return new Response(
        JSON.stringify({ error: 'Referral code and new user ID are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validate referral code format
    if (!validateReferralCode(referralCode)) {
      logStep("Invalid referral code format", { referralCode });
      return new Response(
        JSON.stringify({ error: 'Invalid referral code format' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validate user ID format
    if (!validateUserId(newUserId)) {
      logStep("Invalid user ID format", { newUserId });
      return new Response(
        JSON.stringify({ error: 'Invalid user ID format' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Find the referral code (check is_active if column exists)
    const { data: referralCodeData, error: codeError } = await supabaseClient
      .from('referral_codes')
      .select('*')
      .eq('code', referralCode)
      .eq('is_active', true)
      .single();

    if (codeError || !referralCodeData) {
      logStep("Referral code not found or inactive", { referralCode, error: codeError });
      return new Response(
        JSON.stringify({ error: 'Invalid or inactive referral code' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
    logStep("Referral code found", { codeId: referralCodeData.id, userId: referralCodeData.user_id });

    // Check if the new user is the same as the referrer
    if (referralCodeData.user_id === newUserId) {
      logStep("Self-referral attempt blocked");
      return new Response(
        JSON.stringify({ error: 'Users cannot refer themselves' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Check if user has already been referred
    const { data: existingReferral } = await supabaseClient
      .from('referrals')
      .select('id')
      .eq('referred_id', newUserId)
      .maybeSingle();

    if (existingReferral) {
      logStep("User already referred", { existingReferralId: existingReferral.id });
      return new Response(
        JSON.stringify({ error: 'User has already been referred' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get current referral bonus amount from settings
    const { data: bonusSettings } = await supabaseClient
      .from('referral_settings')
      .select('setting_value')
      .eq('setting_key', 'referral_bonus_amount')
      .eq('is_active', true)
      .single();

    // Parse bonus amount - setting_value is stored as text
    const bonusAmount = bonusSettings?.setting_value ? parseFloat(bonusSettings.setting_value) : 25.00;
    logStep("Bonus amount determined", { bonusAmount });

    // Create referral record with correct column names
    const { data: referral, error: referralError } = await supabaseClient
      .from('referrals')
      .insert({
        referrer_id: referralCodeData.user_id,
        referred_id: newUserId,
        referral_code: referralCode,
        referral_code_id: referralCodeData.id,
        status: 'pending', // Status pending until they pay
        reward_earned: false, // Will be set to true when payment completes
        reward_amount: bonusAmount,
      })
      .select()
      .single();

    if (referralError) {
      logStep("Error creating referral record", { error: referralError });
      throw referralError;
    }
    logStep("Referral record created", { referralId: referral.id });

    // Update referral code usage count (correct column name: uses_count)
    const currentUses = referralCodeData.uses_count || 0;
    await supabaseClient
      .from('referral_codes')
      .update({ 
        uses_count: currentUses + 1 
      })
      .eq('id', referralCodeData.id);
    logStep("Usage count updated", { newCount: currentUses + 1 });

    logStep("Referral tracking completed successfully");
    return new Response(
      JSON.stringify({ 
        success: true, 
        referralId: referral.id,
        message: 'Referral tracked successfully. Reward will be credited after subscription.' 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error tracking referral:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return new Response(
      JSON.stringify({ error: 'Failed to track referral', details: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});