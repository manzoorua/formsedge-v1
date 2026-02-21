import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useConversationalForm } from '@/hooks/useConversationalForm';
import { FieldRenderer } from '@/components/form-builder/FieldRenderer';
import { Form, FormField } from '@/types/form';
import { ArrowLeft, ArrowRight, Send, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConversationalFormViewProps {
  form: Form;
  fields: FormField[];
  responses: Record<string, any>;
  onChange: (fieldId: string, value: any) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isSubmitted: boolean;
  isEmbedMode?: boolean;
  embedTheme?: string;
  resolveRecall: (text: string | undefined) => string;
  sendToParent?: (type: string, payload: any) => void;
}

export const ConversationalFormView: React.FC<ConversationalFormViewProps> = ({
  form,
  fields,
  responses,
  onChange,
  onSubmit,
  isSubmitting,
  isSubmitted,
  isEmbedMode = false,
  embedTheme = 'light',
  resolveRecall,
  sendToParent,
}) => {
  const [error, setError] = useState<string | null>(null);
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

  // Send step change events for embed mode
  useEffect(() => {
    if (sendToParent && state.currentField) {
      sendToParent('stepChange', {
        pageIndex: state.currentIndex,
        totalPages: state.totalSteps,
        pageId: state.currentField.id,
      });
    }
  }, [state.currentIndex, state.totalSteps, state.currentField, sendToParent]);

  const handleFieldChange = (value: any) => {
    if (state.currentField) {
      onChange(state.currentField.id, value);
      setError(null);
    }
  };

  const handleNext = () => {
    setError(null);
    setDirection('next');
    setIsAnimating(true);
    
    const success = goToNext();
    if (!success && !state.isLastStep) {
      // Validation failed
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
      onSubmit();
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        // Don't prevent default for textarea
        if (state.currentField?.type === 'textarea') return;
        
        e.preventDefault();
        if (state.isLastStep) {
          handleSubmit();
        } else {
          handleNext();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.isLastStep, state.currentField]);

  // Build background styles
  const getBackgroundStyles = () => {
    if (!form.background) {
      return isEmbedMode 
        ? { background: embedTheme === 'dark' ? '#1a1a1a' : '#ffffff' }
        : {};
    }
    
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
      <div className="min-h-screen flex items-center justify-center p-4" style={getBackgroundStyles()}>
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <p className="text-muted-foreground">No fields in this form.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4"
        style={{
          fontFamily: form.font_family || 'inherit',
          ...getBackgroundStyles(),
        }}
      >
        <Card className="w-full max-w-md text-center animate-in fade-in zoom-in duration-500">
          <CardContent className="pt-8 pb-8">
            <CheckCircle 
              className="h-20 w-20 mx-auto mb-6" 
              style={{ color: form.primary_color || 'hsl(var(--primary))' }}
            />
            <h2 className="text-3xl font-bold mb-4">Thank You!</h2>
            <p className="text-muted-foreground text-lg">
              {resolveRecall(form.thank_you_message) || 'Your response has been submitted successfully.'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen flex flex-col relative"
      style={{
        fontFamily: form.font_family || 'inherit',
        color: isEmbedMode && embedTheme === 'dark' ? '#ffffff' : undefined,
        ...getBackgroundStyles(),
      }}
    >
      {/* Image overlay for readability */}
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
        <div className="px-4 py-2 flex items-center justify-between text-sm text-muted-foreground">
          <span>Question {state.currentIndex + 1} of {state.totalSteps}</span>
          <span>{state.progress}% complete</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-2xl">
          {/* Form Header (first question only) */}
          {state.isFirstStep && (
            <div className="mb-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              {form.logo_url && (
                <img 
                  src={form.logo_url} 
                  alt="Form logo" 
                  className="h-16 mx-auto mb-6 object-contain"
                />
              )}
              <h1 
                className="text-3xl md:text-4xl font-bold mb-3"
                style={{ color: form.primary_color || 'hsl(var(--foreground))' }}
              >
                {resolveRecall(form.title)}
              </h1>
              {form.description && (
                <p className="text-lg text-muted-foreground">
                  {resolveRecall(form.description)}
                </p>
              )}
            </div>
          )}

          {/* Current Field */}
          <div 
            className={cn(
              "transition-all duration-300 ease-out",
              isAnimating && direction === 'next' && "opacity-0 translate-x-8",
              isAnimating && direction === 'prev' && "opacity-0 -translate-x-8",
              !isAnimating && "opacity-100 translate-x-0"
            )}
          >
            {state.currentField && (
              <Card className="border-2 shadow-lg">
                <CardContent className="p-8">
                  {/* Field Label */}
                  <div className="mb-6">
                    <label 
                      className="text-2xl md:text-3xl font-semibold block mb-2"
                      style={{ color: form.primary_color }}
                    >
                      {resolveRecall(state.currentField.label)}
                      {state.currentField.required && (
                        <span className="text-destructive ml-1">*</span>
                      )}
                    </label>
                    {state.currentField.description && (
                      <p className="text-muted-foreground text-lg">
                        {resolveRecall(state.currentField.description)}
                      </p>
                    )}
                  </div>

                  {/* Field Input */}
                  <div className="text-lg">
                    <FieldRenderer
                      field={{
                        ...state.currentField,
                        label: '', // Label shown above
                        description: undefined, // Description shown above
                        placeholder: resolveRecall(state.currentField.placeholder),
                      }}
                      fields={fields}
                      formData={responses}
                      value={responses[state.currentField.id]}
                      onChange={handleFieldChange}
                      isPreview={false}
                    />
                  </div>

                  {/* Error Message */}
                  {error && (
                    <p className="mt-4 text-destructive text-sm flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                      <span className="inline-block w-1.5 h-1.5 bg-destructive rounded-full" />
                      {error}
                    </p>
                  )}

                  {/* Keyboard hint */}
                  <p className="mt-6 text-sm text-muted-foreground text-center">
                    Press <kbd className="px-2 py-0.5 bg-muted rounded text-xs font-mono">Enter ↵</kbd> to continue
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="sticky bottom-0 z-20 bg-background/80 backdrop-blur-sm border-t p-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={handlePrevious}
            disabled={!state.canGoBack || isSubmitting}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          {state.isLastStep ? (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="gap-2 min-w-[140px]"
              style={{
                backgroundColor: form.primary_color,
                color: '#ffffff'
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit
                  <Send className="h-4 w-4" />
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="gap-2 min-w-[120px]"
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
