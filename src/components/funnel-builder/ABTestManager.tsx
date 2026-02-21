import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { 
  FlaskConical, 
  Play, 
  Pause, 
  Square, 
  Trash2, 
  Plus,
  BarChart3,
  Trophy,
  Copy
} from 'lucide-react';
import { useABTesting, ABTest, ABVariant, VariantStats } from '@/hooks/useABTesting';
import { FunnelStep, FunnelStepConfig } from '@/types/funnel';

interface ABTestManagerProps {
  funnelId: string;
  step: FunnelStep;
  onApplyVariant?: (config: FunnelStepConfig) => void;
}

export function ABTestManager({ funnelId, step, onApplyVariant }: ABTestManagerProps) {
  const {
    tests,
    variants,
    loading,
    saving,
    createTest,
    startTest,
    pauseTest,
    endTest,
    deleteTest,
    fetchVariants,
    updateVariant,
    addVariant,
    deleteVariant,
    getVariantStats
  } = useABTesting(funnelId, step.id);

  const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);
  const [variantStats, setVariantStats] = useState<VariantStats[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newTestName, setNewTestName] = useState('');

  const currentTest = tests.find(t => t.step_id === step.id);

  useEffect(() => {
    if (currentTest) {
      setSelectedTest(currentTest);
      fetchVariants(currentTest.id);
      loadStats(currentTest.id);
    }
  }, [currentTest?.id]);

  const loadStats = async (testId: string) => {
    const stats = await getVariantStats(testId);
    setVariantStats(stats);
  };

  const handleCreateTest = async () => {
    if (!newTestName.trim()) return;
    
    const test = await createTest(step.id, newTestName, step.step_config);
    if (test) {
      setSelectedTest(test);
      setShowCreateDialog(false);
      setNewTestName('');
    }
  };

  const handleUpdateTrafficSplit = async (variantId: string, percentage: number) => {
    // Ensure percentages sum to 100
    const otherVariants = variants.filter(v => v.id !== variantId);
    const remaining = 100 - percentage;
    const perOther = Math.floor(remaining / otherVariants.length);
    
    await updateVariant(variantId, { traffic_percentage: percentage });
    
    // Update other variants proportionally
    for (const v of otherVariants) {
      await updateVariant(v.id, { traffic_percentage: perOther });
    }
  };

  const handleDuplicateAsVariant = async () => {
    if (!selectedTest) return;
    const count = variants.length + 1;
    await addVariant(selectedTest.id, `Variant ${String.fromCharCode(64 + count)}`, step.step_config);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'completed': return 'bg-blue-500';
      default: return 'bg-muted';
    }
  };

  if (loading) {
    return <div className="p-4 text-muted-foreground">Loading A/B tests...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">A/B Testing</h3>
        </div>
        
        {!currentTest && (
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Create Test
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create A/B Test</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Test Name</Label>
                  <Input
                    value={newTestName}
                    onChange={(e) => setNewTestName(e.target.value)}
                    placeholder="e.g., Headline Test"
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  This will create a test with the current step as the control and a duplicate variant.
                </p>
                <Button onClick={handleCreateTest} disabled={!newTestName.trim() || saving}>
                  Create Test
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {currentTest ? (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{currentTest.name}</CardTitle>
                <Badge className={getStatusColor(currentTest.status)}>
                  {currentTest.status}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                {currentTest.status === 'draft' && (
                  <Button size="sm" variant="outline" onClick={() => startTest(currentTest.id)} disabled={saving}>
                    <Play className="h-4 w-4 mr-1" />
                    Start
                  </Button>
                )}
                {currentTest.status === 'running' && (
                  <Button size="sm" variant="outline" onClick={() => pauseTest(currentTest.id)} disabled={saving}>
                    <Pause className="h-4 w-4 mr-1" />
                    Pause
                  </Button>
                )}
                {currentTest.status === 'paused' && (
                  <Button size="sm" variant="outline" onClick={() => startTest(currentTest.id)} disabled={saving}>
                    <Play className="h-4 w-4 mr-1" />
                    Resume
                  </Button>
                )}
                {(currentTest.status === 'running' || currentTest.status === 'paused') && (
                  <Button size="sm" variant="outline" onClick={() => endTest(currentTest.id)} disabled={saving}>
                    <Square className="h-4 w-4 mr-1" />
                    End
                  </Button>
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete A/B Test?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete this test and all its variants. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteTest(currentTest.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="variants">
              <TabsList className="mb-4">
                <TabsTrigger value="variants">Variants</TabsTrigger>
                <TabsTrigger value="results">Results</TabsTrigger>
              </TabsList>
              
              <TabsContent value="variants" className="space-y-4">
                {variants.map((variant) => (
                  <VariantCard
                    key={variant.id}
                    variant={variant}
                    onUpdateTraffic={(p) => handleUpdateTrafficSplit(variant.id, p)}
                    onApply={onApplyVariant}
                    onDelete={() => deleteVariant(variant.id, currentTest.id)}
                    onUpdateName={(name) => updateVariant(variant.id, { name })}
                    canDelete={!variant.is_control && variants.length > 2}
                    disabled={currentTest.status === 'running'}
                  />
                ))}
                
                {currentTest.status !== 'running' && variants.length < 4 && (
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={handleDuplicateAsVariant}
                    disabled={saving}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Add Variant (Copy Current)
                  </Button>
                )}
              </TabsContent>
              
              <TabsContent value="results">
                <VariantResults 
                  stats={variantStats} 
                  winnerId={currentTest.winner_variant_id}
                  onDeclareWinner={(id) => endTest(currentTest.id, id)}
                  testStatus={currentTest.status}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <FlaskConical className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">
              No A/B test for this step yet. Create one to test different headlines, images, or layouts.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface VariantCardProps {
  variant: ABVariant;
  onUpdateTraffic: (percentage: number) => void;
  onApply?: (config: FunnelStepConfig) => void;
  onDelete: () => void;
  onUpdateName: (name: string) => void;
  canDelete: boolean;
  disabled: boolean;
}

function VariantCard({ 
  variant, 
  onUpdateTraffic, 
  onApply, 
  onDelete, 
  onUpdateName,
  canDelete,
  disabled 
}: VariantCardProps) {
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(variant.name);

  const handleSaveName = () => {
    if (name.trim() && name !== variant.name) {
      onUpdateName(name);
    }
    setEditingName(false);
  };

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {editingName ? (
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={handleSaveName}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              className="h-8 w-40"
              autoFocus
            />
          ) : (
            <span 
              className="font-medium cursor-pointer hover:text-primary"
              onClick={() => !disabled && setEditingName(true)}
            >
              {variant.name}
            </span>
          )}
          {variant.is_control && (
            <Badge variant="secondary">Control</Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onApply && (
            <Button 
              size="sm" 
              variant="ghost"
              onClick={() => onApply(variant.variant_config)}
            >
              Preview
            </Button>
          )}
          {canDelete && !disabled && (
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-destructive"
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Traffic Split</span>
          <span className="font-medium">{variant.traffic_percentage}%</span>
        </div>
        <Slider
          value={[variant.traffic_percentage]}
          onValueChange={([value]) => onUpdateTraffic(value)}
          min={0}
          max={100}
          step={5}
          disabled={disabled}
        />
      </div>
    </div>
  );
}

interface VariantResultsProps {
  stats: VariantStats[];
  winnerId: string | null;
  onDeclareWinner: (variantId: string) => void;
  testStatus: string;
}

function VariantResults({ stats, winnerId, onDeclareWinner, testStatus }: VariantResultsProps) {
  if (stats.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No data yet. Start the test to begin collecting results.</p>
      </div>
    );
  }

  const maxConversion = Math.max(...stats.map(s => s.conversion_rate));

  return (
    <div className="space-y-4">
      {stats.map((stat) => (
        <div 
          key={stat.variant_id} 
          className={`border rounded-lg p-4 ${winnerId === stat.variant_id ? 'border-green-500 bg-green-500/10' : ''}`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="font-medium">{stat.variant_name}</span>
              {stat.is_control && <Badge variant="secondary">Control</Badge>}
              {winnerId === stat.variant_id && (
                <Badge className="bg-green-500">
                  <Trophy className="h-3 w-3 mr-1" />
                  Winner
                </Badge>
              )}
            </div>
            {testStatus !== 'completed' && !winnerId && stat.conversion_rate === maxConversion && stats.length > 1 && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onDeclareWinner(stat.variant_id)}
              >
                Declare Winner
              </Button>
            )}
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Views</p>
              <p className="text-lg font-semibold">{stat.views.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Completions</p>
              <p className="text-lg font-semibold">{stat.completions.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Conversion</p>
              <p className="text-lg font-semibold">{stat.conversion_rate.toFixed(1)}%</p>
            </div>
          </div>
          
          {/* Conversion bar */}
          <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all"
              style={{ width: `${Math.min(stat.conversion_rate, 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
