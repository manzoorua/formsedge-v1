import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Globe, Lock, Crown, Check, Copy, ExternalLink, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { CustomDomainUpgradeModal } from './CustomDomainUpgradeModal';
import type { FunnelSettings } from '@/types/funnel';
import { toast } from 'sonner';

interface CustomDomainSettingsCardProps {
  settings: FunnelSettings;
  onUpdate: (settings: Partial<FunnelSettings>) => void;
}

const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    icon: AlertCircle,
    className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  },
  verifying: {
    label: 'Verifying',
    icon: Loader2,
    className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  },
  active: {
    label: 'Connected',
    icon: CheckCircle2,
    className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  },
  failed: {
    label: 'Failed',
    icon: AlertCircle,
    className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  },
};

export function CustomDomainSettingsCard({ settings, onUpdate }: CustomDomainSettingsCardProps) {
  const { limits } = useSubscription();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [domainInput, setDomainInput] = useState(settings.customDomain || '');

  const canUseCustomDomains = limits.canUseCustomDomains;
  const status = settings.customDomainStatus;
  const StatusIcon = status ? STATUS_CONFIG[status]?.icon : null;

  const handleSaveDomain = () => {
    const cleanDomain = domainInput.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    
    if (!cleanDomain) {
      onUpdate({ 
        customDomain: undefined, 
        customDomainStatus: undefined,
        customDomainVerified: false 
      });
      toast.success('Custom domain removed');
      return;
    }

    onUpdate({ 
      customDomain: cleanDomain, 
      customDomainStatus: 'pending',
      customDomainVerified: false 
    });
    toast.success('Domain saved. Please configure your DNS settings.');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  // Locked state for free users
  if (!canUseCustomDomains) {
    return (
      <>
        <Card className="border-dashed">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-muted-foreground">Custom Domain</CardTitle>
              <Badge variant="secondary" className="ml-auto text-xs">
                <Crown className="h-3 w-3 mr-1" />
                Pro
              </Badge>
            </div>
            <CardDescription>
              Connect your funnel to your own domain
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-dashed p-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-sm">Custom Domains</p>
                  <p className="text-xs text-muted-foreground">Available on Pro and higher plans</p>
                </div>
              </div>

              <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
                <Crown className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <AlertDescription className="text-amber-800 dark:text-amber-200 text-sm">
                  Upgrade to unlock custom domains and host your funnel on your own branded subdomain.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">With custom domains, you can:</p>
                <ul className="space-y-1.5">
                  {[
                    'Use your own domain (e.g., promo.yoursite.com)',
                    'Automatic SSL certificate provisioning',
                    'Professional white-label experience',
                    'Enhanced brand trust and consistency',
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Check className="h-3 w-3 text-primary shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <Button 
                onClick={() => setUpgradeModalOpen(true)}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white"
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade to Unlock
              </Button>

              <div className="text-center">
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
            </div>
          </CardContent>
        </Card>
        <CustomDomainUpgradeModal open={upgradeModalOpen} onOpenChange={setUpgradeModalOpen} />
      </>
    );
  }

  // Unlocked state for Pro/Enterprise users
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          <CardTitle>Custom Domain</CardTitle>
          {status && (
            <Badge className={STATUS_CONFIG[status].className}>
              {StatusIcon && <StatusIcon className={`h-3 w-3 mr-1 ${status === 'verifying' ? 'animate-spin' : ''}`} />}
              {STATUS_CONFIG[status].label}
            </Badge>
          )}
        </div>
        <CardDescription>
          Connect your funnel to your own domain
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Domain Name</Label>
          <div className="flex gap-2">
            <Input
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="funnel.yourdomain.com"
              className="flex-1"
            />
            <Button 
              onClick={handleSaveDomain}
              disabled={domainInput === settings.customDomain}
            >
              Save
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Enter your subdomain (e.g., promo.yoursite.com)
          </p>
        </div>

        {settings.customDomain && (
          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">DNS Setup Instructions</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Add this CNAME record to your DNS provider:
            </p>
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-background rounded px-2 py-1.5 border">
                  <p className="text-muted-foreground mb-0.5">Type</p>
                  <p className="font-mono font-medium">CNAME</p>
                </div>
                <div className="bg-background rounded px-2 py-1.5 border">
                  <p className="text-muted-foreground mb-0.5">Name</p>
                  <p className="font-mono font-medium truncate">{settings.customDomain.split('.')[0]}</p>
                </div>
                <div className="bg-background rounded px-2 py-1.5 border relative group">
                  <p className="text-muted-foreground mb-0.5">Value</p>
                  <p className="font-mono font-medium text-xs truncate pr-5">funnels.formsedge.app</p>
                  <button 
                    onClick={() => copyToClipboard('funnels.formsedge.app')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Copy className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                  </button>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              DNS changes may take up to 48 hours to propagate. SSL will be automatically provisioned once verified.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
