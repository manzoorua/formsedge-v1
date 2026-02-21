import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useConversationalForm } from '@/hooks/useConversationalForm';
import { FieldRenderer } from '@/components/form-builder/FieldRenderer';
import { Form, FormField } from '@/types/form';
import { ArrowLeft, ArrowRight, Send, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConversationalPreviewProps {
  form: Form;
  fields: FormField[];
  resolveRecall: (text: string | undefined) => string;
  device: 'desktop' | 'tablet' | 'mobile';
}

export const ConversationalPreview: React.FC<ConversationalPreviewProps> = ({
  form,
  fields,
  resolveRecall,
  device,
}) => {
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  const handleValidationError = useCallback((fieldId: string, errorMsg: string) => {
    setError(errorMsg);
  }, []);

  const { state, goToNext, goToPrevious, validateCurrentField } = useConversationalForm({
    fields,
    responses,
    onValidationError: handleValidationError,
  });

  const handleFieldChange = (value: any) => {
    if (state.currentField) {
      setResponses(prev => ({ ...prev, [state.currentField!.id]: value }));
      setError(null);
    }
  };

  const handleNext = () => {
    setError(null);
    setDirection('next');
    setIsAnimating(true);
    
    const success = goToNext();
    if (!success && !state.isLastStep) {
      setIsAnimating(false);
    } else {
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const handlePrevious = () => {
    setError(null);
    setDirection('prev');
    setIsAnimating(true);
    goToPrevious();
    setTimeout(() => setIsAnimating(false), 300);
  };

  const handleSubmit = () => {
    const validation = validateCurrentField();
    if (validation.isValid) {
      setIsSubmitted(true);
    }
  };

  // Build background styles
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

  if (state.totalSteps === 0) {
    return (
      <div className="flex items-center justify-center h-full p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <p className="text-muted-foreground">No fields in this form yet.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div 
        className="flex items-center justify-center h-full p-4 relative"
        style={{
          fontFamily: form.font_family || 'inherit',
          ...getBackgroundStyles(),
        }}
      >
        {form.background?.type === 'image' && form.background.opacity !== undefined && (
          <div 
            className="absolute inset-0 bg-background pointer-events-none"
            style={{ opacity: form.background.opacity / 100 }}
          />
        )}
        <Card className="w-full max-w-md text-center animate-in fade-in zoom-in duration-500 relative z-10">
          <CardContent className="pt-8 pb-8">
            <CheckCircle 
              className="h-16 w-16 mx-auto mb-4" 
              style={{ color: form.primary_color || 'hsl(var(--primary))' }}
            />
            <h2 className="text-2xl font-bold mb-2">Form Submitted!</h2>
            <p className="text-muted-foreground">
              {resolveRecall(form.thank_you_message) || 'Thank you for your submission!'}
            </p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => {
                setIsSubmitted(false);
                setResponses({});
              }}
            >
              Reset Preview
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const fontSize = device === 'mobile' ? 'text-xl' : 'text-2xl';

  return (
    <div 
      className="flex flex-col h-full relative"
      style={{
        fontFamily: form.font_family || 'inherit',
        ...getBackgroundStyles(),
      }}
    >
      {/* Image overlay */}
      {form.background?.type === 'image' && form.background.opacity !== undefined && (
        <div 
          className="absolute inset-0 bg-background pointer-events-none"
          style={{ opacity: form.background.opacity / 100 }}
        />
      )}

      {/* Progress Bar */}
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm border-b">
        <Progress 
          value={state.progress} 
          className="h-1 rounded-none"
          style={{
            ['--progress-background' as any]: form.primary_color || 'hsl(var(--primary))',
          }}
        />
        <div className="px-3 py-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>Question {state.currentIndex + 1} of {state.totalSteps}</span>
          <span>{state.progress}%</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 relative z-10 overflow-auto">
        <div className="w-full max-w-lg">
          {/* Header on first question */}
          {state.isFirstStep && (
            <div className="mb-6 text-center">
              {form.logo_url && (
                <img 
                  src={form.logo_url} 
                  alt="Logo" 
                  className="h-10 mx-auto mb-4 object-contain"
                />
              )}
              <h1 
                className={cn("font-bold mb-2", fontSize)}
                style={{ color: form.primary_color }}
              >
                {resolveRecall(form.title)}
              </h1>
              {form.description && (
                <p className="text-sm text-muted-foreground">
                  {resolveRecall(form.description)}
                </p>
              )}
            </div>
          )}

          {/* Current Field */}
          <div 
            className={cn(
              "transition-all duration-300 ease-out",
              isAnimating && direction === 'next' && "opacity-0 translate-x-4",
              isAnimating && direction === 'prev' && "opacity-0 -translate-x-4",
              !isAnimating && "opacity-100 translate-x-0"
            )}
          >
            {state.currentField && (
              <Card className="border shadow-md">
                <CardContent className="p-6">
                  <div className="mb-4">
                    <label 
                      className={cn("font-semibold block mb-1", device === 'mobile' ? 'text-lg' : 'text-xl')}
                      style={{ color: form.primary_color }}
                    >
                      {resolveRecall(state.currentField.label)}
                      {state.currentField.required && (
                        <span className="text-destructive ml-1">*</span>
                      )}
                    </label>
                    {state.currentField.description && (
                      <p className="text-sm text-muted-foreground">
                        {resolveRecall(state.currentField.description)}
                      </p>
                    )}
                  </div>

                  <FieldRenderer
                    field={{
                      ...state.currentField,
                      label: '',
                      description: undefined,
                      placeholder: resolveRecall(state.currentField.placeholder),
                    }}
                    fields={fields}
                    formData={responses}
                    value={responses[state.currentField.id]}
                    onChange={handleFieldChange}
                    isPreview={false}
                  />

                  {error && (
                    <p className="mt-3 text-destructive text-sm">
                      {error}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="sticky bottom-0 z-20 bg-background/80 backdrop-blur-sm border-t p-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePrevious}
            disabled={!state.canGoBack}
            className="gap-1"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          {state.isLastStep ? (
            <Button
              size="sm"
              onClick={handleSubmit}
              className="gap-1"
              style={{
                backgroundColor: form.primary_color,
                color: '#ffffff'
              }}
            >
              Submit
              <Send className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleNext}
              className="gap-1"
              style={{
                backgroundColor: form.primary_color,
                color: '#ffffff'
              }}
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
