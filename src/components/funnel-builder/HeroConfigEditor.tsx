import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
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
import { Switch } from '@/components/ui/switch';
import { ImageUploader } from './ImageUploader';
import { cn } from '@/lib/utils';
import { Palette, ImageIcon, ArrowRight, ArrowDownRight, ArrowDown, ArrowDownLeft, ArrowLeft, ArrowUpLeft, ArrowUp, ArrowUpRight } from 'lucide-react';
import type { LandingPageSection } from '@/types/funnel';

interface HeroConfigEditorProps {
  config: LandingPageSection['config'];
  onUpdate: (config: LandingPageSection['config']) => void;
}

const gradientDirections = [
  { value: 'to-r', label: 'Right', icon: ArrowRight },
  { value: 'to-br', label: 'Bottom Right', icon: ArrowDownRight },
  { value: 'to-b', label: 'Bottom', icon: ArrowDown },
  { value: 'to-bl', label: 'Bottom Left', icon: ArrowDownLeft },
  { value: 'to-l', label: 'Left', icon: ArrowLeft },
  { value: 'to-tl', label: 'Top Left', icon: ArrowUpLeft },
  { value: 'to-t', label: 'Top', icon: ArrowUp },
  { value: 'to-tr', label: 'Top Right', icon: ArrowUpRight },
] as const;

const gradientDirectionMap: Record<string, string> = {
  'to-r': 'to right',
  'to-br': 'to bottom right',
  'to-b': 'to bottom',
  'to-bl': 'to bottom left',
  'to-l': 'to left',
  'to-tl': 'to top left',
  'to-t': 'to top',
  'to-tr': 'to top right',
};

