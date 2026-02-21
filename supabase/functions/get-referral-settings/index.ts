import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Cache for settings (5 minutes TTL)
let settingsCache: { data: any; timestamp: number } | null = null;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[GET-REFERRAL-SETTINGS] ${step}${detailsStr}`);
};

// Parse setting value - handles both JSON objects and plain text values
function parseSettingValue(key: string, value: string | null): any {
  if (!value) return null;
  
  // Try to parse as JSON first
  try {
    return JSON.parse(value);
  } catch {
    // Not JSON, parse based on setting type
    switch (key) {
      case 'referral_bonus_amount':
        return { value: parseFloat(value) || 25, currency: 'USD' };
      case 'friend_discount_percentage':
        return { value: parseFloat(value) || 20, max_discount: 50 };
      case 'maximum_earning_per_referral':
        return { value: parseFloat(value) || 100, currency: 'USD' };
      case 'payment_schedule_days':
        return { value: value || 'monthly' };
      case 'payment_processing_frequency':
        return { value: 'monthly', day_of_month: parseInt(value) || 15 };
      case 'referral_program_enabled':
        return { enabled: value === 'true' };
      default:
        return { value };
    }
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Check cache first
    const now = Date.now();
    if (settingsCache && (now - settingsCache.timestamp) < CACHE_TTL) {
      logStep("Returning cached settings");
      return new Response(
        JSON.stringify({ settings: settingsCache.data }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch all active settings
    const { data: settings, error } = await supabaseClient
      .from('referral_settings')
      .select('setting_key, setting_value')
      .eq('is_active', true);

    if (error) {
      logStep("Error fetching settings", { error });
      throw error;
    }

    logStep("Settings fetched", { count: settings?.length || 0 });

    // Transform to key-value object with proper parsing
    const settingsObj = (settings || []).reduce((acc, setting) => {
      acc[setting.setting_key] = parseSettingValue(setting.setting_key, setting.setting_value);
      return acc;
    }, {} as Record<string, any>);

    // Update cache
    settingsCache = {
      data: settingsObj,
      timestamp: now
    };

    logStep("Returning settings", { settings: settingsObj });

    return new Response(
      JSON.stringify({ settings: settingsObj }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error fetching referral settings:', error);
    return new Response(
      JSON.stringify({ error: 'An error occurred while fetching referral settings' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});