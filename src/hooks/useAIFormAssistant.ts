import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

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

interface UsageInfo {
  used: number;
  limit: number;
  remaining: number;
  canGenerate: boolean;
}

export function useAIFormAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedForm, setGeneratedForm] = useState<GeneratedForm | null>(null);
  const [usageInfo, setUsageInfo] = useState<UsageInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { toast } = useToast();

  const checkUsage = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return null;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-form-assistant`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ action: 'check_usage' }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to check usage');
      }

      const usage = await response.json();
      setUsageInfo(usage);
      return usage;
    } catch (err) {
      console.error('Error checking usage:', err);
      return null;
    }
  }, []);

  const incrementUsage = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const currentMonth = new Date().toISOString().slice(0, 7);
      
      // Upsert usage record using raw query since types aren't updated yet
      const { error } = await supabase
        .from('ai_generation_usage' as any)
        .upsert({
          user_id: user.id,
          month_year: currentMonth,
          generation_count: 1,
          last_generation_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,month_year',
        });

      if (error) {
        // If upsert fails, try increment via update
        await supabase
          .from('ai_generation_usage' as any)
          .update({ 
            generation_count: supabase.rpc('increment_ai_usage' as any, { user_id_param: user.id }),
            last_generation_at: new Date().toISOString() 
          })
          .eq('user_id', user.id)
          .eq('month_year', currentMonth);
      }
      
      // Refresh usage info
      await checkUsage();
    } catch (err) {
      console.error('Error incrementing usage:', err);
    }
  }, [checkUsage]);

  const sendMessage = useCallback(async (content: string) => {
    setError(null);
    setIsGenerating(true);

    // Add user message immediately
    const userMessage: Message = { role: 'user', content };
    setMessages(prev => [...prev, userMessage]);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Please sign in to use the AI Form Assistant');
      }

      // Create abort controller for cancellation
      abortControllerRef.current = new AbortController();

      const allMessages = [...messages, userMessage].map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-form-assistant`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ messages: allMessages }),
          signal: abortControllerRef.current.signal,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.code === 'LIMIT_EXCEEDED') {
          setError(errorData.error);
          toast({
            title: "Generation limit reached",
            description: errorData.error,
            variant: "destructive",
          });
          return;
        }
        throw new Error(errorData.error || 'Failed to get AI response');
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let textBuffer = ''; // Buffer for incomplete lines across chunks
      let assistantContent = '';
      let toolCallArguments = '';
      let hasToolCall = false;

      // Add empty assistant message that we'll update
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Accumulate text in buffer
        textBuffer += decoder.decode(value, { stream: true });

        // Process complete lines only
        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          // Handle CRLF
          if (line.endsWith('\r')) line = line.slice(0, -1);

          // Skip empty lines and comments
          if (!line || line.startsWith(':')) continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') continue;
          if (!jsonStr) continue;

          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta;

            // Handle text content
            if (delta?.content) {
              assistantContent += delta.content;
              setMessages(prev => {
                const updated = [...prev];
                if (updated.length > 0 && updated[updated.length - 1].role === 'assistant') {
                  updated[updated.length - 1].content = assistantContent;
                }
                return updated;
              });
            }

            // Handle tool calls
            if (delta?.tool_calls) {
              hasToolCall = true;
              for (const toolCall of delta.tool_calls) {
                if (toolCall.function?.arguments) {
                  toolCallArguments += toolCall.function.arguments;
                  console.log('[AI] Tool call chunk received, total length:', toolCallArguments.length);
                }
              }
            }

            // Check for completed tool call in finish_reason
            if (parsed.choices?.[0]?.finish_reason === 'tool_calls' && toolCallArguments) {
              console.log('[AI] Tool call complete, parsing arguments...');
              try {
                const formData = JSON.parse(toolCallArguments) as GeneratedForm;
                console.log('[AI] Form generated successfully:', formData.title);
                setGeneratedForm(formData);
                
                // Update assistant message to indicate form was generated
                const formSummary = `I've created a ${formData.presentation_mode} form called "${formData.title}" with ${formData.fields.length} fields. You can preview it below and create it when ready!`;
                setMessages(prev => {
                  const updated = [...prev];
                  if (updated.length > 0 && updated[updated.length - 1].role === 'assistant') {
                    updated[updated.length - 1].content = assistantContent || formSummary;
                  }
                  return updated;
                });

                // Increment usage after successful generation
                await incrementUsage();
              } catch (parseErr) {
                console.error('[AI] Failed to parse tool arguments:', parseErr);
                console.error('[AI] Raw arguments:', toolCallArguments.slice(0, 500) + '...');
              }
            }
          } catch (parseErr) {
            // Re-buffer incomplete JSON for next chunk
            textBuffer = line + '\n' + textBuffer;
            break;
          }
        }
      }

      // Final flush: process any remaining complete lines in buffer
      if (textBuffer.trim()) {
        const remainingLines = textBuffer.split('\n');
        for (let line of remainingLines) {
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line || line.startsWith(':')) continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]' || !jsonStr) continue;

          try {
            const parsed = JSON.parse(jsonStr);
            // Handle any final tool call data
            if (parsed.choices?.[0]?.finish_reason === 'tool_calls' && toolCallArguments) {
              console.log('[AI] Processing final tool call from buffer...');
              try {
                const formData = JSON.parse(toolCallArguments) as GeneratedForm;
                console.log('[AI] Form generated successfully:', formData.title);
                setGeneratedForm(formData);

                const formSummary = `I've created a ${formData.presentation_mode} form called "${formData.title}" with ${formData.fields.length} fields. You can preview it below and create it when ready!`;
                setMessages(prev => {
                  const updated = [...prev];
                  if (updated.length > 0 && updated[updated.length - 1].role === 'assistant') {
                    updated[updated.length - 1].content = assistantContent || formSummary;
                  }
                  return updated;
                });

                await incrementUsage();
              } catch (parseErr) {
                console.error('[AI] Failed to parse final tool arguments:', parseErr);
              }
            }
          } catch { /* ignore partial leftovers */ }
        }
      }

    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        console.log('Request was cancelled');
        return;
      }
      
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      
      // Remove the empty assistant message on error
      setMessages(prev => {
        if (prev.length > 0 && prev[prev.length - 1].role === 'assistant' && !prev[prev.length - 1].content) {
          return prev.slice(0, -1);
        }
        return prev;
      });
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  }, [messages, toast, incrementUsage]);

  const resetConversation = useCallback(() => {
    setMessages([]);
    setGeneratedForm(null);
    setError(null);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  const cancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsGenerating(false);
  }, []);

  return {
    messages,
    isGenerating,
    generatedForm,
    usageInfo,
    error,
    sendMessage,
    resetConversation,
    cancelGeneration,
    checkUsage,
    setGeneratedForm,
  };
}
