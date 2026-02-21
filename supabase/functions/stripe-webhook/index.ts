import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const body = await req.text();
  
  try {
    logStep("Webhook received", { signature: signature ? "present" : "missing" });

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
    if (!signature) throw new Error("No stripe-signature header");

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    
    // Verify webhook signature
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    logStep("Webhook verified", { type: event.type, id: event.id });

    // Use service role for database operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        logStep("Checkout session completed", { 
          sessionId: session.id, 
          customerId: session.customer,
          metadata: session.metadata 
        });
        
        // Process referral reward if this was a referred user
        const referralId = session.metadata?.referral_id;
        const discountApplied = session.metadata?.discount_applied;
        
        if (referralId) {
          await processReferralReward(supabaseClient, referralId, session);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Processing subscription event", { subscriptionId: subscription.id, status: subscription.status });
        
        const customer = await stripe.customers.retrieve(subscription.customer as string);
        if (customer.deleted) {
          logStep("Customer was deleted, skipping");
          break;
        }
        
        const email = customer.email;
        if (!email) {
          logStep("No email found for customer, skipping");
          break;
        }

        // Get user by email to get user_id
        const { data: profileData } = await supabaseClient
          .from('profiles')
          .select('user_id')
          .eq('email', email)
          .single();

        const userId = profileData?.user_id;

        // Determine subscription tier from price
        let subscriptionTier = "free";
        if (subscription.items.data.length > 0) {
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
        }

        const isActive = ["active", "trialing", "past_due"].includes(subscription.status);
        const subscriptionEnd = subscription.current_period_end 
          ? new Date(subscription.current_period_end * 1000).toISOString() 
          : null;

        // Upsert to subscribers table using user_id
        if (userId) {
          await supabaseClient.from("subscribers").upsert({
            user_id: userId,
            stripe_customer_id: subscription.customer as string,
            subscription_tier: isActive ? subscriptionTier : "free",
            subscription_status: subscription.status,
            subscription_end: subscriptionEnd,
            stripe_subscription_id: subscription.id,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id' });

          logStep("Updated subscriber record", { userId, subscribed: isActive, tier: subscriptionTier });
        }
        break;
      }
      
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Payment succeeded", { invoiceId: invoice.id, customerId: invoice.customer });
        
        // Check if this is the first payment for a referred user
        if (invoice.billing_reason === 'subscription_create') {
          await processFirstPaymentReferral(supabaseClient, invoice);
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Payment failed", { invoiceId: invoice.id, customerId: invoice.customer });
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in stripe-webhook", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
});

// Process referral reward when checkout completes
async function processReferralReward(
  supabase: any, 
  referralId: string, 
  session: Stripe.Checkout.Session
) {
  const logStep = (step: string, details?: any) => {
    const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
    console.log(`[STRIPE-WEBHOOK:REFERRAL] ${step}${detailsStr}`);
  };

  try {
    logStep("Processing referral reward", { referralId });

    // Get the referral record
    const { data: referral, error: referralError } = await supabase
      .from('referrals')
      .select('*, referrer_id, reward_amount')
      .eq('id', referralId)
      .single();

    if (referralError || !referral) {
      logStep("Referral not found", { referralId, error: referralError });
      return;
    }

    // Get referral bonus amount from settings (in case it wasn't set on referral creation)
    let bonusAmount = referral.reward_amount || 0;
    if (!bonusAmount) {
      const { data: bonusSettings } = await supabase
        .from('referral_settings')
        .select('setting_value')
        .eq('setting_key', 'referral_bonus_amount')
        .eq('is_active', true)
        .single();
      
      bonusAmount = bonusSettings?.setting_value ? parseFloat(bonusSettings.setting_value) : 25.00;
    }

    // Update referral status to completed
    await supabase
      .from('referrals')
      .update({
        status: 'completed',
        reward_earned: true,
        completed_at: new Date().toISOString(),
        reward_amount: bonusAmount,
      })
      .eq('id', referralId);

    logStep("Referral status updated to completed", { referralId, bonusAmount });

    // Create reward record for the referrer
    const { error: rewardError } = await supabase
      .from('referral_rewards')
      .insert({
        referral_id: referralId,
        user_id: referral.referrer_id,
        reward_type: 'cash_bonus',
        reward_value: bonusAmount.toString(),
        amount: bonusAmount,
        status: 'pending',
      });

    if (rewardError) {
      logStep("Error creating reward record", { error: rewardError });
    } else {
      logStep("Reward record created for referrer", { 
        referrerId: referral.referrer_id, 
        amount: bonusAmount 
      });
    }

  } catch (error) {
    logStep("Error processing referral reward", { error });
  }
}

// Process first payment for referred users (backup for checkout.session.completed)
async function processFirstPaymentReferral(supabase: any, invoice: Stripe.Invoice) {
  const logStep = (step: string, details?: any) => {
    const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
    console.log(`[STRIPE-WEBHOOK:FIRST-PAYMENT] ${step}${detailsStr}`);
  };

  try {
    const customerEmail = invoice.customer_email;
    if (!customerEmail) {
      logStep("No customer email on invoice");
      return;
    }

    // Find user by email
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('email', customerEmail)
      .single();

    if (!profile?.user_id) {
      logStep("User not found for email", { email: customerEmail });
      return;
    }

    // Check if this user has a pending referral
    const { data: referral } = await supabase
      .from('referrals')
      .select('id, referrer_id, reward_amount, status')
      .eq('referred_id', profile.user_id)
      .eq('status', 'pending')
      .maybeSingle();

    if (!referral) {
      logStep("No pending referral for user", { userId: profile.user_id });
      return;
    }

    logStep("Found pending referral, processing reward", { referralId: referral.id });

    // Process the referral reward
    await processReferralReward(supabase, referral.id, {} as any);

  } catch (error) {
    logStep("Error in processFirstPaymentReferral", { error });
  }
}