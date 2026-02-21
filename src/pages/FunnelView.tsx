import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ChevronRight, CheckCircle, ExternalLink, Star, FileText } from 'lucide-react';
import { EmbeddedFormView } from '@/components/funnel-builder/EmbeddedFormView';
import { useFunnelHead } from '@/hooks/useFunnelHead';
import { useFunnelAnalytics } from '@/hooks/useFunnelAnalytics';
import type { LandingPageSection, FunnelSettings, FunnelStepConfig } from '@/types/funnel';

interface FunnelStep {
  id: string;
  funnel_id: string;
  name: string;
  step_type: string;
  step_config: Record<string, any>;
  order_index: number;
}

interface Funnel {
  id: string;
  name: string;
  description: string | null;
  slug: string;
  status: string;
  settings: Record<string, any>;
}

// Helper to get or create visitor ID
const getVisitorId = () => {
  let visitorId = localStorage.getItem('funnel_visitor_id');
  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem('funnel_visitor_id', visitorId);
  }
  return visitorId;
};

const getSessionId = () => {
  let sessionId = sessionStorage.getItem('funnel_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('funnel_session_id', sessionId);
  }
  return sessionId;
};

const FunnelView = () => {
  const { slug } = useParams<{ slug: string }>();
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [steps, setSteps] = useState<FunnelStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [variantConfigs, setVariantConfigs] = useState<Record<string, FunnelStepConfig>>({});
  const visitorId = getVisitorId();
  const sessionId = getSessionId();

  // Analytics tracking
  const { trackView, trackCompletion } = useFunnelAnalytics({
    funnelId: funnel?.id || '',
    enabled: !!funnel?.id,
  });

  useEffect(() => {
    if (slug) {
      fetchFunnel();
    }
  }, [slug]);

  // Track step views
  useEffect(() => {
    const currentStep = steps[currentStepIndex];
    if (currentStep && funnel?.id) {
      trackView(currentStep.id);
    }
  }, [currentStepIndex, steps, funnel?.id, trackView]);

  const fetchFunnel = async () => {
    try {
      // Fetch funnel by slug
      const { data: funnelData, error: funnelError } = await supabase
        .from('funnels')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (funnelError) throw funnelError;
      
      if (!funnelData) {
        setError('Funnel not found or not published');
        setLoading(false);
        return;
      }

      setFunnel({
        ...funnelData,
        settings: (funnelData.settings as Record<string, any>) || {}
      });

      // Fetch funnel steps
      const { data: stepsData, error: stepsError } = await supabase
        .from('funnel_steps')
        .select('*')
        .eq('funnel_id', funnelData.id)
        .order('order_index', { ascending: true });

      if (stepsError) throw stepsError;

      setSteps((stepsData || []).map(step => ({
        ...step,
        step_config: (step.step_config as Record<string, any>) || {}
      })));
      
      // Check for A/B tests and assign variants
      await assignABVariants(funnelData.id, stepsData || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const assignABVariants = async (funnelId: string, stepsData: any[]) => {
    try {
      // Fetch running A/B tests for this funnel
      const { data: tests, error: testsError } = await supabase
        .from('funnel_ab_tests')
        .select('*')
        .eq('funnel_id', funnelId)
        .eq('status', 'running');
      
      if (testsError || !tests || tests.length === 0) return;
      
      const configs: Record<string, FunnelStepConfig> = {};
      
      for (const test of tests) {
        // Check if visitor already has an assignment
        const { data: existingAssignment } = await supabase
          .from('funnel_ab_assignments')
          .select('variant_id')
          .eq('test_id', test.id)
          .eq('visitor_id', visitorId)
          .maybeSingle();
        
        let variantId = existingAssignment?.variant_id;
        
        if (!variantId) {
          // Fetch variants for this test
          const { data: variants } = await supabase
            .from('funnel_ab_variants')
            .select('*')
            .eq('test_id', test.id);
          
          if (!variants || variants.length === 0) continue;
          
          // Weighted random selection
          const totalWeight = variants.reduce((sum, v) => sum + (v.traffic_percentage || 0), 0);
          let random = Math.random() * totalWeight;
          let selectedVariant = variants[0];
          
          for (const variant of variants) {
            random -= variant.traffic_percentage || 0;
            if (random <= 0) {
              selectedVariant = variant;
              break;
            }
          }
          
          variantId = selectedVariant.id;
          
          // Create assignment
          await supabase
            .from('funnel_ab_assignments')
            .insert({
              test_id: test.id,
              variant_id: variantId,
              visitor_id: visitorId,
              session_id: sessionId
            } as any);
          
          configs[test.step_id] = selectedVariant.variant_config as FunnelStepConfig;
        } else {
          // Fetch the assigned variant's config
          const { data: variant } = await supabase
            .from('funnel_ab_variants')
            .select('variant_config')
            .eq('id', variantId)
            .single();
          
          if (variant) {
            configs[test.step_id] = variant.variant_config as FunnelStepConfig;
          }
        }
      }
      
      setVariantConfigs(configs);
    } catch (error) {
      console.error('Error assigning A/B variants:', error);
    }
  };

  const handleNextStep = () => {
    // Track completion of current step before moving
    const currentStep = steps[currentStepIndex];
    if (currentStep) {
      trackCompletion(currentStep.id);
    }
    
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFormSubmitSuccess = () => {
    // Advance to next step after form submission
    handleNextStep();
  };

  // Get brand settings
  const brandColor = funnel?.settings?.brandColor || '#6366f1';
  const secondaryColor = funnel?.settings?.secondaryColor || '#8b5cf6';
  const buttonStyle = funnel?.settings?.buttonStyle || 'solid';
  const logoUrl = funnel?.settings?.logoUrl;

  // Apply SEO and branding to document head
  useFunnelHead({
    title: funnel?.settings?.seoTitle || funnel?.name,
    description: funnel?.settings?.seoDescription,
    keywords: funnel?.settings?.seoKeywords,
    canonicalUrl: funnel?.settings?.canonicalUrl,
    robotsIndex: funnel?.settings?.robotsIndex,
    robotsFollow: funnel?.settings?.robotsFollow,
    socialImage: funnel?.settings?.socialImage,
    ogType: funnel?.settings?.ogType,
    ogSiteName: funnel?.settings?.ogSiteName,
    twitterHandle: funnel?.settings?.twitterHandle,
    twitterCardType: funnel?.settings?.twitterCardType,
    favicon: funnel?.settings?.favicon,
    customCss: funnel?.settings?.customCss,
    trackingPixel: funnel?.settings?.trackingPixel,
    fontFamily: funnel?.settings?.fontFamily,
  });

  // Generate button styles based on buttonStyle setting
  const getButtonStyle = (): React.CSSProperties => {
    switch (buttonStyle) {
      case 'outline':
        return { 
          backgroundColor: 'transparent', 
          border: `2px solid ${brandColor}`, 
          color: brandColor 
        };
      case 'gradient':
        return { 
          background: `linear-gradient(135deg, ${brandColor}, ${secondaryColor})`,
          border: 'none'
        };
      case 'rounded':
        return { 
          backgroundColor: brandColor, 
          borderRadius: '9999px' 
        };
      default: // solid
        return { backgroundColor: brandColor };
    }
  };

  const buttonClassName = buttonStyle === 'outline' ? '' : 'text-white';

  // Render landing page sections
  const renderLandingPageSections = (sections: LandingPageSection[]) => {
    return sections.map((section) => (
      <div key={section.id}>
        {renderSection(section)}
      </div>
    ));
  };

  const renderSection = (section: LandingPageSection) => {
    const config = section.config;

    switch (section.type) {
      case 'hero':
        return (
          <div 
            className={`py-16 px-8 ${
              config.alignment === 'left' ? 'text-left' : 
              config.alignment === 'right' ? 'text-right' : 'text-center'
            }`}
            style={{ backgroundColor: config.backgroundColor }}
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{config.headline}</h1>
            {config.subheadline && (
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                {config.subheadline}
              </p>
            )}
            {config.buttonText && (
              <Button 
                size="lg" 
                onClick={handleNextStep}
                style={getButtonStyle()}
                className={buttonClassName}
              >
                {config.buttonText}
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            )}
          </div>
        );

      case 'cta':
        return (
          <div className="py-12 px-8 bg-primary/5 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">{config.headline}</h2>
            {config.subheadline && (
              <p className="text-muted-foreground mb-6">{config.subheadline}</p>
            )}
            {config.buttonText && (
              <Button 
                size="lg"
                onClick={handleNextStep}
                style={getButtonStyle()}
                className={buttonClassName}
              >
                {config.buttonText}
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            )}
          </div>
        );

      case 'features':
        return (
          <div className="py-12 px-8">
            {config.headline && (
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">{config.headline}</h2>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {(config.features || []).map((feature: any, i: number) => (
                <div key={i} className="text-center">
                  <div 
                    className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{ backgroundColor: `${brandColor}20` }}
                  >
                    <Star className="h-7 w-7" style={{ color: brandColor }} />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'testimonials':
        return (
          <div className="py-12 px-8 bg-muted/50">
            {config.headline && (
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">{config.headline}</h2>
            )}
            <div className="max-w-3xl mx-auto space-y-6">
              {(config.testimonials || []).map((testimonial: any, i: number) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <p className="italic text-lg mb-4">"{testimonial.content}"</p>
                    <div className="flex items-center gap-3">
                      {testimonial.avatar && (
                        <img 
                          src={testimonial.avatar} 
                          alt={testimonial.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <p className="font-semibold">{testimonial.name}</p>
                        {testimonial.role && (
                          <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'text':
        return (
          <div className="py-8 px-8 max-w-3xl mx-auto">
            <p className="whitespace-pre-wrap text-lg">{config.content}</p>
          </div>
        );

      case 'image':
        return (
          <div className="py-8 px-8">
            {config.imageUrl ? (
              <img 
                src={config.imageUrl} 
                alt={config.alt || ''} 
                className="max-w-full h-auto mx-auto rounded-lg shadow-lg"
              />
            ) : null}
          </div>
        );

      case 'video':
        if (!config.videoUrl) return null;
        // Handle YouTube/Vimeo URLs
        const videoId = getVideoId(config.videoUrl);
        return (
          <div className="py-8 px-8">
            <div className="aspect-video max-w-4xl mx-auto rounded-lg overflow-hidden shadow-lg">
              <iframe
                src={videoId.url}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        );

      case 'form_embed':
        if (!config.formId) {
          return (
            <div className="py-12 px-8 text-center">
              <p className="text-muted-foreground">No form configured</p>
            </div>
          );
        }
        return (
          <div className="py-12 px-8">
            {config.headline && (
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">{config.headline}</h2>
            )}
            <div className="max-w-2xl mx-auto">
              <EmbeddedFormView 
                formId={config.formId}
                onSubmitSuccess={handleFormSubmitSuccess}
                brandColor={brandColor}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Helper to extract video IDs from YouTube/Vimeo URLs
  const getVideoId = (url: string) => {
    // YouTube
    const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/);
    if (youtubeMatch) {
      return { type: 'youtube', url: `https://www.youtube.com/embed/${youtubeMatch[1]}` };
    }
    // Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      return { type: 'vimeo', url: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
    }
    return { type: 'unknown', url };
  };

  const renderStepContent = (step: FunnelStep) => {
    // Use A/B variant config if available, otherwise use original step config
    const config: Record<string, any> = variantConfigs[step.id] || step.step_config || {};

    switch (step.step_type) {
      case 'landing_page':
        const sections = (config.sections || []) as LandingPageSection[];
        if (sections.length === 0) {
          return (
            <div className="text-center space-y-6 py-12">
              <h1 className="text-4xl font-bold text-foreground">
                {config.headline || step.name}
              </h1>
              {config.subheadline && (
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  {config.subheadline}
                </p>
              )}
              <Button 
                size="lg" 
                onClick={handleNextStep}
                style={getButtonStyle()}
                className={buttonClassName}
              >
                {config.ctaText || 'Get Started'}
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          );
        }
        return <div>{renderLandingPageSections(sections)}</div>;

      case 'form':
        if (!config.formId) {
          return (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-foreground">{step.name}</h2>
                {config.description && (
                  <p className="text-muted-foreground mt-2">{config.description}</p>
                )}
              </div>
              <div className="bg-muted/30 rounded-lg p-8 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No form configured for this step</p>
              </div>
            </div>
          );
        }
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground">{step.name}</h2>
              {config.description && (
                <p className="text-muted-foreground mt-2">{config.description}</p>
              )}
            </div>
            <EmbeddedFormView 
              formId={config.formId}
              onSubmitSuccess={handleFormSubmitSuccess}
              brandColor={brandColor}
            />
          </div>
        );

      case 'thank_you':
        return (
          <div className="text-center space-y-6 py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success/20 mb-4">
              <CheckCircle className="h-10 w-10 text-success" />
            </div>
            <h2 className="text-3xl font-bold text-foreground">
              {config.headline || 'Thank You!'}
            </h2>
            <p className="text-xl text-muted-foreground max-w-xl mx-auto">
              {config.message || 'Your submission has been received.'}
            </p>
            {config.ctaUrl && (
              <Button 
                asChild 
                size="lg" 
                style={getButtonStyle()}
                className={buttonClassName}
              >
                <a href={config.ctaUrl} target="_blank" rel="noopener noreferrer">
                  {config.ctaText || 'Continue'}
                  <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            )}
          </div>
        );

      case 'redirect':
        // Handle redirect step
        if (config.redirectUrl) {
          window.location.href = config.redirectUrl;
        }
        return (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" style={{ color: brandColor }} />
            <p className="text-muted-foreground mt-4">Redirecting...</p>
          </div>
        );

      case 'booking':
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground">{step.name}</h2>
            </div>
            {config.calendarUrl ? (
              <div className="aspect-video max-w-3xl mx-auto rounded-lg overflow-hidden shadow-lg">
                <iframe
                  src={config.calendarUrl}
                  className="w-full h-full border-0"
                  title="Booking Calendar"
                />
              </div>
            ) : (
              <div className="bg-muted/30 rounded-lg p-8 text-center">
                <p className="text-muted-foreground">No calendar configured</p>
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Unknown step type: {step.step_type}</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !funnel) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Funnel Not Found</CardTitle>
            <CardDescription>
              {error || 'This funnel does not exist or is not published.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <a href="/">Go Home</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (steps.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>{funnel.name}</CardTitle>
            <CardDescription>This funnel has no steps configured yet.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const currentStep = steps[currentStepIndex];
  const isLandingPage = currentStep.step_type === 'landing_page';

  return (
    <div 
      className="min-h-screen bg-gradient-subtle"
      style={{ fontFamily: funnel.settings?.fontFamily || 'inherit' }}
    >
      {/* Progress indicator */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-muted z-50">
        <div 
          className="h-full transition-all duration-300"
          style={{ 
            width: `${((currentStepIndex + 1) / steps.length) * 100}%`,
            backgroundColor: brandColor
          }}
        />
      </div>

      {/* Logo */}
      {logoUrl && (
        <div className="fixed top-4 left-4 z-50">
          <img 
            src={logoUrl} 
            alt="Logo" 
            className="h-8 object-contain bg-background/80 backdrop-blur-sm rounded-lg p-1"
          />
        </div>
      )}

      {/* Step counter */}
      <div className="fixed top-4 right-4 z-50">
        <span className="text-sm text-muted-foreground bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
          Step {currentStepIndex + 1} of {steps.length}
        </span>
      </div>

      {/* Main content */}
      {isLandingPage ? (
        <div className="w-full">
          {renderStepContent(currentStep)}
        </div>
      ) : (
        <div className="container mx-auto px-4 py-16 max-w-4xl">
          <Card className="border-0 shadow-elegant">
            <CardContent className="p-8 md:p-12">
              {renderStepContent(currentStep)}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default FunnelView;
