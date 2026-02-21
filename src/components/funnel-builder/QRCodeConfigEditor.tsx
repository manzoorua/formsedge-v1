import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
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
import { cn } from '@/lib/utils';
import { Play, ScanLine, QrCode } from 'lucide-react';

interface QRCodeConfigEditorProps {
  config: Record<string, any>;
  onUpdate: (config: Record<string, any>) => void;
}

const FRAME_STYLES = [
  { value: 'none', label: 'None' },
  { value: 'simple', label: 'Simple Frame' },
  { value: 'button', label: 'Button Style' },
  { value: 'shopping_bag', label: 'Shopping Bag' },
];

const FRAME_ICONS = [
  { value: 'none', label: 'None', icon: null },
  { value: 'play', label: 'Play', icon: Play },
  { value: 'scan', label: 'Scan', icon: ScanLine },
  { value: 'qrcode', label: 'QR Code', icon: QrCode },
];

const QR_SIZES = [
  { value: 'small', label: 'Small (64px)', size: 64 },
  { value: 'medium', label: 'Medium (128px)', size: 128 },
  { value: 'large', label: 'Large (192px)', size: 192 },
  { value: 'xlarge', label: 'Extra Large (256px)', size: 256 },
];

const BORDER_RADIUS_OPTIONS = [
  { value: 'none', label: 'None', class: 'rounded-none' },
  { value: 'small', label: 'Small', class: 'rounded' },
  { value: 'medium', label: 'Medium', class: 'rounded-lg' },
  { value: 'large', label: 'Large', class: 'rounded-xl' },
];

