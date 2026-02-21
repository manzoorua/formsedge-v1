import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Workflow, 
  Check, 
  X, 
  Sparkles,
  Home,
  FileText,
  Heart,
  ExternalLink,
  Calendar,
  Palette,
  Globe,
  LayoutTemplate,
  Image,
  Video,
  MessageSquare,
  Star,
  QrCode
} from 'lucide-react';
import type { GeneratedFunnel, GeneratedFunnelStep } from '@/types/aiGeneration';

interface GeneratedFunnelPreviewProps {
  funnel: GeneratedFunnel;
  onCreateFunnel: () => void;
  onDismiss: () => void;
}

export function GeneratedFunnelPreview({ funnel, onCreateFunnel, onDismiss }: GeneratedFunnelPreviewProps) {
  const stepTypeIcons: Record<string, React.ReactNode> = {
    landing_page: <Home className="h-3 w-3" />,
    form: <FileText className="h-3 w-3" />,
    thank_you: <Heart className="h-3 w-3" />,
    redirect: <ExternalLink className="h-3 w-3" />,
    booking: <Calendar className="h-3 w-3" />,
  };

  const stepTypeLabels: Record<string, string> = {
    landing_page: 'Landing Page',
    form: 'Form',
    thank_you: 'Thank You',
    redirect: 'Redirect',
    booking: 'Booking',
  };

  const sectionTypeIcons: Record<string, React.ReactNode> = {
    hero: <LayoutTemplate className="h-3 w-3" />,
    features: <Star className="h-3 w-3" />,
    testimonials: <MessageSquare className="h-3 w-3" />,
    cta: <ExternalLink className="h-3 w-3" />,
    form_embed: <FileText className="h-3 w-3" />,
    text: <FileText className="h-3 w-3" />,
    image: <Image className="h-3 w-3" />,
    video: <Video className="h-3 w-3" />,
    qrcode: <QrCode className="h-3 w-3" />,
  };

  const countSections = (step: GeneratedFunnelStep) => {
    if (step.step_type !== 'landing_page' || !step.step_config.sections) return 0;
    return step.step_config.sections.length;
  };

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-base">{funnel.name}</CardTitle>
              {funnel.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                  {funnel.description}
                </p>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onDismiss} className="h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Funnel Stats */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="gap-1">
            <Workflow className="h-3 w-3" />
            {funnel.steps.length} steps
          </Badge>
          {funnel.settings.brandColor && (
            <Badge variant="secondary" className="gap-1">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: funnel.settings.brandColor }} 
              />
              {funnel.settings.brandColor}
            </Badge>
          )}
          {funnel.settings.fontFamily && (
            <Badge variant="secondary">
              {funnel.settings.fontFamily}
            </Badge>
          )}
          {funnel.settings.buttonStyle && (
            <Badge variant="secondary" className="gap-1">
              <Palette className="h-3 w-3" />
              {funnel.settings.buttonStyle} buttons
            </Badge>
          )}
          {funnel.settings.seoTitle && (
            <Badge variant="secondary" className="gap-1">
              <Globe className="h-3 w-3" />
              SEO configured
            </Badge>
          )}
        </div>

        {/* Steps Preview */}
        <div className="bg-background rounded-lg p-3 max-h-40 overflow-y-auto">
          <p className="text-xs font-medium text-muted-foreground mb-2">Funnel Steps:</p>
          <div className="space-y-2">
            {funnel.steps.map((step, index) => (
              <div key={index} className="flex items-center gap-3 text-sm">
                <div className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  {index + 1}
                </div>
                <div className="flex items-center gap-2 flex-1">
                  {stepTypeIcons[step.step_type] || <FileText className="h-3 w-3" />}
                  <span className="truncate font-medium">{step.name}</span>
                </div>
                <Badge variant="outline" className="text-xs gap-1">
                  {stepTypeLabels[step.step_type] || step.step_type}
                </Badge>
                {step.step_type === 'landing_page' && step.step_config.sections && (
                  <span className="text-xs text-muted-foreground">
                    {countSections(step)} sections
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Section Types Summary for Landing Pages */}
        {funnel.steps.some(s => s.step_type === 'landing_page' && s.step_config.sections?.length) && (
          <div className="bg-background rounded-lg p-3">
            <p className="text-xs font-medium text-muted-foreground mb-2">Included Sections:</p>
            <div className="flex flex-wrap gap-1">
              {Array.from(new Set(
                funnel.steps
                  .filter(s => s.step_type === 'landing_page')
                  .flatMap(s => s.step_config.sections?.map(sec => sec.type) || [])
              )).map((sectionType) => (
                <Badge key={sectionType} variant="secondary" className="text-xs gap-1">
                  {sectionTypeIcons[sectionType]}
                  {sectionType}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            onClick={onCreateFunnel} 
            className="flex-1 bg-gradient-primary hover:opacity-90 text-white"
          >
            <Check className="h-4 w-4 mr-2" />
            Create This Funnel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
