import { useState, useCallback, useMemo, useEffect } from 'react';
import { FormField } from '@/types/form';

export interface ConversationalFormState {
  currentIndex: number;
  totalSteps: number;
  currentField: FormField | null;
  progress: number; // 0-100
  canGoBack: boolean;
  canGoForward: boolean;
  isLastStep: boolean;
  isFirstStep: boolean;
}

interface UseConversationalFormProps {
  fields: FormField[];
  responses: Record<string, any>;
  onValidationError?: (fieldId: string, error: string) => void;
}

export interface UseConversationalFormReturn {
  state: ConversationalFormState;
  goToNext: () => boolean; // Returns true if successfully moved
  goToPrevious: () => void;
  goToStep: (index: number) => void;
  validateCurrentField: () => { isValid: boolean; error?: string };
}

export const useConversationalForm = ({
  fields,
  responses,
  onValidationError,
}: UseConversationalFormProps): UseConversationalFormReturn => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Filter out non-input fields (dividers, sections, html, pagebreaks don't need user input)
  const inputFields = useMemo(() => {
    return fields.filter(field => 
      !['divider', 'html', 'pagebreak', 'section'].includes(field.type)
    );
  }, [fields]);

  const totalSteps = inputFields.length;

  // Get current field
  const currentField = useMemo(() => {
    if (currentIndex >= 0 && currentIndex < inputFields.length) {
      return inputFields[currentIndex];
    }
    return null;
  }, [inputFields, currentIndex]);

  // Calculate progress
  const progress = useMemo(() => {
    if (totalSteps === 0) return 0;
    return Math.round((currentIndex / totalSteps) * 100);
  }, [currentIndex, totalSteps]);

  // Navigation state
  const canGoBack = currentIndex > 0;
  const canGoForward = currentIndex < totalSteps - 1;
  const isLastStep = currentIndex === totalSteps - 1;
  const isFirstStep = currentIndex === 0;

  // Validate current field
  const validateCurrentField = useCallback((): { isValid: boolean; error?: string } => {
    if (!currentField) return { isValid: true };

    const value = responses[currentField.id];
    
    // Check required
    if (currentField.required) {
      if (value === undefined || value === null || value === '') {
        const error = `${currentField.label} is required`;
        onValidationError?.(currentField.id, error);
        return { isValid: false, error };
      }
    }

    // Type-specific validation
    if (value) {
      switch (currentField.type) {
        case 'email':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            const error = 'Please enter a valid email address';
            onValidationError?.(currentField.id, error);
            return { isValid: false, error };
          }
          break;
        case 'phone':
          const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
          if (!phoneRegex.test(value)) {
            const error = 'Please enter a valid phone number';
            onValidationError?.(currentField.id, error);
            return { isValid: false, error };
          }
          break;
        case 'number':
          const numValue = parseFloat(value);
          const rules = currentField.validation_rules;
          if (rules?.min !== undefined && numValue < rules.min) {
            const error = `Value must be at least ${rules.min}`;
            onValidationError?.(currentField.id, error);
            return { isValid: false, error };
          }
          if (rules?.max !== undefined && numValue > rules.max) {
            const error = `Value must be at most ${rules.max}`;
            onValidationError?.(currentField.id, error);
            return { isValid: false, error };
          }
          break;
      }
    }

    return { isValid: true };
  }, [currentField, responses, onValidationError]);

  // Navigation functions
  const goToNext = useCallback((): boolean => {
    const validation = validateCurrentField();
    if (!validation.isValid) {
      return false;
    }
    
    if (currentIndex < totalSteps - 1) {
      setCurrentIndex(prev => prev + 1);
      return true;
    }
    return false;
  }, [currentIndex, totalSteps, validateCurrentField]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex]);

  const goToStep = useCallback((index: number) => {
    if (index >= 0 && index < totalSteps) {
      setCurrentIndex(index);
    }
  }, [totalSteps]);

  // Reset to first field if fields change
  useEffect(() => {
    if (currentIndex >= totalSteps && totalSteps > 0) {
      setCurrentIndex(totalSteps - 1);
    }
  }, [totalSteps, currentIndex]);

  const state: ConversationalFormState = {
    currentIndex,
    totalSteps,
    currentField,
    progress,
    canGoBack,
    canGoForward,
    isLastStep,
    isFirstStep,
  };

  return {
    state,
    goToNext,
    goToPrevious,
    goToStep,
    validateCurrentField,
  };
};