export function QRCodeConfigEditor({ config, onUpdate }: QRCodeConfigEditorProps) {
  const updateConfig = (key: string, value: any) => {
    onUpdate({ ...config, [key]: value });
  };

  return (
    <div className="space-y-3">
      <Accordion type="multiple" defaultValue={['content', 'qr-style', 'layout']} className="space-y-2">
        {/* Content Section */}
        <AccordionItem value="content" className="border rounded-lg bg-background/40">
          <AccordionTrigger className="px-3 py-2 text-sm font-semibold hover:no-underline">
            Content
          </AccordionTrigger>
          <AccordionContent className="px-3 pb-3 space-y-3">
            <div>
              <Label className="text-xs font-semibold text-foreground">Header</Label>
              <Input
                value={config.headline || ''}
                onChange={(e) => updateConfig('headline', e.target.value)}
                placeholder="Scan to Connect"
                className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold text-foreground">Sub-header</Label>
              <Textarea
                value={config.subheadline || ''}
                onChange={(e) => updateConfig('subheadline', e.target.value)}
                placeholder="Scan this QR code to access our page"
                rows={2}
                className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold text-foreground">QR Code Value</Label>
              <Input
                value={config.qrValue || ''}
                onChange={(e) => updateConfig('qrValue', e.target.value)}
                placeholder="https://example.com or any text"
                className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">URL or text to encode in the QR code</p>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* QR Code Style Section */}
        <AccordionItem value="qr-style" className="border rounded-lg bg-background/40">
          <AccordionTrigger className="px-3 py-2 text-sm font-semibold hover:no-underline">
            QR Code Style
          </AccordionTrigger>
          <AccordionContent className="px-3 pb-3 space-y-3">
            <div>
              <Label className="text-xs font-semibold text-foreground">Size</Label>
              <Select
                value={config.qrSize || 'medium'}
                onValueChange={(value) => updateConfig('qrSize', value)}
              >
                <SelectTrigger className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QR_SIZES.map((size) => (
                    <SelectItem key={size.value} value={size.value} className="font-medium">
                      {size.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-semibold text-foreground mb-2 block">Frame Style</Label>
              <div className="grid grid-cols-2 gap-2">
                {FRAME_STYLES.map((style) => (
                  <button
                    key={style.value}
                    onClick={() => updateConfig('qrFrameStyle', style.value)}
                    className={cn(
                      "p-2 rounded-lg border-2 text-xs font-medium transition-all",
                      config.qrFrameStyle === style.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border/70 hover:border-primary/50 bg-background/60"
                    )}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            {config.qrFrameStyle && config.qrFrameStyle !== 'none' && (
              <>
                <div>
                  <Label className="text-xs font-semibold text-foreground">Frame Label</Label>
                  <Input
                    value={config.qrFrameLabel || ''}
                    onChange={(e) => updateConfig('qrFrameLabel', e.target.value)}
                    placeholder="SCAN ME"
                    className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-sm"
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold text-foreground mb-2 block">Frame Icon</Label>
                  <div className="flex gap-2">
                    {FRAME_ICONS.map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        onClick={() => updateConfig('qrFrameIcon', value)}
                        className={cn(
                          "flex-1 p-2 rounded-lg border-2 text-xs font-medium transition-all flex flex-col items-center gap-1",
                          config.qrFrameIcon === value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border/70 hover:border-primary/50 bg-background/60"
                        )}
                      >
                        {Icon ? <Icon className="h-4 w-4" /> : <span className="h-4">—</span>}
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold text-foreground">Frame Border</Label>
                    <div className="flex gap-2 mt-1">
                      <input
                        type="color"
                        value={config.qrFrameBorderColor || '#000000'}
                        onChange={(e) => updateConfig('qrFrameBorderColor', e.target.value)}
                        className="w-8 h-8 rounded border border-border cursor-pointer"
                      />
                      <Input
                        value={config.qrFrameBorderColor || '#000000'}
                        onChange={(e) => updateConfig('qrFrameBorderColor', e.target.value)}
                        className="flex-1 border-2 border-border/70 focus:border-primary text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-foreground">Button Color</Label>
                    <div className="flex gap-2 mt-1">
                      <input
                        type="color"
                        value={config.qrFrameButtonColor || '#000000'}
                        onChange={(e) => updateConfig('qrFrameButtonColor', e.target.value)}
                        className="w-8 h-8 rounded border border-border cursor-pointer"
                      />
                      <Input
                        value={config.qrFrameButtonColor || '#000000'}
                        onChange={(e) => updateConfig('qrFrameButtonColor', e.target.value)}
                        className="flex-1 border-2 border-border/70 focus:border-primary text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold text-foreground">QR Foreground</Label>
                <div className="flex gap-2 mt-1">
                  <input
                    type="color"
                    value={config.qrFgColor || '#000000'}
                    onChange={(e) => updateConfig('qrFgColor', e.target.value)}
                    className="w-8 h-8 rounded border border-border cursor-pointer"
                  />
                  <Input
                    value={config.qrFgColor || '#000000'}
                    onChange={(e) => updateConfig('qrFgColor', e.target.value)}
                    className="flex-1 border-2 border-border/70 focus:border-primary text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold text-foreground">QR Background</Label>
                <div className="flex gap-2 mt-1">
                  <input
                    type="color"
                    value={config.qrBgColor || '#ffffff'}
                    onChange={(e) => updateConfig('qrBgColor', e.target.value)}
                    className="w-8 h-8 rounded border border-border cursor-pointer"
                  />
                  <Input
                    value={config.qrBgColor || '#ffffff'}
                    onChange={(e) => updateConfig('qrBgColor', e.target.value)}
                    className="flex-1 border-2 border-border/70 focus:border-primary text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Layout Section */}
        <AccordionItem value="layout" className="border rounded-lg bg-background/40">
          <AccordionTrigger className="px-3 py-2 text-sm font-semibold hover:no-underline">
            Layout
          </AccordionTrigger>
          <AccordionContent className="px-3 pb-3 space-y-3">
            <div>
              <Label className="text-xs font-semibold text-foreground">Alignment</Label>
              <Select
                value={config.alignment || 'center'}
                onValueChange={(value) => updateConfig('alignment', value)}
              >
                <SelectTrigger className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left" className="font-medium">Left</SelectItem>
                  <SelectItem value="center" className="font-medium">Center</SelectItem>
                  <SelectItem value="right" className="font-medium">Right</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-foreground">Show Border</Label>
              <Switch
                checked={config.showBorder ?? true}
                onCheckedChange={(checked) => updateConfig('showBorder', checked)}
              />
            </div>

            {config.showBorder && (
              <>
                <div>
                  <Label className="text-xs font-semibold text-foreground">Border Color</Label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="color"
                      value={config.borderColor || '#e5e7eb'}
                      onChange={(e) => updateConfig('borderColor', e.target.value)}
                      className="w-8 h-8 rounded border border-border cursor-pointer"
                    />
                    <Input
                      value={config.borderColor || '#e5e7eb'}
                      onChange={(e) => updateConfig('borderColor', e.target.value)}
                      className="flex-1 border-2 border-border/70 focus:border-primary text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-foreground">Border Radius</Label>
                  <Select
                    value={config.borderRadius || 'medium'}
                    onValueChange={(value) => updateConfig('borderRadius', value)}
                  >
                    <SelectTrigger className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BORDER_RADIUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value} className="font-medium">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div>
              <Label className="text-xs font-semibold text-foreground">Background Color</Label>
              <div className="flex gap-2 mt-1">
                <input
                  type="color"
                  value={config.backgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig('backgroundColor', e.target.value)}
                  className="w-8 h-8 rounded border border-border cursor-pointer"
                />
                <Input
                  value={config.backgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig('backgroundColor', e.target.value)}
                  className="flex-1 border-2 border-border/70 focus:border-primary text-xs font-mono"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
