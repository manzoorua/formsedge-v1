import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useFunnelBuilder } from '@/hooks/useFunnels';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  Save,
  Eye,
  Workflow,
  Settings,
  Plus,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { FunnelStepSequencer } from '@/components/funnel-builder/FunnelStepSequencer';
import { FunnelStepEditor } from '@/components/funnel-builder/FunnelStepEditor';
import { FunnelSettingsPanel } from '@/components/funnel-builder/FunnelSettingsPanel';
import { AddStepDialog } from '@/components/funnel-builder/AddStepDialog';
import type { FunnelStep, FunnelStepType } from '@/types/funnel';
import type { Form } from '@/types/form';

const FunnelBuilder = () => {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const { funnel, loading, saving, addStep, updateStep, deleteStep, reorderSteps, publishFunnel, updateFunnelSettings } = useFunnelBuilder(id);
  
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('steps');
  const [addStepDialogOpen, setAddStepDialogOpen] = useState(false);
  const [funnelName, setFunnelName] = useState('');
  const [forms, setForms] = useState<Form[]>([]);

  useEffect(() => {
    if (funnel) {
      setFunnelName(funnel.name);
      if (funnel.steps.length > 0 && !selectedStepId) {
        setSelectedStepId(funnel.steps[0].id);
      }
    }
  }, [funnel, selectedStepId]);

  // Fetch user's forms for form step selection
  useEffect(() => {
    const fetchForms = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('forms')
        .select('id, title, status')
        .eq('owner_id', user.id)
        .eq('status', 'published');
      if (data) setForms(data as Form[]);
    };
    fetchForms();
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!funnel) {
    return <Navigate to="/funnels" replace />;
  }

  const selectedStep = funnel.steps.find(s => s.id === selectedStepId);

  const handleAddStep = async (stepType: FunnelStepType, name: string) => {
    const newStep = await addStep({
      name,
      step_type: stepType,
      step_config: getDefaultConfigForType(stepType),
      order_index: funnel.steps.length
    });
    
    if (newStep) {
      setSelectedStepId(newStep.id);
      setAddStepDialogOpen(false);
    }
  };

  const getDefaultConfigForType = (type: FunnelStepType): FunnelStep['step_config'] => {
    switch (type) {
      case 'landing_page':
        return {
          sections: [{
            id: crypto.randomUUID(),
            type: 'hero' as const,
            order_index: 0,
            config: {
              headline: 'Your Compelling Headline',
              subheadline: 'A brief description of your offer',
              buttonText: 'Get Started',
              alignment: 'center' as const
            }
          }]
        };
      case 'form':
        return { formId: '' };
      case 'thank_you':
        return {
          headline: 'Thank You!',
          message: 'We appreciate your submission.',
          showSocialShare: false
        };
      case 'redirect':
        return { redirectUrl: '', passParams: true };
      case 'booking':
        return { calendarUrl: '', bookingProvider: 'calendly' as const };
      default:
        return {};
    }
  };

  const handleStepUpdate = async (stepId: string, config: any) => {
    await updateStep(stepId, { step_config: config });
  };

  const handleReorder = async (reordered: FunnelStep[]) => {
    await reorderSteps(reordered);
  };

  const handlePublish = async () => {
    await publishFunnel();
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--gradient-canvas)' }}>
      {/* Header */}
      <header className="shrink-0 backdrop-blur-sm border-b border-border/70" style={{ background: 'var(--gradient-canvas-header)', boxShadow: 'var(--shadow-canvas-header)' }}>
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild className="font-medium">
              <Link to="/funnels">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Funnels
              </Link>
            </Button>
            <div className="h-6 w-px bg-border/70" />
            <div className="flex items-center space-x-2">
              <Workflow className="h-5 w-5 text-primary" />
              <Input
                value={funnelName}
                onChange={(e) => setFunnelName(e.target.value)}
                onBlur={() => {
                  if (funnelName !== funnel.name) {
                    updateFunnelSettings({ seoTitle: funnelName });
                    supabase.from('funnels' as any).update({ name: funnelName }).eq('id', funnel.id);
                  }
                }}
                className="border-0 bg-transparent font-bold text-lg h-8 w-auto focus-visible:ring-0 px-1 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text"
              />
            </div>
            <Badge 
              variant={funnel.status === 'published' ? 'default' : 'secondary'} 
              className="capitalize font-semibold border border-border/50"
            >
              {funnel.status}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2">
            {saving && (
              <div className="flex items-center text-muted-foreground text-sm font-medium">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Saving...
              </div>
            )}
            <ThemeToggle />
            {funnel.status === 'published' && (
              <Button variant="outline" size="sm" asChild className="border-border/70 font-medium">
                <a href={`/funnel/${funnel.slug}`} target="_blank" rel="noopener noreferrer">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </a>
              </Button>
            )}
            <Button 
              onClick={handlePublish}
              disabled={saving || funnel.steps.length === 0}
              className="bg-gradient-primary text-white font-semibold"
              size="sm"
            >
              {funnel.status === 'published' ? (
                <>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Update
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Publish
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Step Sequencer */}
        <div 
          className="w-72 border-r border-border/70 flex flex-col relative"
          style={{ 
            background: 'var(--gradient-sidebar-right)',
            boxShadow: 'var(--shadow-sidebar-border), var(--shadow-sidebar-deep)'
          }}
        >
          {/* Pattern overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-30" style={{ background: 'var(--gradient-sidebar-pattern)' }} />
          
          <div className="relative z-10 p-4 border-b border-border/70 flex items-center justify-between backdrop-blur-sm">
            <h3 className="font-bold text-sm bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Funnel Steps</h3>
            <Button size="sm" variant="outline" onClick={() => setAddStepDialogOpen(true)} className="bg-background/50 hover:bg-background/80 border-border/70 font-medium">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="relative z-10 flex-1 overflow-auto p-4">
            <FunnelStepSequencer
              steps={funnel.steps}
              selectedStepId={selectedStepId}
              onSelectStep={setSelectedStepId}
              onReorder={handleReorder}
              onDeleteStep={deleteStep}
            />
          </div>
        </div>

        {/* Center/Right - Editor */}
        <div className="flex-1 flex flex-col overflow-hidden relative" style={{ background: 'var(--gradient-canvas)' }}>
          {/* Canvas pattern */}
          <div className="absolute inset-0 pointer-events-none opacity-20" style={{ background: 'var(--gradient-canvas-pattern)' }} />
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col relative z-10">
            <div className="border-b border-border/70 px-4 backdrop-blur-sm" style={{ background: 'var(--gradient-canvas-header)' }}>
              <TabsList className="h-12 bg-transparent">
                <TabsTrigger value="steps" className="data-[state=active]:bg-background/80 data-[state=active]:shadow-sm data-[state=active]:border-b-2 data-[state=active]:border-b-primary font-semibold">Step Editor</TabsTrigger>
                <TabsTrigger value="settings" className="data-[state=active]:bg-background/80 data-[state=active]:shadow-sm data-[state=active]:border-b-2 data-[state=active]:border-b-primary font-semibold">
                  <Settings className="h-4 w-4 mr-2" />
                  Funnel Settings
                </TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="steps" className="flex-1 overflow-auto m-0 p-0">
              {selectedStep ? (
                <FunnelStepEditor
                  step={selectedStep}
                  forms={forms}
                  funnelId={id!}
                  onUpdate={(config) => handleStepUpdate(selectedStep.id, config)}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Workflow className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="font-medium">Select a step to edit or add a new step</p>
                    <Button 
                      variant="outline" 
                      className="mt-4 border-border/70 font-medium"
                      onClick={() => setAddStepDialogOpen(true)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Step
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="settings" className="flex-1 overflow-auto m-0">
              <FunnelSettingsPanel
                settings={funnel.settings}
                onUpdate={updateFunnelSettings}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <AddStepDialog
        open={addStepDialogOpen}
        onOpenChange={setAddStepDialogOpen}
        onAddStep={handleAddStep}
      />
    </div>
  );
};

export default FunnelBuilder;