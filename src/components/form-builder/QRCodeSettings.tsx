import React from 'react';
import { FormField } from '../../types/form';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Separator } from '../ui/separator';
import { QrCode, Palette, Settings2, Frame, Play, ScanLine } from 'lucide-react';
import { cn } from '../../lib/utils';

interface QRCodeOptions {
  dataSource: 'static' | 'urlParam' | 'fieldRef';
  staticValue?: string;
  urlParamName?: string;
  fieldRef?: string;
  size: 'small' | 'medium' | 'large' | 'custom';
  customSize?: number;
  fgColor: string;
  bgColor: string;
  errorLevel: 'L' | 'M' | 'Q' | 'H';
  includeMargin: boolean;
  // Frame options
  frameStyle: 'none' | 'simple' | 'button' | 'shopping_bag';
  frameLabel?: string;
  frameIcon?: 'none' | 'play' | 'scan' | 'qrcode';
  frameBorderColor?: string;
  frameButtonColor?: string;
}

interface QRCodeSettingsProps {
  field: FormField;
  fields: FormField[];
  onUpdate: (updates: Partial<FormField>) => void;
}

const SIZE_PRESETS = {
  small: 64,
  medium: 128,
  large: 256,
};

const ERROR_LEVELS = [
  { value: 'L', label: 'Low (7%)' },
  { value: 'M', label: 'Medium (15%)' },
  { value: 'Q', label: 'Quartile (25%)' },
  { value: 'H', label: 'High (30%)' },
];

const FRAME_STYLES = [
  { value: 'none', label: 'None', description: 'Basic QR code' },
  { value: 'simple', label: 'Simple Frame', description: 'Border with label' },
  { value: 'button', label: 'Button Frame', description: 'With CTA button' },
  { value: 'shopping_bag', label: 'Shopping Bag', description: 'Decorative bag' },
];

const FRAME_ICONS = [
  { value: 'none', label: 'None' },
  { value: 'play', label: 'Play' },
  { value: 'scan', label: 'Scan' },
  { value: 'qrcode', label: 'QR Code' },
];

// Mini preview component for frame selection
const FramePreview: React.FC<{ style: string; selected: boolean }> = ({ style, selected }) => {
  const baseClass = "w-full h-16 rounded border-2 flex items-center justify-center transition-all";
  
  switch (style) {
    case 'simple':
      return (
        <div className={cn(baseClass, selected ? "border-primary bg-primary/5" : "border-border")}>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 border-2 border-foreground/60 rounded flex items-center justify-center">
              <QrCode className="h-5 w-5 text-foreground/60" />
            </div>
            <div className="mt-1 px-2 py-0.5 bg-foreground/60 rounded text-[6px] text-background font-bold">
              SCAN
            </div>
          </div>
        </div>
      );
    case 'button':
      return (
        <div className={cn(baseClass, selected ? "border-primary bg-primary/5" : "border-border")}>
          <div className="flex flex-col items-center border-2 border-foreground/40 rounded-lg p-1.5">
            <div className="w-6 h-6 border border-foreground/40 rounded flex items-center justify-center">
              <QrCode className="h-4 w-4 text-foreground/60" />
            </div>
            <div className="mt-1 px-2 py-0.5 bg-foreground/60 rounded-full text-[5px] text-background font-bold">
              SCAN ME
            </div>
          </div>
        </div>
      );
    case 'shopping_bag':
      return (
        <div className={cn(baseClass, selected ? "border-primary bg-primary/5" : "border-border")}>
          <div className="flex flex-col items-center">
            {/* Simple bag icon representation */}
            <div className="relative">
              <div className="w-8 h-10 border-2 border-foreground/60 rounded-b-lg flex items-center justify-center">
                <QrCode className="h-4 w-4 text-foreground/60" />
              </div>
              <div className="absolute -top-1.5 left-1.5 w-5 h-2 border-2 border-foreground/60 rounded-t-full border-b-0" />
            </div>
          </div>
        </div>
      );
    case 'none':
    default:
      return (
        <div className={cn(baseClass, selected ? "border-primary bg-primary/5" : "border-border")}>
          <div className="w-10 h-10 border border-foreground/40 rounded flex items-center justify-center">
            <QrCode className="h-6 w-6 text-foreground/60" />
          </div>
        </div>
      );
  }
};

