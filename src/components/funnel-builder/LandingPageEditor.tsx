import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Layout, 
  Type, 
  Image, 
  Video, 
  Star, 
  MessageSquare,
  MousePointer,
  FileText,
  QrCode
} from 'lucide-react';
import { useUserForms } from '@/hooks/useUserForms';
import { cn } from '@/lib/utils';
import type { LandingPageSection } from '@/types/funnel';
import { FeaturesConfigEditor, FEATURE_ICONS } from './FeaturesConfigEditor';
import { TestimonialsConfigEditor } from './TestimonialsConfigEditor';
import { LandingPageTemplateSelector } from './LandingPageTemplateSelector';
import { HeroConfigEditor, gradientDirectionMap } from './HeroConfigEditor';
import { QRCodeConfigEditor } from './QRCodeConfigEditor';
import { QRCodeField } from '../form-builder/QRCodeField';

interface LandingPageEditorProps {
  sections: LandingPageSection[];
  onUpdate: (sections: LandingPageSection[]) => void;
}

const sectionTypes = [
  { type: 'hero', label: 'Hero', icon: Layout, color: 'text-blue-500' },
  { type: 'features', label: 'Features', icon: Star, color: 'text-amber-500' },
  { type: 'testimonials', label: 'Testimonials', icon: MessageSquare, color: 'text-green-500' },
  { type: 'cta', label: 'Call to Action', icon: MousePointer, color: 'text-rose-500' },
  { type: 'form_embed', label: 'Form Embed', icon: FileText, color: 'text-violet-500' },
  { type: 'text', label: 'Text Block', icon: Type, color: 'text-cyan-500' },
  { type: 'image', label: 'Image', icon: Image, color: 'text-pink-500' },
  { type: 'video', label: 'Video', icon: Video, color: 'text-orange-500' },
  { type: 'qrcode', label: 'QR Code', icon: QrCode, color: 'text-indigo-500' },
] as const;

