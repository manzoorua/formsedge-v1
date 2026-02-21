import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Crown, Lock, Check, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CustomDomainUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BENEFITS = [
  {
    title: 'Professional Branding',
    description: 'Host your funnel on your own domain for a fully white-labeled experience',
  },
  {
    title: 'Automatic SSL',
    description: 'Free SSL certificates provisioned and renewed automatically',
  },
  {
    title: 'Simple DNS Setup',
    description: 'Just add one CNAME record - we handle the rest',
  },
  {
    title: 'Enhanced Trust',
    description: 'Boost customer confidence with your own branded domain',
  },
];

export function CustomDomainUpgradeModal({ open, onOpenChange }: CustomDomainUpgradeModalProps) {
  const navigate = useNavigate();

  const handleViewPlans = () => {
    onOpenChange(false);
    navigate('/billing');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center pb-2">
          <div className="mx-auto w-14 h-14 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-3">
            <Crown className="h-7 w-7 text-amber-600 dark:text-amber-400" />
          </div>
          <DialogTitle className="text-xl">Unlock Custom Domains</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Available on Pro and higher plans
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
            <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <AlertDescription className="text-amber-800 dark:text-amber-200">
              Upgrade to unlock custom domains and host your funnel on your own branded domain.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            {BENEFITS.map((benefit, index) => (
              <div key={index} className="flex gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                  <Check className="h-3 w-3 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{benefit.title}</p>
                  <p className="text-xs text-muted-foreground">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <Button
            onClick={handleViewPlans}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white"
          >
            <Crown className="h-4 w-4 mr-2" />
            View Plans
          </Button>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            Maybe Later
          </Button>
        </div>

        <div className="text-center pt-1">
          <a
            href="https://docs.lovable.dev/features/custom-domain"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1 transition-colors"
          >
            Learn more about Custom Domains
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
