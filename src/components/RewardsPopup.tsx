import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Trophy, DollarSign, Clock, CheckCircle, ArrowLeft, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { useReferralSettings } from '@/hooks/useReferralSettings';
import type { ReferralRow, ReferralRewardRow } from '@/integrations/supabase/types-extension';

interface Referral extends ReferralRow {
  referral_rewards: Array<{
    reward_type: string;
    reward_value: string | null;
    claimed_at: string | null;
    created_at: string;
  }>;
}

interface RewardsPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBack: () => void;
}

export function RewardsPopup({ open, onOpenChange, onBack }: RewardsPopupProps) {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);
  const { settings } = useReferralSettings();

  useEffect(() => {
    if (open) {
      fetchRewards();
    }
  }, [open]);

  const fetchRewards = async () => {
    setLoading(true);
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return;

      const { data: referralsData, error } = await (supabase.from as any)('referrals')
        .select(`
          id,
          created_at,
          reward_earned,
          status,
          referral_rewards (
            reward_type,
            reward_value,
            claimed_at,
            created_at
          )
        `)
        .eq('referrer_id', user.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setReferrals(referralsData || []);
      
      // Calculate totals - reward_earned is boolean, so count completed referrals
      const completedCount = referralsData?.filter((ref: any) => ref.reward_earned).length || 0;
      const bonusPerReferral = settings?.referral_bonus_amount?.value || 10;
      const total = completedCount * bonusPerReferral;
      
      const pending = referralsData?.reduce((sum: number, ref: any) => {
        const pendingRewards = ref.referral_rewards?.filter((r: any) => !r.claimed_at) || [];
        return sum + pendingRewards.reduce((s: number, r: any) => s + (parseFloat(r.reward_value) || 0), 0);
      }, 0) || 0;
      
      setTotalEarnings(total);
      setPendingAmount(pending);
    } catch (error) {
      console.error('Error fetching rewards:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'completed':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="p-0 h-6 w-6"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Trophy className="h-5 w-5 text-primary" />
            Your Rewards
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">${totalEarnings.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">Total Earnings</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Clock className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                <div className="text-2xl font-bold">${pendingAmount.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">Pending Rewards</div>
              </CardContent>
            </Card>
          </div>

          {/* Rewards List */}
          <div className="space-y-3">
            <h3 className="font-semibold">Reward History</h3>
            
            {referrals.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <Trophy className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold mb-2">No rewards yet</h3>
                  <p className="text-sm text-muted-foreground">
                    Start referring friends to earn rewards!
                  </p>
                </CardContent>
              </Card>
            ) : (
              referrals.map((referral) => (
                <Card key={referral.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">
                          {format(new Date(referral.created_at), 'MMM dd, yyyy')}
                        </span>
                      </div>
                      {getStatusBadge(referral.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      {referral.referral_rewards.map((reward, index) => (
                        <div key={index} className="flex items-center justify-between py-2 border-t">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{reward.reward_type}</span>
                          </div>
                          <div className="text-sm font-medium">
                            {reward.reward_value || 'N/A'}
                          </div>
                        </div>
                      ))}
                      {referral.referral_rewards.length === 0 && (
                        <div className="text-sm text-muted-foreground py-2">
                          {referral.reward_earned ? 'Reward earned' : 'Pending completion'}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Payout Info */}
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <DollarSign className="h-5 w-5 text-primary mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm">Payment Information</h4>
                  <p className="text-xs text-muted-foreground">
                    Rewards are processed {settings?.payment_processing_frequency?.value?.toLowerCase() || 'monthly'}. Pending rewards will be paid out 
                    to your registered payment method within {settings?.payment_schedule_days?.value || '5-7 business days'}.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}