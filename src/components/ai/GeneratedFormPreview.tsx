import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  FileText, 
  Check, 
  X, 
  MessageSquare, 
  LayoutList,
  Sparkles,
  LayoutGrid,
  Palette,
  Heart,
  ExternalLink,
  Link as LinkIcon,
  Save,
  ShieldCheck,
  GitBranch,
  Calculator
} from 'lucide-react';

interface GeneratedForm {
  title: string;
  description?: string;
  presentation_mode: 'classic' | 'conversational';
  primary_color?: string;
  secondary_color?: string;
  font_family?: string;
  logo_url?: string;
  background?: {
    type: 'color' | 'gradient' | 'image';
    value: string;
    opacity?: number;
  };
  layout?: {
    columns: number;
    grid_gap: string;
    responsive: boolean;
  };
  thank_you_message?: string;
  redirect_url?: string;
  enable_partial_save?: boolean;
  url_params_config?: Array<{
    name: string;
    label?: string;
    description?: string;
    default_value?: string;
    include_in_responses?: boolean;
    show_in_export?: boolean;
  }>;
  fields: Array<{
    type: string;
    label: string;
    required?: boolean;
    placeholder?: string;
    description?: string;
    options?: string[] | { rows: string[]; columns: string[]; inputType: string };
    width?: 'full' | 'half' | 'quarter';
    ref?: string;
    validation_rules?: Array<{
      type: string;
      value?: string | number;
      message?: string;
    }>;
    logic_conditions?: {
      action: 'show' | 'hide';
      conditions: Array<{
        fieldRef: string;
        operator: string;
        value?: string;
        logicOperator?: 'AND' | 'OR';
      }>;
    };
    calculations?: {
      expression: string;
      format?: 'number' | 'currency' | 'percentage';
      decimalPlaces?: number;
    };
  }>;
}

interface GeneratedFormPreviewProps {
  form: GeneratedForm;
  onCreateForm: () => void;
  onDismiss: () => void;
}

export function GeneratedFormPreview({ form, onCreateForm, onDismiss }: GeneratedFormPreviewProps) {
  const fieldTypeIcon: Record<string, string> = {
    text: '📝',
    textarea: '📄',
    email: '📧',
    phone: '📞',
    number: '🔢',
    date: '📅',
    time: '⏰',
    select: '📋',
    radio: '⭕',
    checkbox: '☑️',
    rating: '⭐',
    slider: '🎚️',
    file: '📎',
    signature: '✍️',
    address: '📍',
    url: '🔗',
    heading: '📌',
    paragraph: '💬',
    divider: '➖',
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
              <CardTitle className="text-base">{form.title}</CardTitle>
              {form.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                  {form.description}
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
        {/* Form Stats */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="gap-1">
            <FileText className="h-3 w-3" />
            {form.fields.length} fields
          </Badge>
          <Badge variant="secondary" className="gap-1">
            {form.presentation_mode === 'conversational' ? (
              <>
                <MessageSquare className="h-3 w-3" />
                Conversational
              </>
            ) : (
              <>
                <LayoutList className="h-3 w-3" />
                Classic
              </>
            )}
          </Badge>
          {form.primary_color && (
            <Badge variant="secondary" className="gap-1">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: form.primary_color }} 
              />
              {form.primary_color}
            </Badge>
          )}
          {form.font_family && (
            <Badge variant="secondary">
              {form.font_family}
            </Badge>
          )}
          {form.layout && form.layout.columns > 1 && (
            <Badge variant="secondary" className="gap-1">
              <LayoutGrid className="h-3 w-3" />
              {form.layout.columns} columns
            </Badge>
          )}
          {form.background && (
            <Badge variant="secondary" className="gap-1">
              <Palette className="h-3 w-3" />
              {form.background.type} background
            </Badge>
          )}
          {form.thank_you_message && form.thank_you_message !== 'Thank you for your submission!' && (
            <Badge variant="secondary" className="gap-1">
              <Heart className="h-3 w-3" />
              Custom thank you
            </Badge>
          )}
          {form.redirect_url && (
            <Badge variant="secondary" className="gap-1">
              <ExternalLink className="h-3 w-3" />
              Redirect URL
            </Badge>
          )}
          {form.enable_partial_save && (
            <Badge variant="secondary" className="gap-1">
              <Save className="h-3 w-3" />
              Partial save
            </Badge>
          )}
          {form.url_params_config && form.url_params_config.length > 0 && (
            <Badge variant="secondary" className="gap-1">
              <LinkIcon className="h-3 w-3" />
              {form.url_params_config.length} URL params
            </Badge>
          )}
          {form.fields.some(f => f.validation_rules && f.validation_rules.length > 0) && (
            <Badge variant="secondary" className="gap-1">
              <ShieldCheck className="h-3 w-3" />
              Validation rules
            </Badge>
          )}
          {form.fields.some(f => f.logic_conditions?.conditions && f.logic_conditions.conditions.length > 0) && (
            <Badge variant="secondary" className="gap-1">
              <GitBranch className="h-3 w-3" />
              Conditional logic
            </Badge>
          )}
          {form.fields.some(f => f.calculations?.expression) && (
            <Badge variant="secondary" className="gap-1">
              <Calculator className="h-3 w-3" />
              Calculations
            </Badge>
          )}
          {form.fields.some(f => f.width && f.width !== 'full') && (
            <Badge variant="secondary" className="gap-1">
              <LayoutGrid className="h-3 w-3" />
              Multi-column fields
            </Badge>
          )}
        </div>

        {/* Fields Preview */}
        <div className="bg-background rounded-lg p-3 max-h-32 overflow-y-auto">
          <p className="text-xs font-medium text-muted-foreground mb-2">Fields:</p>
          <div className="space-y-1">
            {form.fields.slice(0, 6).map((field, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <span>{fieldTypeIcon[field.type] || '📝'}</span>
                <span className="truncate flex-1">{field.label}</span>
                {field.required && (
                  <span className="text-destructive text-xs">*</span>
                )}
              </div>
            ))}
            {form.fields.length > 6 && (
              <p className="text-xs text-muted-foreground">
                +{form.fields.length - 6} more fields
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            onClick={onCreateForm} 
            className="flex-1 bg-gradient-primary hover:opacity-90 text-white"
          >
            <Check className="h-4 w-4 mr-2" />
            Create This Form
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
