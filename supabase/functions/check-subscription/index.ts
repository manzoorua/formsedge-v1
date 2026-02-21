import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// In-memory cache for subscription data (60 second TTL)
interface CacheEntry {
  data: any;
  expiresAt: number;
}
const subscriptionCache = new Map<string, CacheEntry>();
const CACHE_TTL = 60 * 1000; // 60 seconds

function getCachedSubscription(userId: string): any | null {
  const entry = subscriptionCache.get(userId);
  if (entry && Date.now() < entry.expiresAt) {
    return entry.data;
  }
  subscriptionCache.delete(userId);
  return null;
}

function setCachedSubscription(userId: string, data: any): void {
  subscriptionCache.set(userId, { data, expiresAt: Date.now() + CACHE_TTL });
  // Clean up old entries periodically (keep cache size manageable)
  if (subscriptionCache.size > 1000) {
    const now = Date.now();
    for (const [key, val] of subscriptionCache) {
      if (val.expiresAt < now) subscriptionCache.delete(key);
    }
  }
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Use service role key to bypass RLS for upsert operations
  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    
    // Validate that we have a secret key, not a publishable key
    if (stripeKey.startsWith("pk_")) {
      logStep("ERROR: Publishable key detected instead of secret key");
      throw new Error("Invalid Stripe key: You have configured a publishable key (pk_). Please use a secret key (sk_test_ or sk_live_) instead.");
    }
    
    if (!stripeKey.startsWith("sk_")) {
      logStep("ERROR: Invalid key format detected", { keyPrefix: stripeKey.substring(0, 3) });
      throw new Error("Invalid Stripe key format: Key should start with sk_test_ or sk_live_");
    }
    
    logStep("Stripe secret key verified");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    logStep("Authorization header found");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Check cache first (unless force refresh requested)
    const forceRefresh = req.headers.get('X-Force-Refresh') === 'true';
    if (!forceRefresh) {
      const cached = getCachedSubscription(user.id);
      if (cached) {
        logStep("Returning cached subscription data");
        return new Response(JSON.stringify(cached), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    
    if (customers.data.length === 0) {
      logStep("No customer found, updating unsubscribed state");
      await supabaseClient.from("subscribers").upsert({
        user_id: user.id,
        email: user.email,
        stripe_customer_id: null,
        subscribed: false,
        subscription_tier: "free",
        subscription_status: null,
        subscription_end: null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'email' });
      
      return new Response(JSON.stringify({ 
        subscribed: false, 
        subscription_tier: "free",
        subscription_status: null
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });

    let hasActiveSub = subscriptions.data.length > 0;
    let subscriptionTier = "free";
    let subscriptionEnd = null;
    let subscriptionStatus = null;
    let stripeSubscriptionId = null;
    let currentPeriodStart = null;
    let currentPeriodEnd = null;
    let cancelAtPeriodEnd = false;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      subscriptionStatus = subscription.status;
      subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
      currentPeriodStart = new Date(subscription.current_period_start * 1000).toISOString();
      currentPeriodEnd = new Date(subscription.current_period_end * 1000).toISOString();
      cancelAtPeriodEnd = subscription.cancel_at_period_end;
      stripeSubscriptionId = subscription.id;
      
      logStep("Active subscription found", { subscriptionId: subscription.id, endDate: subscriptionEnd });
      
      // Determine subscription tier from price amount
      const priceId = subscription.items.data[0].price.id;
      const price = await stripe.prices.retrieve(priceId);
      const amount = price.unit_amount || 0;
      
      if (amount <= 0) {
        subscriptionTier = "free";
      } else if (amount <= 2500) {
        subscriptionTier = "pro";
      } else {
        subscriptionTier = "enterprise";
      }
      logStep("Determined subscription tier", { priceId, amount, subscriptionTier });
    } else {
      // Check for non-active subscriptions
      const allSubscriptions = await stripe.subscriptions.list({
        customer: customerId,
        limit: 1,
      });
      
      if (allSubscriptions.data.length > 0) {
        const subscription = allSubscriptions.data[0];
        subscriptionStatus = subscription.status;
        stripeSubscriptionId = subscription.id;
        currentPeriodStart = new Date(subscription.current_period_start * 1000).toISOString();
        currentPeriodEnd = new Date(subscription.current_period_end * 1000).toISOString();
        cancelAtPeriodEnd = subscription.cancel_at_period_end;
        
        if (subscription.status === "past_due" || subscription.status === "unpaid") {
          hasActiveSub = true; // Still considered active for grace period
          subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
        }
      }
      logStep("No active subscription found");
    }

    await supabaseClient.from("subscribers").upsert({
      user_id: user.id,
      email: user.email,
      stripe_customer_id: customerId,
      subscribed: hasActiveSub,
      subscription_tier: subscriptionTier,
      subscription_status: subscriptionStatus,
      subscription_end: subscriptionEnd,
      stripe_subscription_id: stripeSubscriptionId,
      current_period_start: currentPeriodStart,
      current_period_end: currentPeriodEnd,
      cancel_at_period_end: cancelAtPeriodEnd,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'email' });

    logStep("Updated database with subscription info", { subscribed: hasActiveSub, subscriptionTier });
    
    const responseData = {
      subscribed: hasActiveSub,
      subscription_tier: subscriptionTier,
      subscription_status: subscriptionStatus,
      subscription_end: subscriptionEnd,
      cancel_at_period_end: cancelAtPeriodEnd
    };
    
    // Cache the result
    setCachedSubscription(user.id, responseData);
    
    return new Response(JSON.stringify(responseData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in check-subscription", { message: errorMessage });
    return new Response(JSON.stringify({ error: 'An error occurred while checking subscription status' }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});