export const QRCodeSettings: React.FC<QRCodeSettingsProps> = ({
  field,
  fields,
  onUpdate,
}) => {
  // Parse existing options or use defaults
  const options: QRCodeOptions = {
    dataSource: 'static',
    staticValue: '',
    urlParamName: '',
    fieldRef: '',
    size: 'medium',
    customSize: 128,
    fgColor: '#000000',
    bgColor: '#ffffff',
    errorLevel: 'M',
    includeMargin: true,
    frameStyle: 'none',
    frameLabel: 'SCAN ME',
    frameIcon: 'none',
    frameBorderColor: '#000000',
    frameButtonColor: '#000000',
    ...(typeof field.options === 'object' && !Array.isArray(field.options) ? field.options : {}),
  };

  const updateOptions = (updates: Partial<QRCodeOptions>) => {
    onUpdate({
      options: { ...options, ...updates },
    });
  };

  // Get available fields for field reference (exclude current field and non-value fields)
  const availableFields = fields.filter(f => 
    f.id !== field.id && 
    !['divider', 'html', 'pagebreak', 'section', 'heading', 'paragraph', 'qrcode'].includes(f.type)
  );

  return (
    <div className="space-y-6">
      {/* Data Source Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <QrCode className="h-4 w-4 text-primary" />
          <span>QR Code Data</span>
        </div>
        
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Data Source</Label>
            <Select
              value={options.dataSource}
              onValueChange={(value: 'static' | 'urlParam' | 'fieldRef') => 
                updateOptions({ dataSource: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select data source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="static">Static Value</SelectItem>
                <SelectItem value="urlParam">URL Parameter</SelectItem>
                <SelectItem value="fieldRef">Field Reference</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {options.dataSource === 'static' && (
            <div className="space-y-2">
              <Label>Static Value</Label>
              <Input
                value={options.staticValue || ''}
                onChange={(e) => updateOptions({ staticValue: e.target.value })}
                placeholder="Enter URL or text to encode"
              />
              <p className="text-xs text-muted-foreground">
                Enter a URL, text, or any data to encode in the QR code
              </p>
            </div>
          )}

          {options.dataSource === 'urlParam' && (
            <div className="space-y-2">
              <Label>URL Parameter Name</Label>
              <Input
                value={options.urlParamName || ''}
                onChange={(e) => updateOptions({ urlParamName: e.target.value })}
                placeholder="e.g., ticket_id, order_ref"
              />
              <p className="text-xs text-muted-foreground">
                QR code will encode the value from this URL parameter
              </p>
            </div>
          )}

          {options.dataSource === 'fieldRef' && (
            <div className="space-y-2">
              <Label>Reference Field</Label>
              <Select
                value={options.fieldRef || ''}
                onValueChange={(value) => updateOptions({ fieldRef: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a field" />
                </SelectTrigger>
                <SelectContent>
                  {availableFields.length === 0 ? (
                    <SelectItem value="" disabled>No fields available</SelectItem>
                  ) : (
                    availableFields.map((f) => (
                      <SelectItem key={f.id} value={f.ref || f.id}>
                        {f.label} ({f.type})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                QR code will encode the value entered in this field
              </p>
            </div>
          )}
        </div>
      </div>

      <Separator />

      {/* Frame Design Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Frame className="h-4 w-4 text-primary" />
          <span>Frame Design</span>
        </div>

        <div className="space-y-3">
          <Label>Frame Style</Label>
          <div className="grid grid-cols-2 gap-2">
            {FRAME_STYLES.map((style) => (
              <button
                key={style.value}
                type="button"
                onClick={() => updateOptions({ frameStyle: style.value as QRCodeOptions['frameStyle'] })}
                className="text-left"
              >
                <FramePreview 
                  style={style.value} 
                  selected={options.frameStyle === style.value} 
                />
                <div className="mt-1 text-xs">
                  <div className="font-medium">{style.label}</div>
                  <div className="text-muted-foreground">{style.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {options.frameStyle !== 'none' && (
          <>
            <div className="space-y-2">
              <Label>Frame Label</Label>
              <Input
                value={options.frameLabel || ''}
                onChange={(e) => updateOptions({ frameLabel: e.target.value })}
                placeholder="SCAN ME"
                maxLength={20}
              />
            </div>

            {options.frameStyle === 'simple' && (
              <div className="space-y-2">
                <Label>Label Icon</Label>
                <Select
                  value={options.frameIcon || 'none'}
                  onValueChange={(value: QRCodeOptions['frameIcon']) => 
                    updateOptions({ frameIcon: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select icon" />
                  </SelectTrigger>
                  <SelectContent>
                    {FRAME_ICONS.map((icon) => (
                      <SelectItem key={icon.value} value={icon.value}>
                        <div className="flex items-center gap-2">
                          {icon.value === 'play' && <Play className="h-4 w-4" />}
                          {icon.value === 'scan' && <ScanLine className="h-4 w-4" />}
                          {icon.value === 'qrcode' && <QrCode className="h-4 w-4" />}
                          <span>{icon.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Frame Border</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="color"
                    value={options.frameBorderColor || '#000000'}
                    onChange={(e) => updateOptions({ frameBorderColor: e.target.value })}
                    className="w-10 h-8 p-1 cursor-pointer"
                  />
                  <Input
                    value={options.frameBorderColor || '#000000'}
                    onChange={(e) => updateOptions({ frameBorderColor: e.target.value })}
                    className="flex-1 font-mono text-xs"
                  />
                </div>
              </div>

              {(options.frameStyle === 'button' || options.frameStyle === 'shopping_bag') && (
                <div className="space-y-2">
                  <Label>Button Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={options.frameButtonColor || '#000000'}
                      onChange={(e) => updateOptions({ frameButtonColor: e.target.value })}
                      className="w-10 h-8 p-1 cursor-pointer"
                    />
                    <Input
                      value={options.frameButtonColor || '#000000'}
                      onChange={(e) => updateOptions({ frameButtonColor: e.target.value })}
                      className="flex-1 font-mono text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <Separator />

      {/* Display Settings */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Settings2 className="h-4 w-4 text-primary" />
          <span>Display Settings</span>
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Size</Label>
            <Select
              value={options.size}
              onValueChange={(value: 'small' | 'medium' | 'large' | 'custom') => 
                updateOptions({ 
                  size: value,
                  customSize: value !== 'custom' ? SIZE_PRESETS[value as keyof typeof SIZE_PRESETS] : options.customSize
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small (64px)</SelectItem>
                <SelectItem value="medium">Medium (128px)</SelectItem>
                <SelectItem value="large">Large (256px)</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {options.size === 'custom' && (
            <div className="space-y-2">
              <Label>Custom Size (px)</Label>
              <Input
                type="number"
                min={32}
                max={512}
                value={options.customSize || 128}
                onChange={(e) => updateOptions({ customSize: parseInt(e.target.value) || 128 })}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label>Error Correction Level</Label>
            <Select
              value={options.errorLevel}
              onValueChange={(value: 'L' | 'M' | 'Q' | 'H') => 
                updateOptions({ errorLevel: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {ERROR_LEVELS.map((level) => (
                  <SelectItem key={level.value} value={level.value}>
                    {level.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Higher levels allow more damage recovery but increase QR code density
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Include Margin</Label>
              <p className="text-xs text-muted-foreground">
                Add quiet zone around QR code
              </p>
            </div>
            <Switch
              checked={options.includeMargin}
              onCheckedChange={(checked) => updateOptions({ includeMargin: checked })}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Color Settings */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Palette className="h-4 w-4 text-primary" />
          <span>QR Code Colors</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Foreground</Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={options.fgColor}
                onChange={(e) => updateOptions({ fgColor: e.target.value })}
                className="w-12 h-10 p-1 cursor-pointer"
              />
              <Input
                value={options.fgColor}
                onChange={(e) => updateOptions({ fgColor: e.target.value })}
                placeholder="#000000"
                className="flex-1 font-mono text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Background</Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={options.bgColor}
                onChange={(e) => updateOptions({ bgColor: e.target.value })}
                className="w-12 h-10 p-1 cursor-pointer"
              />
              <Input
                value={options.bgColor}
                onChange={(e) => updateOptions({ bgColor: e.target.value })}
                placeholder="#ffffff"
                className="flex-1 font-mono text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
