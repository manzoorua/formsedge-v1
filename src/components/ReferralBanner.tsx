import { useState } from 'react';
import { Gift, Copy, Check, Share2, Trophy, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReferralData } from '@/hooks/useReferralData';
import { useToast } from '@/hooks/use-toast';

interface ReferralBannerProps {
  onOpenReferralPopup: () => void;
  onOpenRewardsPopup: () => void;
}

export function ReferralBanner({ onOpenReferralPopup, onOpenRewardsPopup }: ReferralBannerProps) {
  const { data, loading } = useReferralData();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <div className="mb-8 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 p-6 animate-pulse">
        <div className="h-16 bg-muted/50 rounded-lg" />
      </div>
    );
  }

  const handleCopyLink = async () => {
    if (!data.url) {
      onOpenReferralPopup();
      return;
    }
    
    try {
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      toast({
        title: "Link copied!",
        description: "Share it with friends to earn rewards",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const hasEarnings = data.totalEarnings > 0 || data.pendingAmount > 0;

  return (
    <div className="mb-8 rounded-xl bg-gradient-to-r from-primary/15 via-primary/10 to-violet-500/10 border border-primary/20 p-4 md:p-6 shadow-sm">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Left: Icon and text */}
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 p-3 rounded-full bg-gradient-to-br from-primary to-violet-600 shadow-lg">
            {hasEarnings ? (
              <Trophy className="h-6 w-6 text-white" />
            ) : (
              <Gift className="h-6 w-6 text-white" />
            )}
          </div>
          <div>
            <h3 className="font-bold text-foreground text-lg">
              {hasEarnings ? 'You\'re earning!' : 'Refer & Earn!'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {hasEarnings ? (
                <span className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-success">${data.totalEarnings.toFixed(0)} earned</span>
                  {data.pendingAmount > 0 && (
                    <>
                      <span>•</span>
                      <span className="font-medium text-warning">${data.pendingAmount.toFixed(0)} pending</span>
                    </>
                  )}
                </span>
              ) : (
                `Earn $${data.bonusPerReferral} for every friend who subscribes!`
              )}
            </p>
          </div>
        </div>

        {/* Center: Referral link (desktop only) */}
        {data.url && (
          <div className="hidden lg:flex items-center gap-2 flex-1 max-w-md mx-4">
            <div className="flex-1 px-3 py-2 rounded-lg bg-background/80 border border-border text-sm text-muted-foreground truncate font-mono">
              {data.url}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopyLink}
              className="flex-shrink-0"
            >
              {copied ? (
                <Check className="h-4 w-4 text-success" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        )}

        {/* Right: Action buttons */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Button
            onClick={data.code ? handleCopyLink : onOpenReferralPopup}
            className="flex-1 md:flex-none bg-gradient-to-r from-primary to-violet-600 hover:from-primary/90 hover:to-violet-600/90 text-white shadow-md"
          >
            <Share2 className="h-4 w-4 mr-2" />
            {data.code ? 'Share Link' : 'Get Your Link'}
          </Button>
          {hasEarnings && (
            <Button
              variant="outline"
              onClick={onOpenRewardsPopup}
              className="flex-1 md:flex-none border-primary/30 hover:bg-primary/10"
            >
              View Rewards
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
