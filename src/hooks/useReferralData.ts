import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ReferralData {
  code: string | null;
  url: string | null;
  totalEarnings: number;
  pendingAmount: number;
  pendingCount: number;
  completedCount: number;
  hasReferrals: boolean;
  bonusPerReferral: number;
}

export function useReferralData() {
  const { user } = useAuth();
  const [data, setData] = useState<ReferralData>({
    code: null,
    url: null,
    totalEarnings: 0,
    pendingAmount: 0,
    pendingCount: 0,
    completedCount: 0,
    hasReferrals: false,
    bonusPerReferral: 25,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Fetch referral code
      const { data: codeData } = await supabase
        .from('referral_codes')
        .select('code, is_active')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle();

      // Fetch referrals
      const { data: referralsData } = await supabase
        .from('referrals')
        .select('status, reward_amount, reward_earned')
        .eq('referrer_id', user.id);

      // Fetch bonus amount from settings
      const { data: settingsData } = await supabase
        .from('referral_settings')
        .select('setting_value')
        .eq('setting_key', 'referral_bonus_amount')
        .eq('is_active', true)
        .maybeSingle();

      const bonusAmount = settingsData?.setting_value 
        ? parseFloat(settingsData.setting_value) 
        : 25;

      const referrals = referralsData || [];
      const pendingReferrals = referrals.filter(r => r.status === 'pending');
      const completedReferrals = referrals.filter(r => r.status === 'completed');

      const totalEarnings = completedReferrals.reduce(
        (sum, r) => sum + (r.reward_amount || bonusAmount), 
        0
      );
      const pendingAmount = pendingReferrals.length * bonusAmount;

      const code = codeData?.code || null;
      const url = code ? `${window.location.origin}/auth?ref=${code}` : null;

      setData({
        code,
        url,
        totalEarnings,
        pendingAmount,
        pendingCount: pendingReferrals.length,
        completedCount: completedReferrals.length,
        hasReferrals: referrals.length > 0,
        bonusPerReferral: bonusAmount,
      });
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  return { data, loading, error, refetch: fetchData };
}
