-- Phase 1: Database Schema Fixes for Referral System

-- 1.1 Add is_active column to referral_codes
ALTER TABLE referral_codes 
ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;

-- 1.2 Add missing columns to referrals table
ALTER TABLE referrals 
ADD COLUMN IF NOT EXISTS referral_code_id uuid REFERENCES referral_codes(id),
ADD COLUMN IF NOT EXISTS completed_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS reward_amount numeric DEFAULT 0;

-- 1.3 Add missing columns to referral_rewards table
ALTER TABLE referral_rewards 
ADD COLUMN IF NOT EXISTS user_id uuid,
ADD COLUMN IF NOT EXISTS amount numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS paid_at timestamp with time zone;

-- 1.4 Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id ON referrals(referred_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referral_code ON referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_referral_rewards_user_id ON referral_rewards(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_rewards_status ON referral_rewards(status);

-- 1.5 Seed default referral settings (only if not exists)
INSERT INTO referral_settings (setting_key, setting_value, description, is_active, category)
VALUES 
  ('referral_bonus_amount', '25', 'Cash bonus (USD) for referrer when referred user subscribes', true, 'rewards'),
  ('friend_discount_percentage', '20', 'Discount percentage for referred users on first payment', true, 'rewards'),
  ('maximum_earning_per_referral', '100', 'Maximum amount (USD) a referrer can earn per referral', true, 'limits'),
  ('payment_schedule_days', 'monthly', 'How often referral rewards are paid out', true, 'payout'),
  ('payment_processing_frequency', '15', 'Day of month when payout processing occurs', true, 'payout'),
  ('referral_program_enabled', 'true', 'Master switch for the referral program', true, 'general')
ON CONFLICT (setting_key) DO NOTHING;

-- 1.6 Add RLS policy for service role to manage referral_rewards
DROP POLICY IF EXISTS "Service role can insert rewards" ON referral_rewards;
CREATE POLICY "Service role can insert rewards" ON referral_rewards
FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can update rewards" ON referral_rewards;
CREATE POLICY "Service role can update rewards" ON referral_rewards
FOR UPDATE USING (true);

-- 1.7 Add RLS policy for referrals table to allow service role inserts
DROP POLICY IF EXISTS "Service role can insert referrals" ON referrals;
CREATE POLICY "Service role can insert referrals" ON referrals
FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can update referrals" ON referrals;
CREATE POLICY "Service role can update referrals" ON referrals
FOR UPDATE USING (true);