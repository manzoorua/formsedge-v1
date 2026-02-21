import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Message, UsageInfo, GeneratedForm, GeneratedFunnel } from '@/types/aiGeneration';

type AssistantMode = 'form' | 'funnel';

interface UseAIAssistantOptions {
  mode: AssistantMode;
}

export function useAIAssistant({ mode }: UseAIAssistantOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedForm, setGeneratedForm] = useState<GeneratedForm | null>(null);
  const [generatedFunnel, setGeneratedFunnel] = useState<GeneratedFunnel | null>(null);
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
      
      await supabase
        .from('ai_generation_usage' as any)
        .upsert({
          user_id: user.id,
          month_year: currentMonth,
          generation_count: 1,
          last_generation_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,month_year',
        });
      
      await checkUsage();
    } catch (err) {
      console.error('Error incrementing usage:', err);
    }
  }, [checkUsage]);

  const sendMessage = useCallback(async (content: string) => {
    setError(null);
    setIsGenerating(true);

    const userMessage: Message = { role: 'user', content };
    setMessages(prev => [...prev, userMessage]);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Please sign in to use the AI Assistant');
      }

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
          body: JSON.stringify({ messages: allMessages, mode }),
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

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let textBuffer = '';
      let assistantContent = '';
      let toolCallArguments = '';
      let toolCallName = '';

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line || line.startsWith(':')) continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') continue;
          if (!jsonStr) continue;

          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta;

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

            if (delta?.tool_calls) {
              for (const toolCall of delta.tool_calls) {
                if (toolCall.function?.name) {
                  toolCallName = toolCall.function.name;
                }
                if (toolCall.function?.arguments) {
                  toolCallArguments += toolCall.function.arguments;
                }
              }
            }

            if (parsed.choices?.[0]?.finish_reason === 'tool_calls' && toolCallArguments) {
              console.log('[AI] Tool call complete:', toolCallName);
              try {
                if (toolCallName === 'generate_form') {
                  const formData = JSON.parse(toolCallArguments) as GeneratedForm;
                  console.log('[AI] Form generated:', formData.title);
                  setGeneratedForm(formData);
                  
                  const formSummary = `I've created a ${formData.presentation_mode} form called "${formData.title}" with ${formData.fields.length} fields. You can preview it below and create it when ready!`;
                  setMessages(prev => {
                    const updated = [...prev];
                    if (updated.length > 0 && updated[updated.length - 1].role === 'assistant') {
                      updated[updated.length - 1].content = assistantContent || formSummary;
                    }
                    return updated;
                  });
                } else if (toolCallName === 'generate_funnel') {
                  const funnelData = JSON.parse(toolCallArguments) as GeneratedFunnel;
                  console.log('[AI] Funnel generated:', funnelData.name);
                  setGeneratedFunnel(funnelData);
                  
                  const funnelSummary = `I've designed a funnel called "${funnelData.name}" with ${funnelData.steps.length} steps. You can preview it below and create it when ready!`;
                  setMessages(prev => {
                    const updated = [...prev];
                    if (updated.length > 0 && updated[updated.length - 1].role === 'assistant') {
                      updated[updated.length - 1].content = assistantContent || funnelSummary;
                    }
                    return updated;
                  });
                }

                await incrementUsage();
              } catch (parseErr) {
                console.error('[AI] Failed to parse tool arguments:', parseErr);
              }
            }
          } catch (parseErr) {
            textBuffer = line + '\n' + textBuffer;
            break;
          }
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
  }, [messages, mode, toast, incrementUsage]);

  const resetConversation = useCallback(() => {
    setMessages([]);
    setGeneratedForm(null);
    setGeneratedFunnel(null);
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
    generatedFunnel,
    usageInfo,
    error,
    sendMessage,
    resetConversation,
    cancelGeneration,
    checkUsage,
    setGeneratedForm,
    setGeneratedFunnel,
  };
}
