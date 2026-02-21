import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { LandingPageEditor } from './LandingPageEditor';
import { ABTestManager } from './ABTestManager';
import { Layout, FileText, CheckCircle, ExternalLink, Calendar } from 'lucide-react';
import type { FunnelStep, FunnelStepConfig } from '@/types/funnel';
import type { Form } from '@/types/form';

interface FunnelStepEditorProps {
  step: FunnelStep;
  forms: Form[];
  funnelId: string;
  onUpdate: (config: FunnelStepConfig) => void;
}

export function FunnelStepEditor({ step, forms, funnelId, onUpdate }: FunnelStepEditorProps) {
  const config = step.step_config;

  const updateConfig = (updates: Partial<FunnelStepConfig>) => {
    onUpdate({ ...config, ...updates });
  };

  switch (step.step_type) {
    case 'landing_page':
      return (
        <div className="space-y-6">
          <LandingPageEditor
            sections={config.sections || []}
            onUpdate={(sections) => updateConfig({ sections })}
          />
          <div className="p-6 pt-0">
            <Separator className="mb-6" />
            <ABTestManager 
              funnelId={funnelId} 
              step={step} 
              onApplyVariant={(variantConfig) => onUpdate(variantConfig)}
            />
          </div>
        </div>
      );

    case 'form':
      return (
        <div className="p-6 max-w-2xl mx-auto">
          <Card className="border-2 border-border/70 shadow-lg overflow-hidden border-l-4 border-l-primary" style={{ background: 'var(--gradient-settings-card)' }}>
            <CardHeader className="border-b border-border/50 pb-4" style={{ background: 'var(--gradient-settings-header)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-primary/20" style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.8))' }}>
                  <FileText className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold">Form Step</CardTitle>
                  <p className="text-sm text-muted-foreground font-medium">Embed a form in your funnel</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Select Form</Label>
                <Select
                  value={config.formId || ''}
                  onValueChange={(value) => updateConfig({ formId: value })}
                >
                  <SelectTrigger className="bg-background/50 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium">
                    <SelectValue placeholder="Choose a published form" />
                  </SelectTrigger>
                  <SelectContent>
                    {forms.map((form) => (
                      <SelectItem key={form.id} value={form.id} className="font-medium">
                        {form.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {forms.length === 0 && (
                  <p className="text-sm text-muted-foreground font-medium bg-muted/50 rounded-lg p-3 border border-border/50">
                    No published forms available. Create and publish a form first.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      );

    case 'thank_you':
      return (
        <div className="p-6 max-w-2xl mx-auto">
          <Card className="border-2 border-border/70 shadow-lg overflow-hidden border-l-4 border-l-green-500" style={{ background: 'var(--gradient-settings-card)' }}>
            <CardHeader className="border-b border-border/50 pb-4" style={{ background: 'linear-gradient(135deg, hsl(142 76% 36% / 0.1), hsl(142 76% 36% / 0.05))' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-green-500 to-emerald-600 border border-green-400/20">
                  <CheckCircle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold">Thank You Page</CardTitle>
                  <p className="text-sm text-muted-foreground font-medium">Customize the success message</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Headline</Label>
                <Input
                  value={config.headline || ''}
                  onChange={(e) => updateConfig({ headline: e.target.value })}
                  placeholder="Thank You!"
                  className="bg-background/50 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Message</Label>
                <Textarea
                  value={config.message || ''}
                  onChange={(e) => updateConfig({ message: e.target.value })}
                  placeholder="We appreciate your submission..."
                  rows={4}
                  className="bg-background/50 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border-2 border-border/50">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold text-foreground">Show Social Share Buttons</Label>
                  <p className="text-sm text-muted-foreground font-medium">
                    Let visitors share your funnel
                  </p>
                </div>
                <Switch
                  checked={config.showSocialShare || false}
                  onCheckedChange={(checked) => updateConfig({ showSocialShare: checked })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Auto-redirect Delay (seconds)</Label>
                <Input
                  type="number"
                  value={config.redirectDelay || ''}
                  onChange={(e) => updateConfig({ redirectDelay: parseInt(e.target.value) || 0 })}
                  placeholder="0 (no redirect)"
                  min={0}
                  className="bg-background/50 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
                />
                <p className="text-sm text-muted-foreground font-medium">
                  Set to 0 to disable auto-redirect
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      );

    case 'redirect':
      return (
        <div className="p-6 max-w-2xl mx-auto">
          <Card className="border-2 border-border/70 shadow-lg overflow-hidden border-l-4 border-l-primary" style={{ background: 'var(--gradient-settings-card)' }}>
            <CardHeader className="border-b border-border/50 pb-4" style={{ background: 'var(--gradient-settings-header)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-primary/20" style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.8))' }}>
                  <ExternalLink className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold">Redirect Step</CardTitle>
                  <p className="text-sm text-muted-foreground font-medium">Send visitors to another page</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Redirect URL</Label>
                <Input
                  type="url"
                  value={config.redirectUrl || ''}
                  onChange={(e) => updateConfig({ redirectUrl: e.target.value })}
                  placeholder="https://example.com/thank-you"
                  className="bg-background/50 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border-2 border-border/50">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold text-foreground">Pass URL Parameters</Label>
                  <p className="text-sm text-muted-foreground font-medium">
                    Forward captured data as URL params
                  </p>
                </div>
                <Switch
                  checked={config.passParams !== false}
                  onCheckedChange={(checked) => updateConfig({ passParams: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      );

    case 'booking':
      return (
        <div className="p-6 max-w-2xl mx-auto">
          <Card className="border-2 border-border/70 shadow-lg overflow-hidden border-l-4 border-l-violet-500" style={{ background: 'var(--gradient-settings-card)' }}>
            <CardHeader className="border-b border-border/50 pb-4" style={{ background: 'linear-gradient(135deg, hsl(262 83% 58% / 0.1), hsl(262 83% 58% / 0.05))' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-violet-500 to-purple-600 border border-violet-400/20">
                  <Calendar className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold">Booking Step</CardTitle>
                  <p className="text-sm text-muted-foreground font-medium">Let visitors schedule appointments</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Booking Provider</Label>
                <Select
                  value={config.bookingProvider || 'calendly'}
                  onValueChange={(value: any) => updateConfig({ bookingProvider: value })}
                >
                  <SelectTrigger className="bg-background/50 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="calendly" className="font-medium">Calendly</SelectItem>
                    <SelectItem value="cal" className="font-medium">Cal.com</SelectItem>
                    <SelectItem value="custom" className="font-medium">Custom Embed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Calendar URL / Embed Code</Label>
                <Input
                  value={config.calendarUrl || ''}
                  onChange={(e) => updateConfig({ calendarUrl: e.target.value })}
                  placeholder="https://calendly.com/your-link"
                  className="bg-background/50 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      );

    default:
      return (
        <div className="p-6 text-center text-muted-foreground">
          <p className="font-medium">Unknown step type</p>
        </div>
      );
  }
}