import { useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, RefreshCw, Crown } from 'lucide-react';
import { useAIFormAssistant } from '@/hooks/useAIFormAssistant';
import { AIFormChat } from './AIFormChat';
import { GeneratedFormPreview } from './GeneratedFormPreview';
import { useNavigate } from 'react-router-dom';

interface AIFormAssistantModalProps {
  open: boolean;
  onClose: () => void;
}

export function AIFormAssistantModal({ open, onClose }: AIFormAssistantModalProps) {
  const navigate = useNavigate();
  const {
    messages,
    isGenerating,
    generatedForm,
    usageInfo,
    error,
    sendMessage,
    resetConversation,
    checkUsage,
    setGeneratedForm,
  } = useAIFormAssistant();

  // Check usage when modal opens
  useEffect(() => {
    if (open) {
      checkUsage();
    }
  }, [open, checkUsage]);

  const handleClose = () => {
    resetConversation();
    onClose();
  };

  const handleCreateForm = () => {
    if (!generatedForm) return;
    
    // Navigate to form builder with AI form data
    const formDataParam = encodeURIComponent(JSON.stringify(generatedForm));
    navigate(`/forms/new?ai_form=${formDataParam}`);
    handleClose();
  };

  const getUsageText = () => {
    if (!usageInfo) return null;
    if (usageInfo.limit === -1) return 'Unlimited generations';
    return `${usageInfo.remaining} of ${usageInfo.limit} generations remaining this month`;
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="max-w-2xl h-[80vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-lg">AI Form Assistant</DialogTitle>
                <p className="text-sm text-muted-foreground">
                  Describe the form you need and I'll create it for you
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
                onSendMessage={sendMessage}
                disabled={!usageInfo?.canGenerate}
                error={error}
                hasGeneratedForm={!!generatedForm}
              />
            </div>
          )}

          {/* Generated Form Preview */}
          {generatedForm && (
            <div className="border-t p-4 flex-shrink-0 bg-muted/30">
              <GeneratedFormPreview
                form={generatedForm}
                onCreateForm={handleCreateForm}
                onDismiss={() => setGeneratedForm(null)}
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
