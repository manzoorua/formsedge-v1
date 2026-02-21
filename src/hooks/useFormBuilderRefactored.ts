import { useEffect, useCallback, useRef } from 'react';
import { useFormBuilderStore } from '../stores/formBuilderStore';
import { useAuth } from '../contexts/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { useAutoSave } from './useAutoSave';
import { useFormRealtimeSync } from './useFormRealtimeSync';
import { formLockService } from '@/services/formLockService';
import { tabCoordinationService } from '@/services/tabCoordinationService';
import { toast } from 'sonner';
import { supabase } from '../integrations/supabase/client';

interface UseFormBuilderReturn {
  // Data
  form: any;
  fields: any[];
  isLoading: boolean;
  error: Error | null;
  
  // UI State
  selectedFieldId: string | null;
  activeView: 'fields' | 'settings';
  showPreview: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  // lastSaved: Date | null; // Not implemented yet
  
  // Actions
  setForm: (form: any) => void;
  updateFormSmart: (form: any) => void;
  addField: (field: any) => void;
  updateField: (fieldId: string, updates: any) => void;
  deleteField: (fieldId: string) => void;
  duplicateField: (fieldId: string) => void;
  reorderFields: (oldIndex: number, newIndex: number) => void;
  setSelectedField: (id: string | null) => void;
  setActiveView: (view: 'fields' | 'settings') => void;
  setShowPreview: (show: boolean) => void;
  saveForm: () => Promise<void>;
  saveNow: () => Promise<void>;
  
  // Collaboration features
  getActiveCollaborators: () => any[];
  isRealtimeConnected: boolean;
  lockService: typeof formLockService;
}

