import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, RefreshCw, Workflow, Crown } from 'lucide-react';
import { useAIAssistant } from '@/hooks/useAIAssistant';
import { AIFormChat } from './AIFormChat';
import { GeneratedFunnelPreview } from './GeneratedFunnelPreview';
import { useFunnels } from '@/hooks/useFunnels';
import { useToast } from '@/hooks/use-toast';
import type { GeneratedFunnel } from '@/types/aiGeneration';
import type { LandingPageSection } from '@/types/funnel';

interface AIFunnelAssistantModalProps {
  open: boolean;
  onClose: () => void;
}

// Funnel-specific starter prompts
const FUNNEL_STARTER_PROMPTS = [
  "Create a lead capture funnel for a free ebook download",
  "Build a sales funnel for an online course",
  "Design a webinar registration funnel with thank you page",
  "Create a simple email signup funnel with social proof",
];

export function AIFunnelAssistantModal({ open, onClose }: AIFunnelAssistantModalProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { createFunnel } = useFunnels();
  
  const {
    messages,
    isGenerating,
    generatedFunnel,
    usageInfo,
    error,
    sendMessage,
    resetConversation,
    checkUsage,
    setGeneratedFunnel,
  } = useAIAssistant({ mode: 'funnel' });

  useEffect(() => {
    if (open) {
      checkUsage();
    }
  }, [open, checkUsage]);

  const handleClose = () => {
    resetConversation();
    onClose();
  };

  const handleCreateFunnel = async () => {
    if (!generatedFunnel) return;
    
    try {
      // Create the funnel
      const funnel = await createFunnel(
        generatedFunnel.name,
        generatedFunnel.description
      );
      
      if (!funnel) {
        throw new Error('Failed to create funnel');
      }

      // Navigate to the funnel builder
      // The steps will be created with the AI-generated data as URL params
      const funnelDataParam = encodeURIComponent(JSON.stringify(generatedFunnel));
      navigate(`/funnels/${funnel.id}?ai_funnel=${funnelDataParam}`);
      
      toast({
        title: "Funnel created!",
        description: `"${generatedFunnel.name}" has been created. Now let's add the steps.`,
      });
      
      handleClose();
    } catch (err) {
      console.error('Error creating funnel:', err);
      toast({
        title: "Error",
        description: "Failed to create funnel. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getUsageText = () => {
    if (!usageInfo) return null;
    if (usageInfo.limit === -1) return 'Unlimited generations';
    return `${usageInfo.remaining} of ${usageInfo.limit} generations remaining this month`;
  };

  // Override the message to prepend funnel context
  const handleSendMessage = (content: string) => {
    // Add context hint for funnel generation
    const contextualContent = messages.length === 0 
      ? `I want to create a marketing funnel: ${content}`
      : content;
    sendMessage(contextualContent);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="max-w-2xl h-[80vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Workflow className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-lg flex items-center gap-2">
                  AI Funnel Assistant
                  <Sparkles className="h-4 w-4 text-primary" />
                </DialogTitle>
                <p className="text-sm text-muted-foreground">
                  Describe the funnel you need and I'll design it for you
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {usageInfo && (
                <Badge 
                  variant={usageInfo.canGenerate ? "secondary" : "destructive"} 
                  className="text-xs"
                >
                  {getUsageText()}
                </Badge>
              )}
              {messages.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetConversation}
                  className="text-muted-foreground"
                >
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Reset
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Limit Exhausted Upgrade Prompt */}
          {usageInfo && !usageInfo.canGenerate && (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Crown className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Monthly Limit Reached</h3>
                <p className="text-muted-foreground mb-6">
                  You've used all your AI generations for this month. Upgrade your plan to get more generations and unlock additional features.
                </p>
                <Button 
                  onClick={() => {
                    handleClose();
                    navigate('/billing');
                  }}
                  className="bg-gradient-primary text-white"
                >
                  <Crown className="h-4 w-4 mr-2" />
                  Upgrade Plan
                </Button>
              </div>
            </div>
          )}

          {/* Chat Area - only show when can generate */}
          {(!usageInfo || usageInfo.canGenerate) && (
            <div className="flex-1 overflow-y-auto">
              <AIFormChat
                messages={messages}
                isGenerating={isGenerating}
                onSendMessage={handleSendMessage}
                disabled={!usageInfo?.canGenerate}
                error={error}
                hasGeneratedForm={!!generatedFunnel}
                starterPrompts={FUNNEL_STARTER_PROMPTS}
              />
            </div>
          )}

          {/* Generated Funnel Preview */}
          {generatedFunnel && (
            <div className="border-t p-4 flex-shrink-0 bg-muted/30">
              <GeneratedFunnelPreview
                funnel={generatedFunnel}
                onCreateFunnel={handleCreateFunnel}
                onDismiss={() => setGeneratedFunnel(null)}
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
