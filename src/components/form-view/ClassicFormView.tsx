import React, { useMemo, useState } from 'react';
import { Form, FormField } from '@/types/form';
import { FieldRenderer } from '@/components/form-builder/FieldRenderer';
import { LayoutEngine } from '@/components/form-builder/layout/LayoutEngine';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { useConditionalLogic } from '@/hooks/useConditionalLogic';
import { cn } from '@/lib/utils';

interface ClassicFormViewProps {
  form: Form;
  fields: FormField[];
  responses: Record<string, any>;
  onChange: (fieldId: string, value: any) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isSubmitted: boolean;
  resolveRecall: (text: string | undefined) => string;
  onSubmitSuccess?: () => void;
}

export function ClassicFormView({
  form,
  fields,
  responses,
  onChange,
  onSubmit,
  isSubmitting,
  isSubmitted,
  resolveRecall,
}: ClassicFormViewProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const { getVisibleFields } = useConditionalLogic(fields, responses);
  const visibleFields = getVisibleFields;

  const layoutEngine = useMemo(() => {
    const layoutConfig = {
      columns: Math.max(4, form.layout?.columns || 4),
      gridGap: (form.layout?.grid_gap as 'sm' | 'md' | 'lg') || 'md',
      responsive: form.layout?.responsive ?? true,
    };
    return new LayoutEngine(layoutConfig);
  }, [form.layout]);

  const fieldPositions = useMemo(() => 
    layoutEngine.calculateFieldPositions(visibleFields),
    [layoutEngine, visibleFields]
  );

  const containerClasses = useMemo(() => 
    layoutEngine.getContainerClasses(),
    [layoutEngine]
  );

  const handleFieldChange = (fieldId: string, value: any) => {
    onChange(fieldId, value);
    if (errors[fieldId]) {
      setErrors(prev => ({ ...prev, [fieldId]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    visibleFields.forEach(field => {
      if (field.required && (!responses[field.id] || responses[field.id] === '')) {
        newErrors[field.id] = `${field.label} is required`;
      }
      
      if (responses[field.id]) {
        switch (field.type) {
          case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(responses[field.id])) {
              newErrors[field.id] = 'Please enter a valid email address';
            }
            break;
          case 'phone':
            const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
            if (!phoneRegex.test(responses[field.id])) {
              newErrors[field.id] = 'Please enter a valid phone number';
            }
            break;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit();
    }
  };

  const getBackgroundStyles = () => {
    if (!form.background) return {};
    
    switch (form.background.type) {
      case 'color':
        return { backgroundColor: form.background.value };
      case 'gradient':
        return { background: form.background.value };
      case 'image':
        return {
          backgroundImage: `url(${form.background.value})`,
          backgroundSize: form.background.size || 'cover',
          backgroundPosition: form.background.position || 'center',
          backgroundRepeat: 'no-repeat'
        };
      default:
        return {};
    }
  };

  if (isSubmitted) {
    return (
      <div 
        className="min-h-[400px] flex items-center justify-center"
        style={{
          fontFamily: form.font_family || 'inherit',
          ...getBackgroundStyles()
        }}
      >
        <div className="text-center py-12 px-4">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Form Submitted!
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            {resolveRecall(form.thank_you_message) || 'Thank you for your submission!'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="relative"
      style={{
        fontFamily: form.font_family || 'inherit',
        ...getBackgroundStyles()
      }}
    >
      {/* Image overlay for readability */}
      {form.background?.type === 'image' && form.background.opacity !== undefined && form.background.opacity > 0 && (
        <div 
          className="absolute inset-0 bg-background pointer-events-none"
          style={{ opacity: form.background.opacity / 100 }}
        />
      )}
      
      {/* Form Header */}
      <div 
        className="p-6 border-b relative z-10"
        style={{
          background: form.background ? 'transparent' : 'linear-gradient(to right, hsl(var(--primary) / 0.05), hsl(var(--accent) / 0.05))'
        }}
      >
        {form.logo_url && (
          <img 
            src={form.logo_url} 
            alt="Form logo" 
            className="h-12 mb-4 object-contain"
          />
        )}
        <h1 
          className="text-2xl font-bold mb-2"
          style={{ color: form.primary_color || 'hsl(var(--foreground))' }}
        >
          {resolveRecall(form.title)}
        </h1>
        {form.description && (
          <p className="text-muted-foreground">
            {resolveRecall(form.description)}
          </p>
        )}
      </div>

      {/* Form Content */}
      <div className="p-6 relative z-10">
        {visibleFields.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No fields have been added to this form yet.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className={`w-full ${containerClasses}`}>
              {visibleFields.map((field) => {
                const position = fieldPositions.find(p => p.id === field.id);
                const gridClasses = position ? layoutEngine.generateGridClasses(position) : '';
                const alignment = (field.styling as any)?.alignment;
                const alignmentClass = alignment === 'center' ? 'flex justify-center' : alignment === 'right' ? 'flex justify-end' : '';
                
                return (
                  <div key={field.id} className={cn(gridClasses, 'space-y-2', alignmentClass)}>
                    <FieldRenderer
                      field={{
                        ...field,
                        label: resolveRecall(field.label),
                        description: resolveRecall(field.description),
                        placeholder: resolveRecall(field.placeholder),
                        styling: field.styling,
                      }}
                      fields={visibleFields}
                      formData={responses}
                      value={responses[field.id]}
                      onChange={(value) => handleFieldChange(field.id, value)}
                      isPreview={false}
                    />
                    {errors[field.id] && (
                      <p className="text-sm text-destructive">
                        {errors[field.id]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submit Button */}
            <div className="pt-6 mt-6 border-t">
              <Button 
                type="submit" 
                className="w-full"
                disabled={isSubmitting}
                style={{
                  backgroundColor: form.primary_color,
                  color: '#ffffff'
                }}
              >
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
