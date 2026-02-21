import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Search, Palette, Code, Type, Share2, Globe } from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { CustomDomainSettingsCard } from './CustomDomainSettingsCard';
import type { FunnelSettings } from '@/types/funnel';

interface FunnelSettingsPanelProps {
  settings: FunnelSettings;
  onUpdate: (settings: Partial<FunnelSettings>) => void;
}

const GOOGLE_FONTS = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Poppins',
  'Playfair Display',
  'Merriweather',
  'Source Sans Pro',
  'Raleway',
  'Nunito',
  'PT Sans',
  'Work Sans',
  'DM Sans',
  'Space Grotesk',
];

export function FunnelSettingsPanel({ settings, onUpdate }: FunnelSettingsPanelProps) {
  const descriptionLength = (settings.seoDescription || '').length;
  const isDescriptionTooLong = descriptionLength > 160;
  const titleLength = (settings.seoTitle || '').length;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      {/* SEO Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            <CardTitle>SEO Settings</CardTitle>
          </div>
          <CardDescription>
            Optimize your funnel for search engines
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Page Title</Label>
              <span className={`text-xs ${titleLength > 60 ? 'text-destructive' : 'text-muted-foreground'}`}>
                {titleLength}/60
              </span>
            </div>
            <Input
              value={settings.seoTitle || ''}
              onChange={(e) => onUpdate({ seoTitle: e.target.value })}
              placeholder="Your funnel title"
              maxLength={70}
            />
            <p className="text-xs text-muted-foreground">
              Appears in browser tabs and search results (recommended: under 60 characters)
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Meta Description</Label>
              <span className={`text-xs ${isDescriptionTooLong ? 'text-destructive' : 'text-muted-foreground'}`}>
                {descriptionLength}/160
              </span>
            </div>
            <Textarea
              value={settings.seoDescription || ''}
              onChange={(e) => onUpdate({ seoDescription: e.target.value })}
              placeholder="A brief description of your funnel..."
              rows={3}
              className={isDescriptionTooLong ? 'border-destructive' : ''}
            />
            <p className="text-xs text-muted-foreground">
              Shown in search engine results
            </p>
          </div>
          <div className="space-y-2">
            <Label>Keywords</Label>
            <Input
              value={settings.seoKeywords || ''}
              onChange={(e) => onUpdate({ seoKeywords: e.target.value })}
              placeholder="keyword1, keyword2, keyword3"
            />
            <p className="text-xs text-muted-foreground">
              Comma-separated keywords (optional, less important for modern SEO)
            </p>
          </div>
          <div className="space-y-2">
            <Label>Canonical URL</Label>
            <Input
              value={settings.canonicalUrl || ''}
              onChange={(e) => onUpdate({ canonicalUrl: e.target.value })}
              placeholder="https://example.com/your-funnel"
              type="url"
            />
            <p className="text-xs text-muted-foreground">
              The preferred URL for this page (prevents duplicate content issues)
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="robots-index" className="text-sm">Allow indexing</Label>
              <Switch
                id="robots-index"
                checked={settings.robotsIndex !== false}
                onCheckedChange={(checked) => onUpdate({ robotsIndex: checked })}
              />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="robots-follow" className="text-sm">Allow following links</Label>
              <Switch
                id="robots-follow"
                checked={settings.robotsFollow !== false}
                onCheckedChange={(checked) => onUpdate({ robotsFollow: checked })}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Control how search engines crawl and index your funnel
          </p>
        </CardContent>
      </Card>

      {/* Social Sharing */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-primary" />
            <CardTitle>Social Sharing</CardTitle>
          </div>
          <CardDescription>
            Control how your funnel appears when shared on social media
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Social Share Image</Label>
            <ImageUploader
              value={settings.socialImage}
              onChange={(url) => onUpdate({ socialImage: url })}
              folder="social"
              maxSizeKB={5120}
              aspectRatio="landscape"
              placeholder="Drop social image here or click to upload"
              previewHeight="h-32"
            />
            <p className="text-xs text-muted-foreground">
              Image shown when shared on social media (1200x630px recommended, max 5MB)
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Content Type</Label>
              <Select
                value={settings.ogType || 'website'}
                onValueChange={(value) => onUpdate({ ogType: value as FunnelSettings['ogType'] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="article">Article</SelectItem>
                  <SelectItem value="product">Product</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Twitter Card Type</Label>
              <Select
                value={settings.twitterCardType || 'summary_large_image'}
                onValueChange={(value) => onUpdate({ twitterCardType: value as FunnelSettings['twitterCardType'] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Summary</SelectItem>
                  <SelectItem value="summary_large_image">Large Image</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Site Name</Label>
            <Input
              value={settings.ogSiteName || ''}
              onChange={(e) => onUpdate({ ogSiteName: e.target.value })}
              placeholder="Your Brand Name"
            />
            <p className="text-xs text-muted-foreground">
              Your brand or site name shown on social platforms
            </p>
          </div>
          <div className="space-y-2">
            <Label>Twitter Handle</Label>
            <Input
              value={settings.twitterHandle || ''}
              onChange={(e) => onUpdate({ twitterHandle: e.target.value })}
              placeholder="@yourbrand"
            />
            <p className="text-xs text-muted-foreground">
              Your Twitter/X username for attribution
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Branding Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            <CardTitle>Branding</CardTitle>
          </div>
          <CardDescription>
            Customize the look and feel of your funnel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Logo</Label>
            <ImageUploader
              value={settings.logoUrl}
              onChange={(url) => onUpdate({ logoUrl: url })}
              folder="logo"
              maxSizeKB={2048}
              placeholder="Drop logo here or click to upload"
              previewHeight="h-20"
            />
            <p className="text-xs text-muted-foreground">
              PNG, JPG, or SVG up to 2MB
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Primary Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={settings.brandColor || '#6366f1'}
                  onChange={(e) => onUpdate({ brandColor: e.target.value })}
                  className="w-12 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={settings.brandColor || '#6366f1'}
                  onChange={(e) => onUpdate({ brandColor: e.target.value })}
                  placeholder="#6366f1"
                  className="flex-1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Secondary Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={settings.secondaryColor || '#8b5cf6'}
                  onChange={(e) => onUpdate({ secondaryColor: e.target.value })}
                  className="w-12 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={settings.secondaryColor || '#8b5cf6'}
                  onChange={(e) => onUpdate({ secondaryColor: e.target.value })}
                  placeholder="#8b5cf6"
                  className="flex-1"
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Type className="h-4 w-4" />
              Font Family
            </Label>
            <Select
              value={settings.fontFamily || ''}
              onValueChange={(value) => onUpdate({ fontFamily: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a font..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="system-ui, sans-serif">System Default</SelectItem>
                {GOOGLE_FONTS.map((font) => (
                  <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                    {font}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Google Fonts are loaded automatically
            </p>
          </div>
          <div className="space-y-2">
            <Label>Button Style</Label>
            <Select
              value={settings.buttonStyle || 'solid'}
              onValueChange={(value) => onUpdate({ buttonStyle: value as FunnelSettings['buttonStyle'] })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="solid">Solid</SelectItem>
                <SelectItem value="outline">Outline</SelectItem>
                <SelectItem value="gradient">Gradient</SelectItem>
                <SelectItem value="rounded">Rounded (Pill)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Favicon
            </Label>
            <ImageUploader
              value={settings.favicon}
              onChange={(url) => onUpdate({ favicon: url })}
              folder="favicon"
              maxSizeKB={500}
              placeholder="Drop favicon here or click to upload"
              previewHeight="h-16"
              accept="image/*,.ico"
            />
            <p className="text-xs text-muted-foreground">
              ICO, PNG, or SVG up to 500KB (32x32 or 64x64 recommended)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Custom Domain */}
      <CustomDomainSettingsCard settings={settings} onUpdate={onUpdate} />

      {/* Advanced Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Code className="h-5 w-5 text-primary" />
            <CardTitle>Advanced</CardTitle>
          </div>
          <CardDescription>
            Custom code and tracking
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Custom CSS</Label>
            <Textarea
              value={settings.customCss || ''}
              onChange={(e) => onUpdate({ customCss: e.target.value })}
              placeholder=".my-class { color: red; }"
              rows={4}
              className="font-mono text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label>Tracking Pixel / Scripts</Label>
            <Textarea
              value={settings.trackingPixel || ''}
              onChange={(e) => onUpdate({ trackingPixel: e.target.value })}
              placeholder="<!-- Your tracking code here -->"
              rows={4}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Add Facebook Pixel, Google Analytics, or other tracking scripts
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