export function HeroConfigEditor({ config, onUpdate }: HeroConfigEditorProps) {
  const backgroundType = config.backgroundType || 'none';
  const hasHeroImage = !!config.heroImageUrl;

  return (
    <div className="space-y-3">
      {/* Content Fields */}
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
        <Label className="text-sm font-semibold text-foreground">Text Alignment</Label>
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

      {/* Background & Image Settings */}
      <Accordion type="multiple" className="mt-4" defaultValue={['background']}>
        {/* Background Settings */}
        <AccordionItem value="background" className="border-2 border-border/70 rounded-xl mb-2 overflow-hidden">
          <AccordionTrigger className="px-3 py-2.5 hover:no-underline hover:bg-muted/30">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-violet-500" />
              <span className="text-sm font-semibold">Background</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-3 pb-3 space-y-3">
            <div>
              <Label className="text-sm font-semibold text-foreground">Background Type</Label>
              <Select
                value={backgroundType}
                onValueChange={(value) => onUpdate({ 
                  ...config, 
                  backgroundType: value as 'none' | 'solid' | 'gradient' | 'image' 
                })}
              >
                <SelectTrigger className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" className="font-medium">None (Transparent)</SelectItem>
                  <SelectItem value="solid" className="font-medium">Solid Color</SelectItem>
                  <SelectItem value="gradient" className="font-medium">Gradient</SelectItem>
                  <SelectItem value="image" className="font-medium">Image</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Solid Color */}
            {backgroundType === 'solid' && (
              <div>
                <Label className="text-sm font-semibold text-foreground">Background Color</Label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={config.backgroundColor || '#f8fafc'}
                    onChange={(e) => onUpdate({ ...config, backgroundColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border-2 border-border/70 cursor-pointer"
                  />
                  <Input
                    value={config.backgroundColor || '#f8fafc'}
                    onChange={(e) => onUpdate({ ...config, backgroundColor: e.target.value })}
                    placeholder="#f8fafc"
                    className="flex-1 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-mono text-sm"
                  />
                </div>
              </div>
            )}

            {/* Gradient */}
            {backgroundType === 'gradient' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold text-foreground">From Color</Label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={config.gradientFromColor || '#6366f1'}
                        onChange={(e) => onUpdate({ ...config, gradientFromColor: e.target.value })}
                        className="w-8 h-8 rounded-lg border-2 border-border/70 cursor-pointer"
                      />
                      <Input
                        value={config.gradientFromColor || '#6366f1'}
                        onChange={(e) => onUpdate({ ...config, gradientFromColor: e.target.value })}
                        className="flex-1 border-2 border-border/70 focus:border-primary font-mono text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-foreground">To Color</Label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={config.gradientToColor || '#8b5cf6'}
                        onChange={(e) => onUpdate({ ...config, gradientToColor: e.target.value })}
                        className="w-8 h-8 rounded-lg border-2 border-border/70 cursor-pointer"
                      />
                      <Input
                        value={config.gradientToColor || '#8b5cf6'}
                        onChange={(e) => onUpdate({ ...config, gradientToColor: e.target.value })}
                        className="flex-1 border-2 border-border/70 focus:border-primary font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-2 block">Direction</Label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {gradientDirections.map(({ value, label, icon: Icon }) => {
                      const fromColor = config.gradientFromColor || '#6366f1';
                      const toColor = config.gradientToColor || '#8b5cf6';
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => onUpdate({ ...config, gradientDirection: value })}
                          className={cn(
                            "relative h-10 rounded-lg border-2 transition-all overflow-hidden group",
                            config.gradientDirection === value
                              ? "border-primary ring-2 ring-primary/30"
                              : "border-border/70 hover:border-primary/50"
                          )}
                          style={{
                            background: `linear-gradient(${gradientDirectionMap[value]}, ${fromColor}, ${toColor})`
                          }}
                          title={label}
                        >
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                            <Icon className="h-4 w-4 text-white drop-shadow-md" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Background Image */}
            {backgroundType === 'image' && (
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2 block">Background Image</Label>
                <ImageUploader
                  value={config.backgroundImage}
                  onChange={(url) => onUpdate({ ...config, backgroundImage: url })}
                  folder="funnel-backgrounds"
                  placeholder="Upload background image"
                  previewHeight="h-24"
                />
              </div>
            )}
          </AccordionContent>
        </AccordionItem>

        {/* Hero Image Settings */}
        <AccordionItem value="hero-image" className="border-2 border-border/70 rounded-xl overflow-hidden">
          <AccordionTrigger className="px-3 py-2.5 hover:no-underline hover:bg-muted/30">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-pink-500" />
              <span className="text-sm font-semibold">Hero Image</span>
              {hasHeroImage && (
                <span className="ml-auto text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                  Active
                </span>
              )}
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-3 pb-3 space-y-3">
            <div>
              <Label className="text-sm font-semibold text-foreground mb-2 block">Upload Image</Label>
              <ImageUploader
                value={config.heroImageUrl}
                onChange={(url) => onUpdate({ ...config, heroImageUrl: url })}
                folder="funnel-hero-images"
                placeholder="Upload hero image"
                previewHeight="h-24"
              />
            </div>

            {hasHeroImage && (
              <div>
                <Label className="text-sm font-semibold text-foreground">Image Position</Label>
                <Select
                  value={config.heroImagePosition || 'right'}
                  onValueChange={(value) => onUpdate({ 
                    ...config, 
                    heroImagePosition: value as 'left' | 'right' | 'background' 
                  })}
                >
                  <SelectTrigger className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="left" className="font-medium">Left of text</SelectItem>
                    <SelectItem value="right" className="font-medium">Right of text</SelectItem>
                    <SelectItem value="background" className="font-medium">As background overlay</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {hasHeroImage && config.heroImagePosition === 'background' && (
              <div>
                <Label className="text-sm font-semibold text-foreground">Overlay Opacity</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={(config.heroImageOverlayOpacity ?? 50)}
                    onChange={(e) => onUpdate({ ...config, heroImageOverlayOpacity: parseInt(e.target.value) })}
                    className="flex-1"
                  />
                  <span className="text-sm font-mono w-12 text-right">
                    {config.heroImageOverlayOpacity ?? 50}%
                  </span>
                </div>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

// Export the gradient direction map for use in preview
export { gradientDirectionMap };
