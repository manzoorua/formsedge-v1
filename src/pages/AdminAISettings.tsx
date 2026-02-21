import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sparkles, 
  Save, 
  RefreshCw, 
  AlertCircle,
  Users,
  Zap
} from 'lucide-react';

interface AIConfig {
  system_prompt: string;
  model: string;
  max_tokens: number;
  knowledge_base: any;
}

interface AILimits {
  free: number;
  pro: number;
  enterprise: number;
}

interface UsageStats {
  user_id: string;
  email: string;
  generation_count: number;
  month_year: string;
}

export default function AdminAISettings() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [enabled, setEnabled] = useState(true);
  const [config, setConfig] = useState<AIConfig>({
    system_prompt: '',
    model: 'google/gemini-2.5-flash',
    max_tokens: 4096,
    knowledge_base: {},
  });
  const [limits, setLimits] = useState<AILimits>({
    free: 3,
    pro: 20,
    enterprise: -1,
  });
  const [usageStats, setUsageStats] = useState<UsageStats[]>([]);
  const [knowledgeBaseJson, setKnowledgeBaseJson] = useState('');

  useEffect(() => {
    fetchSettings();
    fetchUsageStats();
  }, []);

  const fetchSettings = async () => {
    try {
      // Fetch enabled status
      const { data: enabledData } = await (supabase.from as any)('system_config')
        .select('config_value')
        .eq('config_key', 'ai_form_assistant_enabled')
        .single();
      
      if (enabledData) {
        const rawEnabled = enabledData as any;
        setEnabled(rawEnabled.config_value === 'true' || rawEnabled.config_value === true);
      }

      // Fetch config
      const { data: configData } = await (supabase.from as any)('system_config')
        .select('config_value')
        .eq('config_key', 'ai_form_assistant_config')
        .single();
      
      if (configData) {
        const rawConfig = configData as any;
        if (rawConfig?.config_value) {
          const configValue = typeof rawConfig.config_value === 'string' 
            ? JSON.parse(rawConfig.config_value) 
            : rawConfig.config_value;
          setConfig(configValue);
          setKnowledgeBaseJson(JSON.stringify(configValue.knowledge_base || {}, null, 2));
        }
      }

      // Fetch limits
      const { data: limitsData } = await (supabase.from as any)('system_config')
        .select('config_value')
        .eq('config_key', 'ai_generation_limits')
        .single();
      
      if (limitsData) {
        const rawLimits = limitsData as any;
        if (rawLimits?.config_value) {
          const limitsValue = typeof rawLimits.config_value === 'string'
            ? JSON.parse(rawLimits.config_value)
            : rawLimits.config_value;
          setLimits(limitsValue);
        }
      }
    } catch (error) {
      console.error('Error fetching AI settings:', error);
      toast({
        title: 'Error',
        description: 'Failed to load AI settings',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsageStats = async () => {
    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      
      // Use type assertion since table isn't in types yet
      const { data: usageData, error } = await (supabase
        .from('ai_generation_usage' as any)
        .select('user_id, generation_count, month_year')
        .eq('month_year', currentMonth)
        .order('generation_count', { ascending: false })
        .limit(20) as any);

      if (error) throw error;

      // Get user emails
      if (usageData && usageData.length > 0) {
        const userIds = usageData.map((u: any) => u.user_id);
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, email')
          .in('id', userIds);

        const statsWithEmail = usageData.map((usage: any) => ({
          ...usage,
          email: profiles?.find(p => p.id === usage.user_id)?.email || 'Unknown',
        }));

        setUsageStats(statsWithEmail);
      }
    } catch (error) {
      console.error('Error fetching usage stats:', error);
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      // Validate knowledge base JSON
      let parsedKnowledgeBase;
      try {
        parsedKnowledgeBase = JSON.parse(knowledgeBaseJson);
      } catch {
        toast({
          title: 'Invalid JSON',
          description: 'Please enter valid JSON for the knowledge base',
          variant: 'destructive',
        });
        return;
      }

      // Update enabled status
      await (supabase.from as any)('system_config')
        .update({ config_value: enabled ? 'true' : 'false' })
        .eq('config_key', 'ai_form_assistant_enabled');

      // Update config
      const updatedConfig = {
        ...config,
        knowledge_base: parsedKnowledgeBase,
      };
      
      await (supabase.from as any)('system_config')
        .update({ config_value: updatedConfig })
        .eq('config_key', 'ai_form_assistant_config');

      // Update limits
      await (supabase.from as any)('system_config')
        .update({ config_value: limits })
        .eq('config_key', 'ai_generation_limits');

      toast({
        title: 'Settings saved',
        description: 'AI Form Assistant settings have been updated',
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: 'Error',
        description: 'Failed to save settings',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Form Assistant Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Configure the AI-powered form generation feature
          </p>
        </div>
        <Button onClick={saveSettings} disabled={isSaving}>
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="prompt">System Prompt</TabsTrigger>
          <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
          <TabsTrigger value="limits">Limits & Usage</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Enable or disable the AI Form Assistant feature
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="enabled">Enable AI Form Assistant</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow users to generate forms using AI from their dashboard
                  </p>
                </div>
                <Switch
                  id="enabled"
                  checked={enabled}
                  onCheckedChange={setEnabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">AI Model</Label>
                <Input
                  id="model"
                  value={config.model}
                  onChange={(e) => setConfig({ ...config, model: e.target.value })}
                  placeholder="google/gemini-2.5-flash"
                />
                <p className="text-xs text-muted-foreground">
                  Lovable AI model to use. Recommended: google/gemini-2.5-flash
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxTokens">Max Response Tokens</Label>
                <Input
                  id="maxTokens"
                  type="number"
                  value={config.max_tokens}
                  onChange={(e) => setConfig({ ...config, max_tokens: parseInt(e.target.value) || 4096 })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prompt">
          <Card>
            <CardHeader>
              <CardTitle>System Prompt</CardTitle>
              <CardDescription>
                The base instructions given to the AI for form generation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={config.system_prompt}
                onChange={(e) => setConfig({ ...config, system_prompt: e.target.value })}
                placeholder="Enter the system prompt for the AI..."
                className="min-h-[300px] font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-2">
                This prompt defines how the AI should behave and interact with users. 
                The knowledge base content is automatically appended to this prompt.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="knowledge">
          <Card>
            <CardHeader>
              <CardTitle>Knowledge Base (RAG)</CardTitle>
              <CardDescription>
                The knowledge base that helps the AI understand FormsEdge capabilities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={knowledgeBaseJson}
                onChange={(e) => setKnowledgeBaseJson(e.target.value)}
                placeholder='{"capabilities": {...}, "industry_templates": {...}}'
                className="min-h-[400px] font-mono text-sm"
              />
              <div className="flex items-start gap-2 mt-2">
                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5" />
                <p className="text-xs text-muted-foreground">
                  Must be valid JSON. This knowledge base is injected into the AI context 
                  to help it understand available field types, design options, and best practices.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="limits">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Monthly Generation Limits
                </CardTitle>
                <CardDescription>
                  Set monthly AI generation limits per subscription tier
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="freeLlimit">Free Tier</Label>
                  <Input
                    id="freeLimit"
                    type="number"
                    value={limits.free}
                    onChange={(e) => setLimits({ ...limits, free: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="proLimit">Pro Tier</Label>
                  <Input
                    id="proLimit"
                    type="number"
                    value={limits.pro}
                    onChange={(e) => setLimits({ ...limits, pro: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="enterpriseLimit">Enterprise Tier</Label>
                  <Input
                    id="enterpriseLimit"
                    type="number"
                    value={limits.enterprise}
                    onChange={(e) => setLimits({ ...limits, enterprise: parseInt(e.target.value) || -1 })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Use -1 for unlimited generations
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Usage This Month
                </CardTitle>
                <CardDescription>
                  Top users by AI form generations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {usageStats.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No usage data available for this month
                  </p>
                ) : (
                  <div className="space-y-3">
                    {usageStats.map((stat, index) => (
                      <div key={stat.user_id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="w-6 h-6 flex items-center justify-center p-0">
                            {index + 1}
                          </Badge>
                          <span className="text-sm truncate max-w-[150px]">{stat.email}</span>
                        </div>
                        <Badge variant="secondary">
                          {stat.generation_count} generations
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-4"
                  onClick={fetchUsageStats}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Stats
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
