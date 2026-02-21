import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ConversationalFormView } from '@/components/form-view/ConversationalFormView';
import { ClassicFormView } from '@/components/form-view/ClassicFormView';
import { Form, FormField } from '@/types/form';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface EmbeddedFormViewProps {
  formId: string;
  onSubmitSuccess?: () => void;
  brandColor?: string;
}

export function EmbeddedFormView({ formId, onSubmitSuccess, brandColor }: EmbeddedFormViewProps) {
  const [form, setForm] = useState<Form | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (formId) {
      fetchForm();
    }
  }, [formId]);

  const fetchForm = async () => {
    try {
      // Use the secure public view that excludes owner_id and other sensitive columns
      const { data: formData, error: formError } = await (supabase
        .from as any)('published_forms_public')
        .select('*')
        .eq('id', formId)
        .maybeSingle();

      if (formError) throw formError;
      if (!formData) {
        setError('Form not found or not published');
        setLoading(false);
        return;
      }

      // Fetch fields
      const { data: fieldsData, error: fieldsError } = await supabase
        .from('form_fields')
        .select('*')
        .eq('form_id', formId)
        .order('order_index', { ascending: true });

      if (fieldsError) throw fieldsError;

      // Transform form data
      const background = formData.background as any;
      const layout = formData.layout as any;
      const transformedForm: Form = {
        id: formData.id,
        title: formData.title,
        description: formData.description || undefined,
        owner_id: '', // Not exposed in public view for security
        status: (formData.status as 'draft' | 'published') || 'draft',
        is_public: formData.is_public ?? false,
        accept_responses: formData.accept_responses ?? true,
        primary_color: brandColor || formData.primary_color || '#6366f1',
        secondary_color: formData.secondary_color || '#8b5cf6',
        font_family: formData.font_family || 'Inter',
        thank_you_message: formData.thank_you_message || 'Thank you for your submission!',
        redirect_url: formData.redirect_url || undefined,
        enable_partial_save: formData.enable_partial_save ?? false,
        auto_save_interval: formData.auto_save_interval ?? 30,
        enable_analytics: formData.enable_analytics ?? true,
        created_at: formData.created_at || '',
        updated_at: formData.updated_at || '',
        presentation_mode: (formData.presentation_mode as 'classic' | 'conversational') || 'classic',
        logo_url: formData.logo_url || undefined,
        background: background ? {
          type: background.type || 'color',
          value: background.value || '#ffffff',
          position: background.position,
          size: background.size,
          opacity: background.opacity,
        } : undefined,
        layout: layout ? {
          columns: layout.columns || 4,
          grid_gap: layout.grid_gap || 'md',
          responsive: layout.responsive ?? true,
        } : undefined,
      };

      // Transform fields
      const transformedFields: FormField[] = (fieldsData || []).map((field: any) => ({
        id: field.id,
        form_id: field.form_id,
        type: field.field_type || field.type || 'text',
        label: field.label,
        description: field.description || undefined,
        placeholder: field.placeholder || undefined,
        required: field.required || false,
        order_index: field.order_index || 0,
        options: field.options,
        validation: field.validation,
        settings: field.settings,
        styling: field.styling,
        calculations: field.calculations,
        conditional_logic: field.conditional_logic,
        width: field.width || 'full',
      }));

      setForm(transformedForm);
      setFields(transformedFields);
    } catch (err: any) {
      console.error('Error fetching form:', err);
      setError(err.message || 'Failed to load form');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (fieldId: string, value: any) => {
    setResponses(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async () => {
    if (!form) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('form_responses')
        .insert({
          form_id: form.id,
          data: responses,
          metadata: {
            submitted_via: 'funnel',
            user_agent: navigator.userAgent,
          },
        });

      if (error) throw error;

      setIsSubmitted(true);
      toast.success('Form submitted successfully!');
      
      // Call the callback after a brief delay to show success state
      if (onSubmitSuccess) {
        setTimeout(() => {
          onSubmitSuccess();
        }, 1500);
      }
    } catch (err: any) {
      console.error('Error submitting form:', err);
      toast.error('Failed to submit form');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resolveRecall = (text: string | undefined) => {
    if (!text) return '';
    // Simple recall resolution - replace {{field_id}} with response values
    return text.replace(/\{\{([^}]+)\}\}/g, (match, fieldId) => {
      return responses[fieldId] || match;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">{error || 'Form not found'}</p>
      </div>
    );
  }

  if (fields.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">This form has no fields</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {form.presentation_mode === 'conversational' ? (
        <ConversationalFormView
          form={form}
          fields={fields}
          responses={responses}
          onChange={handleChange}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          isSubmitted={isSubmitted}
          isEmbedMode={true}
          resolveRecall={resolveRecall}
        />
      ) : (
        <ClassicFormView
          form={form}
          fields={fields}
          responses={responses}
          onChange={handleChange}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          isSubmitted={isSubmitted}
          resolveRecall={resolveRecall}
          onSubmitSuccess={onSubmitSuccess}
        />
      )}
    </div>
  );
}