// Helper function to check if string is a valid UUID
const isValidUUID = (str: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

export const useFormBuilderRefactored = (formId?: string): UseFormBuilderReturn => {
  const { user } = useAuth();
  const store = useFormBuilderStore();
  const [searchParams] = useSearchParams();
  
  // Initialization guards to prevent race conditions
  const isInitializedRef = useRef(false);
  const isLoadingRef = useRef(false);
  const currentFormIdRef = useRef<string | undefined>(undefined);

  const {
    form,
    fields,
    isLoading,
    isSaving,
    error,
    loadForm,
    resetStore,
    saveForm: saveFormToStore,
    hasUnsavedChanges,
    // lastSaved, // Not available in store yet
    selectedFieldId,
    activeView,
    showPreview,
    setForm,
    updateFormSmart,
    addField,
    updateField,
    deleteField,
    duplicateField,
    reorderFields,
    setSelectedFieldId,
    setActiveView,
    setShowPreview
  } = store;

  // Setup realtime synchronization
  const { updateTimestamp, getActiveCollaborators, isRealtimeConnected } = useFormRealtimeSync(
    formId === 'new' ? null : formId,
    !!user && formId !== 'new'
  );

  // Enhanced save function with realtime coordination
  const saveForm = useCallback(async () => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }
    
    updateTimestamp(); // Mark that we're making a change
    const result = await saveFormToStore(user.id);
    
    return result;
  }, [user?.id, saveFormToStore, updateTimestamp]);

  // Auto-save functionality with conflict detection
  const { saveNow, updateKnownVersion } = useAutoSave({
    interval: 30000, // 30 seconds
    hasUnsavedChanges: hasUnsavedChanges,
    onSave: saveForm,
    enabled: true, // Re-enabled with enhanced conflict detection
    formId: formId === 'new' ? undefined : formId,
  });

  // Load form when component mounts or formId changes
  useEffect(() => {
    const initializeForm = async () => {
      if (!user?.id) return;
      
      // Guard: Wait for formId to be resolved
      if (!formId) {
        return;
      }

      // Guard: Prevent concurrent loads
      if (isLoadingRef.current) {
        console.log('Already loading, skipping...');
        return;
      }

      // Guard: Skip if already initialized for this formId
      if (isInitializedRef.current && currentFormIdRef.current === formId) {
        console.log('Already initialized for this formId, skipping...');
        return;
      }

      isLoadingRef.current = true;

      try {
        // Only reset if switching to a different form
        if (currentFormIdRef.current !== formId) {
          resetStore();
          currentFormIdRef.current = formId;
        }
        
        if (formId === 'new') {
          // Check for AI-generated form in URL params FIRST
          const aiFormParam = searchParams.get('ai_form');
          const templateId = searchParams.get('template');
          
          if (aiFormParam) {
            // Apply AI-generated form data
            try {
              const aiFormData = JSON.parse(decodeURIComponent(aiFormParam));
              await applyAIGeneratedForm(aiFormData);
            } catch (err) {
              console.error('Error parsing AI form data:', err);
              toast.error('Failed to load AI-generated form. Creating blank form.');
              store.createDefaultForm(user.id);
            }
          } else if (templateId) {
            // Apply template directly (creates form + fields)
            await applyTemplate(templateId);
          } else {
            // No template - create blank form
            store.createDefaultForm(user.id);
          }
          isInitializedRef.current = true;
        } else if (isValidUUID(formId)) {
          // Only load existing forms when the ID is a valid UUID
          await loadForm(formId, user.id);
          isInitializedRef.current = true;
          
          // Set active form for tab coordination
          tabCoordinationService.setActiveForm(formId);
          
          // Try to acquire edit lock for multi-instance coordination
          const lockResult = await formLockService.acquireLock(formId);
          if (!lockResult.success && lockResult.conflictingLock) {
            console.warn('Form is being edited by another user:', lockResult.conflictingLock);
          }
        } else {
          // Invalid formId string (not a valid UUID)
          console.warn('Invalid formId, not a valid UUID:', formId);
          toast.error('Invalid form ID. Please check the URL.');
        }
      } catch (error) {
        console.error('Error initializing form:', error);
        isInitializedRef.current = false;
      } finally {
        isLoadingRef.current = false;
      }
    };

    initializeForm();
    
    // Cleanup function
    return () => {
      if (formId && formId !== 'new') {
        formLockService.releaseLock(formId);
      }
      // Reset initialization state when unmounting or formId changes
      if (currentFormIdRef.current !== formId) {
        isInitializedRef.current = false;
      }
    };
  }, [formId, user?.id]); // Removed unstable dependencies: loadForm, resetStore, searchParams

  // Apply template function
  const applyTemplate = async (templateId: string) => {
    try {
      // First get the template
      const { data: template, error: templateError } = await (supabase.from as any)('form_templates')
        .select('*')
        .eq('id', templateId)
        .single();

      if (templateError) throw templateError;
      if (!template) throw new Error('Template not found');

      // Create form with template data
      const rawTemplate = template as any;
      const templateData = rawTemplate.template_data as any;
      // Ensure url_params_config is always an array
      const rawUrlParams = templateData?.url_params_config;
      const normalizedUrlParams = Array.isArray(rawUrlParams) ? rawUrlParams : [];
      const formData = {
        title: `${rawTemplate.title} (Copy)`,
        description: rawTemplate.description,
        owner_id: user?.id,
        status: 'draft' as const,
        url_params_config: normalizedUrlParams.length > 0 ? normalizedUrlParams : undefined,
      };

      const { data: newForm, error: formError } = await supabase
        .from('forms')
        .insert(formData)
        .select()
        .single();

      if (formError) throw formError;

      // Normalize form data and set in store
      const normalizedForm = {
        ...newForm,
        layout: typeof newForm.layout === 'object' && newForm.layout !== null ? 
          newForm.layout : {
            columns: 1,
            grid_gap: 'md',
            responsive: true,
          },
      } as any;
      setForm(normalizedForm);

      // Insert template fields if they exist
      if (templateData && templateData.fields && templateData.fields.length > 0) {
        // Validate and map template fields using explicit field mapping
        const fieldsToInsert = templateData.fields.map((field: any, index: number) => {
          // Validate required fields
          if (!field.type) {
            console.error('Template field missing required type:', field);
            throw new Error(`Template field at index ${index} is missing required 'type' property`);
          }
          if (!field.label) {
            console.error('Template field missing required label:', field);
            throw new Error(`Template field at index ${index} is missing required 'label' property`);
          }

          // Explicit field mapping - only include known, valid database columns
          return {
            form_id: newForm.id,
            field_type: field.type, // Database column is field_type, not type
            label: field.label,
            ref: field.ref || null,
            description: field.description || null,
            placeholder: field.placeholder || null,
            required: Boolean(field.required),
            order_index: index,
            width: (field.width === 'full' || field.width === 'half' || field.width === 'quarter') ? field.width : 'full',
            options: Array.isArray(field.options) ? field.options : null,
            validation_rules: field.validation_rules && typeof field.validation_rules === 'object' ? field.validation_rules : null,
            conditional_logic: field.conditional_logic && typeof field.conditional_logic === 'object' ? field.conditional_logic : null,
            calculations: field.calculations && typeof field.calculations === 'object' ? field.calculations : null,
            styling: field.styling && typeof field.styling === 'object' ? field.styling : null,
          };
        });

        console.log('Inserting template fields:', fieldsToInsert);

        const { data: insertedFields, error: fieldsError } = await supabase
          .from('form_fields')
          .insert(fieldsToInsert)
          .select();

        if (fieldsError) {
          console.error('Field insertion error:', fieldsError);
          throw fieldsError;
        }

        // Normalize field data and set in store - map field_type to type
        if (insertedFields) {
          const normalizedFields = insertedFields.map((field: any) => ({
            ...field,
            type: field.field_type, // Map database field_type to app type
            width: (field.width === 'full' || field.width === 'half' || field.width === 'quarter') ? 
              field.width : 'full',
            options: Array.isArray(field.options) ? field.options : undefined,
          })) as any;
          store.setFields(normalizedFields);
        }
      }

      toast.success('Template applied successfully!');
    } catch (error) {
      console.error('Error applying template:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Failed to apply template: ${errorMessage}. Creating blank form instead.`);
      store.createDefaultForm(user?.id);
    }
  };

  // Apply AI-generated form function
  const applyAIGeneratedForm = async (aiFormData: {
    title: string;
    description?: string;
    presentation_mode?: 'classic' | 'conversational';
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
  }) => {
    try {
      // Create form with AI-generated data including all settings
      const formData = {
        title: aiFormData.title || 'AI Generated Form',
        description: aiFormData.description || '',
        owner_id: user?.id,
        status: 'draft' as const,
        
        // Presentation & Layout
        presentation_mode: aiFormData.presentation_mode || 'classic',
        layout: aiFormData.layout || { columns: 1, grid_gap: 'gap-4', responsive: true },
        
        // Design
        primary_color: aiFormData.primary_color || '#3b82f6',
        secondary_color: aiFormData.secondary_color || null,
        font_family: aiFormData.font_family || 'Inter',
        logo_url: aiFormData.logo_url || null,
        background: aiFormData.background || null,
        
        // Response Settings
        thank_you_message: aiFormData.thank_you_message || 'Thank you for your submission!',
        redirect_url: aiFormData.redirect_url || null,
        enable_partial_save: aiFormData.enable_partial_save ?? false,
        
        // URL Parameters - ensure it's an array
        url_params_config: Array.isArray(aiFormData.url_params_config) && aiFormData.url_params_config.length > 0 
          ? aiFormData.url_params_config 
          : null,
      };

      const { data: newForm, error: formError } = await supabase
        .from('forms')
        .insert(formData)
        .select()
        .single();

      if (formError) throw formError;

      // Normalize form data and set in store
      const normalizedForm = {
        ...newForm,
        layout: typeof newForm.layout === 'object' && newForm.layout !== null ? 
          newForm.layout : {
            columns: 1,
            grid_gap: 'md',
            responsive: true,
          },
      } as any;
      setForm(normalizedForm);

      // Insert AI-generated fields if they exist
      if (aiFormData.fields && aiFormData.fields.length > 0) {
        const fieldsToInsert = aiFormData.fields.map((field, index) => ({
          form_id: newForm.id,
          field_type: field.type, // Database column is field_type, not type
          label: field.label,
          description: field.description || null,
          placeholder: field.placeholder || null,
          required: Boolean(field.required),
          order_index: index,
          width: field.width || 'full',
          ref: field.ref || null,
          options: field.options ? (
            typeof field.options === 'object' && !Array.isArray(field.options) 
              ? field.options  // Matrix config
              : field.options  // String array
          ) : null,
          validation_rules: field.validation_rules || null,
          calculations: field.calculations || null,
        }));

        console.log('Inserting AI-generated fields:', fieldsToInsert);

        const { data: insertedFields, error: fieldsError } = await supabase
          .from('form_fields')
          .insert(fieldsToInsert as any)
          .select();

        if (fieldsError) {
          console.error('Field insertion error:', fieldsError);
          throw fieldsError;
        }

        // Normalize field data and set in store
        if (insertedFields) {
          // Build ref to ID mapping for logic_conditions resolution
          const refToIdMap = new Map<string, string>();
          insertedFields.forEach((f, idx) => {
            const aiField = aiFormData.fields[idx];
            if (aiField.ref) refToIdMap.set(aiField.ref, f.id);
          });

          // Update fields that have logic_conditions to resolve fieldRef -> fieldId
          const fieldsWithLogic = aiFormData.fields
            .map((aiField, i) => ({ aiField, dbField: insertedFields[i] }))
            .filter(({ aiField }) => aiField.logic_conditions?.conditions && aiField.logic_conditions.conditions.length > 0);

          for (const { aiField, dbField } of fieldsWithLogic) {
            const resolvedConditions = aiField.logic_conditions!.conditions.map(c => ({
              id: crypto.randomUUID(),
              fieldId: refToIdMap.get(c.fieldRef) || c.fieldRef,
              operator: c.operator,
              value: c.value || '',
              logicOperator: c.logicOperator
            }));

            await supabase
              .from('form_fields')
              .update({
                logic_conditions: {
                  action: aiField.logic_conditions!.action,
                  conditions: resolvedConditions
                }
              })
              .eq('id', dbField.id);
          }

          const normalizedFields = insertedFields.map((field: any) => ({
            ...field,
            type: field.field_type, // Map database field_type to app type
            width: (field.width === 'full' || field.width === 'half' || field.width === 'quarter') ? 
              field.width : 'full',
            options: Array.isArray(field.options) ? field.options : undefined,
          })) as any;
          store.setFields(normalizedFields);
        }
      }

      toast.success('AI-generated form created successfully!');
    } catch (error) {
      console.error('Error creating AI-generated form:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Failed to create AI-generated form: ${errorMessage}. Creating blank form instead.`);
      store.createDefaultForm(user?.id);
    }
  };

  return {
    // Data
    form,
    fields,
    isLoading,
    error,
    
    // UI State
    selectedFieldId,
    activeView,
    showPreview,
    isSaving,
    hasUnsavedChanges,
    // lastSaved, // Not available yet
    
    // Actions
    setForm,
    updateFormSmart,
    addField,
    updateField,
    deleteField,
    duplicateField,
    reorderFields,
    setSelectedField: setSelectedFieldId,
    setActiveView,
    setShowPreview,
    saveForm,
    saveNow: async () => {
      await saveForm();
      toast.success("Form saved successfully");
    },
    
    // Additional collaboration features
    getActiveCollaborators,
    isRealtimeConnected,
    
    // Lock service access
    lockService: formLockService
  };
};