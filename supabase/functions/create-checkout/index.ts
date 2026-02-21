import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  'Content-Security-Policy': "default-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

// Input validation
function validatePlan(plan: string): boolean {
  const validPlans = ['free', 'pro', 'enterprise'];
  return validPlans.includes(plan.toLowerCase());
}

function validateBillingInterval(interval: string): boolean {
  return ['monthly', 'yearly'].includes(interval);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    // Use anon key for auth, service role for database operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const supabaseServiceRole = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    logStep("Authorization header found");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const body = await req.json();
    const { plan, billing_interval = "monthly" } = body;
    
    if (!plan) throw new Error("Plan is required");
    
    // Validate input
    if (!validatePlan(plan)) {
      throw new Error("Invalid plan specified");
    }
    
    if (!validateBillingInterval(billing_interval)) {
      throw new Error("Invalid billing interval");
    }
    
    logStep("Request body parsed and validated", { plan, billing_interval });

    // Get subscription tier details using the secure view
    const { data: tierData, error: tierError } = await supabaseServiceRole
      .from("public_subscription_tiers")
      .select("*")
      .eq("name", plan)
      .single();
    
    if (tierError || !tierData) {
      throw new Error(`Invalid plan: ${plan}`);
    }
    logStep("Subscription tier found", tierData);

    // Check if user has a pending referral and get discount
    let discountPercentage = 0;
    let referralId: string | null = null;
    
    const { data: referralData } = await supabaseServiceRole
      .from('referrals')
      .select('id, referral_code, status')
      .eq('referred_id', user.id)
      .eq('status', 'pending')
      .maybeSingle();

    if (referralData) {
      logStep("Found pending referral for user", { referralId: referralData.id });
      
      // Get friend discount percentage from settings
      const { data: discountSettings } = await supabaseServiceRole
        .from('referral_settings')
        .select('setting_value')
        .eq('setting_key', 'friend_discount_percentage')
        .eq('is_active', true)
        .single();
      
      if (discountSettings?.setting_value) {
        discountPercentage = parseFloat(discountSettings.setting_value);
        referralId = referralData.id;
        logStep("Applying referral discount", { discountPercentage, referralId });
      }
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    
    // Check if customer exists
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Existing customer found", { customerId });
    } else {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id }
      });
      customerId = customer.id;
      logStep("New customer created", { customerId });
    }

    // Create checkout session
    const basePrice = billing_interval === "yearly" ? tierData.price_yearly : tierData.price_monthly;
    
    // Apply discount if referral exists
    let finalPrice = basePrice;
    if (discountPercentage > 0 && basePrice) {
      const discountAmount = Math.round(basePrice * (discountPercentage / 100));
      finalPrice = basePrice - discountAmount;
      logStep("Price after discount", { basePrice, discountAmount, finalPrice });
    }
    
    // Use price data dynamically for security (avoid exposing price IDs)
    const lineItems = [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `${tierData.display_name || plan.charAt(0).toUpperCase() + plan.slice(1)} Plan`,
            description: discountPercentage > 0 
              ? `Includes ${discountPercentage}% referral discount!`
              : `${billing_interval === 'yearly' ? 'Annual' : 'Monthly'} subscription`,
          },
          unit_amount: finalPrice,
          recurring: { interval: billing_interval === 'yearly' ? 'year' : 'month' },
        },
        quantity: 1,
      },
    ];

    const origin = req.headers.get("origin") || Deno.env.get("APP_URL") || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      line_items: lineItems,
      mode: "subscription",
      success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/billing/cancel`,
      metadata: {
        user_id: user.id,
        plan: plan,
        billing_interval: billing_interval,
        referral_id: referralId || '',
        discount_applied: discountPercentage.toString(),
      }
    });

    logStep("Checkout session created", { 
      sessionId: session.id, 
      url: session.url,
      referralId,
      discountApplied: discountPercentage
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in create-checkout", { message: errorMessage });
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});