export function LandingPageEditor({ sections, onUpdate }: LandingPageEditorProps) {
  const [expandedSection, setExpandedSection] = useState<string | undefined>(sections[0]?.id);

  const addSection = (type: LandingPageSection['type']) => {
    const newSection: LandingPageSection = {
      id: crypto.randomUUID(),
      type,
      order_index: sections.length,
      config: getDefaultConfig(type),
    };
    onUpdate([...sections, newSection]);
    setExpandedSection(newSection.id);
  };

  const updateSection = (id: string, config: LandingPageSection['config']) => {
    onUpdate(sections.map(s => s.id === id ? { ...s, config } : s));
  };

  const deleteSection = (id: string) => {
    onUpdate(sections.filter(s => s.id !== id));
  };

  const moveSection = (id: string, direction: 'up' | 'down') => {
    const index = sections.findIndex(s => s.id === id);
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === sections.length - 1)
    ) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const newSections = [...sections];
    [newSections[index], newSections[newIndex]] = [newSections[newIndex], newSections[index]];
    onUpdate(newSections.map((s, i) => ({ ...s, order_index: i })));
  };

  const getDefaultConfig = (type: LandingPageSection['type']) => {
    switch (type) {
      case 'hero':
        return {
          headline: 'Your Compelling Headline',
          subheadline: 'A brief description that hooks your visitor',
          buttonText: 'Get Started',
          alignment: 'center' as const,
          backgroundType: 'none' as const,
          backgroundColor: '#f8fafc',
          gradientFromColor: '#6366f1',
          gradientToColor: '#8b5cf6',
          gradientDirection: 'to-r' as const,
          heroImageUrl: '',
          heroImagePosition: 'right' as const,
          heroImageOverlayOpacity: 50,
        };
      case 'features':
        return {
          headline: 'Why Choose Us',
          features: [
            { title: 'Feature 1', description: 'Description of feature 1' },
            { title: 'Feature 2', description: 'Description of feature 2' },
            { title: 'Feature 3', description: 'Description of feature 3' },
          ],
        };
      case 'testimonials':
        return {
          headline: 'What Our Customers Say',
          testimonials: [
            { name: 'John Doe', role: 'CEO', content: 'Amazing product!' },
          ],
        };
      case 'cta':
        return {
          headline: 'Ready to Get Started?',
          subheadline: 'Join thousands of satisfied customers',
          buttonText: 'Sign Up Now',
        };
      case 'text':
        return { content: 'Add your content here...' };
      case 'image':
        return { imageUrl: '', alt: 'Image description' };
      case 'video':
        return { videoUrl: '' };
      case 'form_embed':
        return { formId: '', headline: 'Fill out the form below' };
      case 'qrcode':
        return {
          headline: 'Scan to Connect',
          subheadline: 'Scan this QR code to access our page',
          qrValue: '',
          qrSize: 'medium' as const,
          qrFgColor: '#000000',
          qrBgColor: '#ffffff',
          qrFrameStyle: 'simple' as const,
          qrFrameLabel: 'SCAN ME',
          qrFrameIcon: 'scan' as const,
          qrFrameBorderColor: '#000000',
          qrFrameButtonColor: '#000000',
          alignment: 'center' as const,
          showBorder: true,
          borderColor: '#e5e7eb',
          borderRadius: 'medium' as const,
          backgroundColor: '#ffffff',
        };
      default:
        return {};
    }
  };

  return (
    <div className="flex h-full">
      {/* Section List */}
      <div 
        className="w-80 border-r border-border/70 p-4 overflow-auto relative"
        style={{ 
          background: 'var(--gradient-sidebar-right)',
          boxShadow: 'var(--shadow-sidebar-border)'
        }}
      >
        {/* Pattern overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-20" style={{ background: 'var(--gradient-sidebar-pattern)' }} />
        
        <div className="relative z-10 mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-lg text-foreground">Build Page</h3>
            <LandingPageTemplateSelector
              onSelectTemplate={(newSections) => onUpdate(newSections)}
              disabled={false}
            />
          </div>
          <p className="text-sm text-muted-foreground font-medium mb-3">
            Start from a template or add sections manually
          </p>
          <div className="grid grid-cols-2 gap-2">
            {sectionTypes.map(({ type, label, icon: Icon, color }) => (
              <Button
                key={type}
                variant="outline"
                size="sm"
                className="justify-start bg-background/80 hover:bg-background border-2 border-border/80 
                           shadow-sm hover:shadow-md hover:border-primary/60 hover:scale-[1.02] 
                           transition-all duration-200 font-semibold text-foreground"
                onClick={() => addSection(type)}
              >
                <Icon className={cn("h-4 w-4 mr-2", color)} />
                {label}
              </Button>
            ))}
          </div>
        </div>

        <div className="relative z-10 space-y-2">
          <h3 className="font-bold mb-2 text-sm text-foreground uppercase tracking-wide">Sections ({sections.length})</h3>
          {sections.length === 0 ? (
            <div className="text-center py-8 rounded-xl bg-background/30 border-2 border-dashed border-border/70">
              <Layout className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground font-medium">
                Add sections to build your page
              </p>
            </div>
          ) : (
            <Accordion 
              type="single" 
              collapsible 
              value={expandedSection}
              onValueChange={setExpandedSection}
            >
              {sections.map((section, index) => {
                const SectionIcon = sectionTypes.find(t => t.type === section.type)?.icon || Layout;
                const isExpanded = expandedSection === section.id;
                return (
                  <AccordionItem 
                    key={section.id} 
                    value={section.id} 
                    className={cn(
                      "border-2 rounded-xl mb-2 bg-background/60 overflow-hidden transition-all",
                      isExpanded ? "border-primary/50 border-l-4 border-l-primary" : "border-border/70"
                    )}
                  >
                    <AccordionTrigger className="px-3 py-2.5 hover:no-underline hover:bg-background/40">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-muted/80 flex items-center justify-center border border-border/50">
                          <SectionIcon className="h-3.5 w-3.5" />
                        </div>
                        <span className="text-sm font-semibold capitalize text-foreground">
                          {section.type.replace('_', ' ')}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-3 pb-3 border-t border-border/50">
                      <div className="flex gap-1 mb-3 pt-3">
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={index === 0}
                          onClick={() => moveSection(section.id, 'up')}
                          className="h-7 w-7 p-0 font-bold"
                        >
                          ↑
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={index === sections.length - 1}
                          onClick={() => moveSection(section.id, 'down')}
                          className="h-7 w-7 p-0 font-bold"
                        >
                          ↓
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive ml-auto h-7 w-7 p-0 hover:bg-destructive/10 border border-transparent hover:border-destructive/20"
                          onClick={() => deleteSection(section.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <SectionConfigEditor
                        section={section}
                        onUpdate={(config) => updateSection(section.id, config)}
                      />
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}
        </div>
      </div>

      {/* Preview */}
      <div 
        className="flex-1 p-6 overflow-auto relative"
        style={{ background: 'var(--gradient-canvas)' }}
      >
        {/* Canvas pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-20" style={{ background: 'var(--gradient-canvas-pattern)' }} />
        
        <div className="relative z-10 max-w-3xl mx-auto">
          <h3 className="font-bold mb-4 text-center text-sm text-muted-foreground">Preview</h3>
          <div 
            className="bg-background rounded-xl overflow-hidden border-2 border-border/70"
            style={{ boxShadow: 'var(--shadow-canvas-deep), 0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}
          >
            {sections.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                <Layout className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Add sections to see a preview</p>
              </div>
            ) : (
              sections.map((section) => (
                <SectionPreview key={section.id} section={section} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionConfigEditor({ 
  section, 
  onUpdate 
}: { 
  section: LandingPageSection; 
  onUpdate: (config: LandingPageSection['config']) => void;
}) {
  const config = section.config;
  const { forms, loading: formsLoading } = useUserForms();

  switch (section.type) {
    case 'hero':
      return <HeroConfigEditor config={config} onUpdate={onUpdate} />;

    case 'cta':
      return (
        <div className="space-y-3">
          <div>
            <Label className="text-sm font-semibold text-foreground">Headline</Label>
            <Input
              value={config.headline || ''}
              onChange={(e) => onUpdate({ ...config, headline: e.target.value })}
              placeholder="Headline"
              className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-foreground">Subheadline</Label>
            <Textarea
              value={config.subheadline || ''}
              onChange={(e) => onUpdate({ ...config, subheadline: e.target.value })}
              placeholder="Subheadline"
              rows={2}
              className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-foreground">Button Text</Label>
            <Input
              value={config.buttonText || ''}
              onChange={(e) => onUpdate({ ...config, buttonText: e.target.value })}
              placeholder="Button text"
              className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-foreground">Alignment</Label>
            <Select
              value={config.alignment || 'center'}
              onValueChange={(value) => onUpdate({ ...config, alignment: value as 'left' | 'center' | 'right' })}
            >
              <SelectTrigger className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left" className="font-medium">Left</SelectItem>
                <SelectItem value="center" className="font-medium">Center</SelectItem>
                <SelectItem value="right" className="font-medium">Right</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );

    case 'text':
      return (
        <div>
          <Label className="text-sm font-semibold text-foreground">Content</Label>
          <Textarea
            value={config.content || ''}
            onChange={(e) => onUpdate({ ...config, content: e.target.value })}
            placeholder="Your text content..."
            rows={4}
            className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
          />
        </div>
      );

    case 'image':
      return (
        <div className="space-y-3">
          <div>
            <Label className="text-sm font-semibold text-foreground">Image URL</Label>
            <Input
              value={config.imageUrl || ''}
              onChange={(e) => onUpdate({ ...config, imageUrl: e.target.value })}
              placeholder="https://..."
              className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-foreground">Alt Text</Label>
            <Input
              value={config.alt || ''}
              onChange={(e) => onUpdate({ ...config, alt: e.target.value })}
              placeholder="Image description"
              className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
            />
          </div>
        </div>
      );

    case 'video':
      return (
        <div>
          <Label className="text-sm font-semibold text-foreground">Video URL (YouTube/Vimeo)</Label>
          <Input
            value={config.videoUrl || ''}
            onChange={(e) => onUpdate({ ...config, videoUrl: e.target.value })}
            placeholder="https://youtube.com/..."
            className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
          />
        </div>
      );

    case 'form_embed':
      return (
        <div className="space-y-3">
          <div>
            <Label className="text-sm font-semibold text-foreground">Headline</Label>
            <Input
              value={config.headline || ''}
              onChange={(e) => onUpdate({ ...config, headline: e.target.value })}
              placeholder="Fill out the form below"
              className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-foreground">Select Form</Label>
            <Select
              value={config.formId || ''}
              onValueChange={(value) => onUpdate({ ...config, formId: value })}
            >
              <SelectTrigger className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium">
                <SelectValue placeholder={formsLoading ? 'Loading forms...' : 'Select a form'} />
              </SelectTrigger>
              <SelectContent>
                {forms.length === 0 && !formsLoading ? (
                  <div className="py-2 px-2 text-sm text-muted-foreground text-center font-medium">
                    No forms available
                  </div>
                ) : (
                  forms.map((form) => (
                    <SelectItem key={form.id} value={form.id} className="font-medium">
                      {form.title} {form.status === 'draft' && '(Draft)'}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      );

    case 'features':
      return <FeaturesConfigEditor config={config} onUpdate={onUpdate} />;

    case 'testimonials':
      return <TestimonialsConfigEditor config={config} onUpdate={onUpdate} />;

    case 'qrcode':
      return <QRCodeConfigEditor config={config} onUpdate={onUpdate} />;

    default:
      return (
        <p className="text-sm text-muted-foreground font-medium">
          Configuration for {section.type} sections
        </p>
      );
  }
}

function SectionPreview({ section }: { section: LandingPageSection }) {
  const config = section.config;

  switch (section.type) {
    case 'hero': {
      // Build background style
      const getHeroBackgroundStyle = () => {
        const bgType = config.backgroundType || 'none';
        switch (bgType) {
          case 'solid':
            return { backgroundColor: config.backgroundColor || '#f8fafc' };
          case 'gradient':
            const direction = gradientDirectionMap[config.gradientDirection || 'to-r'] || 'to right';
            return {
              background: `linear-gradient(${direction}, ${config.gradientFromColor || '#6366f1'}, ${config.gradientToColor || '#8b5cf6'})`
            };
          case 'image':
            return config.backgroundImage ? {
              backgroundImage: `url(${config.backgroundImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            } : {};
          default:
            return {};
        }
      };

      const hasHeroImage = !!config.heroImageUrl;
      const imagePosition = config.heroImagePosition || 'right';
      const isImageBackground = hasHeroImage && imagePosition === 'background';
      const isImageSide = hasHeroImage && (imagePosition === 'left' || imagePosition === 'right');
      const overlayOpacity = (config.heroImageOverlayOpacity ?? 50) / 100;

      // Determine text color based on background
      const needsLightText = config.backgroundType === 'gradient' || 
                            config.backgroundType === 'image' || 
                            isImageBackground;

      const textContent = (
        <div className={cn(
          isImageSide ? "flex-1" : "w-full",
          config.alignment === 'left' && 'text-left',
          config.alignment === 'center' && 'text-center',
          config.alignment === 'right' && 'text-right'
        )}>
          <h1 className={cn(
            "text-4xl font-bold mb-4",
            needsLightText && "text-white drop-shadow-md"
          )}>
            {config.headline}
          </h1>
          <p className={cn(
            "text-xl mb-6",
            needsLightText ? "text-white/90" : "text-muted-foreground"
          )}>
            {config.subheadline}
          </p>
          {config.buttonText && (
            <Button className={cn(
              "font-semibold",
              needsLightText 
                ? "bg-white text-foreground hover:bg-white/90" 
                : "bg-gradient-primary text-white"
            )}>
              {config.buttonText}
            </Button>
          )}
        </div>
      );

      const heroImage = hasHeroImage && !isImageBackground && (
        <div className="flex-1 flex items-center justify-center">
          <img
            src={config.heroImageUrl}
            alt="Hero"
            className="max-h-72 w-auto rounded-xl shadow-lg object-contain"
          />
        </div>
      );

      // Image as background overlay
      if (isImageBackground) {
        return (
          <div className="relative py-16 px-8 overflow-hidden">
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${config.heroImageUrl})` }}
            />
            <div 
              className="absolute inset-0 bg-black"
              style={{ opacity: overlayOpacity }}
            />
            <div className="relative z-10">
              {textContent}
            </div>
          </div>
        );
      }

      // Side-by-side layout
      if (isImageSide) {
        return (
          <div 
            className="py-16 px-8"
            style={getHeroBackgroundStyle()}
          >
            <div className={cn(
              "flex items-center gap-8",
              imagePosition === 'left' ? "flex-row" : "flex-row-reverse"
            )}>
              {heroImage}
              {textContent}
            </div>
          </div>
        );
      }

      // Default: text only
      return (
        <div 
          className="py-16 px-8"
          style={getHeroBackgroundStyle()}
        >
          {textContent}
        </div>
      );
    }

    case 'cta':
      return (
        <div className="py-12 px-8 bg-primary/5 text-center">
          <h2 className="text-2xl font-bold mb-2">{config.headline}</h2>
          <p className="text-muted-foreground mb-4">{config.subheadline}</p>
          {config.buttonText && (
            <Button className="bg-gradient-primary text-white font-semibold">
              {config.buttonText}
            </Button>
          )}
        </div>
      );

    case 'text':
      return (
        <div className="py-8 px-8">
          <p className="whitespace-pre-wrap">{config.content}</p>
        </div>
      );

    case 'image':
      return (
        <div className="py-8 px-8">
          {config.imageUrl ? (
            <img 
              src={config.imageUrl} 
              alt={config.alt || ''} 
              className="max-w-full h-auto mx-auto rounded-lg"
            />
          ) : (
            <div className="h-48 bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-border/70">
              <Image className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
        </div>
      );

    case 'features':
      return (
        <div className="py-12 px-8 bg-muted/30">
          <h2 className="text-2xl font-bold text-center mb-8">{config.headline}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {config.features?.map((feature: any, i: number) => {
              const IconComponent = feature.icon ? FEATURE_ICONS[feature.icon as keyof typeof FEATURE_ICONS] : Star;
              return (
                <div key={i} className="text-center p-4 rounded-xl bg-background/60 border-2 border-border/50">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                    {IconComponent && <IconComponent className="h-6 w-6 text-primary" />}
                  </div>
                  <h3 className="font-bold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      );

    case 'testimonials':
      return (
        <div className="py-12 px-8">
          <h2 className="text-2xl font-bold text-center mb-8">{config.headline}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {config.testimonials?.map((testimonial: any, i: number) => (
              <div key={i} className="p-6 bg-muted/30 rounded-xl border-2 border-border/50">
                <p className="italic mb-4">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  {testimonial.avatar ? (
                    <img 
                      src={testimonial.avatar} 
                      alt={testimonial.name}
                      className="w-10 h-10 rounded-full object-cover border-2 border-border/50"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/20">
                      <span className="text-sm font-bold text-primary">
                        {testimonial.name?.charAt(0) || '?'}
                      </span>
                    </div>
                  )}
                  <div>
                    <p className="font-bold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'video':
      return (
        <div className="py-8 px-8">
          {config.videoUrl ? (
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center border-2 border-border/70">
              <p className="text-muted-foreground font-medium">Video: {config.videoUrl}</p>
            </div>
          ) : (
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-border/70">
              <Video className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
        </div>
      );

    case 'form_embed':
      return (
        <div className="py-12 px-8 bg-muted/20">
          <h2 className="text-xl font-bold text-center mb-4">{config.headline}</h2>
          <div className="max-w-md mx-auto p-6 bg-background rounded-xl border-2 border-border/70 shadow-lg">
            <p className="text-center text-muted-foreground font-medium">
              {config.formId ? 'Form will be embedded here' : 'Select a form to embed'}
            </p>
          </div>
        </div>
      );

    case 'qrcode': {
      const QR_SIZES_MAP: Record<string, number> = {
        small: 64,
        medium: 128,
        large: 192,
        xlarge: 256,
      };
      const BORDER_RADIUS_MAP: Record<string, string> = {
        none: 'rounded-none',
        small: 'rounded',
        medium: 'rounded-lg',
        large: 'rounded-xl',
      };
      
      const qrSize = QR_SIZES_MAP[config.qrSize || 'medium'] || 128;
      const borderRadiusClass = BORDER_RADIUS_MAP[config.borderRadius || 'medium'] || 'rounded-lg';
      const alignmentClass = config.alignment === 'left' 
        ? 'text-left items-start' 
        : config.alignment === 'right' 
          ? 'text-right items-end' 
          : 'text-center items-center';

      return (
        <div 
          className="py-12 px-8"
          style={{ backgroundColor: config.backgroundColor || '#ffffff' }}
        >
          <div className={cn("flex flex-col", alignmentClass)}>
            {config.headline && (
              <h2 className="text-2xl font-bold mb-2">{config.headline}</h2>
            )}
            {config.subheadline && (
              <p className="text-muted-foreground mb-6 max-w-md">{config.subheadline}</p>
            )}
            <div 
              className={cn(
                "inline-block p-6",
                config.showBorder && "border-2",
                borderRadiusClass
              )}
              style={{
                borderColor: config.showBorder ? (config.borderColor || '#e5e7eb') : 'transparent',
              }}
            >
              <QRCodeField
                value={config.qrValue || ''}
                size={qrSize}
                fgColor={config.qrFgColor || '#000000'}
                bgColor={config.qrBgColor || '#ffffff'}
                frameStyle={config.qrFrameStyle || 'none'}
                frameLabel={config.qrFrameLabel || 'SCAN ME'}
                frameIcon={config.qrFrameIcon || 'none'}
                frameBorderColor={config.qrFrameBorderColor || '#000000'}
                frameButtonColor={config.qrFrameButtonColor || '#000000'}
                alignment="center"
              />
            </div>
          </div>
        </div>
      );
    }

    default:
      return (
        <div className="py-8 px-8 bg-muted/30">
          <p className="text-center text-muted-foreground font-medium">
            Preview for {section.type}
          </p>
        </div>
      );
  }
}