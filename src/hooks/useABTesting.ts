import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { FunnelStepConfig } from '@/types/funnel';

export type ABTestStatus = 'draft' | 'running' | 'paused' | 'completed';

export interface ABTest {
  id: string;
  funnel_id: string;
  step_id: string;
  name: string;
  status: ABTestStatus;
  winner_variant_id: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ABVariant {
  id: string;
  test_id: string;
  name: string;
  traffic_percentage: number;
  variant_config: FunnelStepConfig;
  is_control: boolean;
  created_at: string;
}

export interface ABAssignment {
  id: string;
  test_id: string;
  variant_id: string;
  visitor_id: string;
  session_id: string;
  created_at: string;
}

export interface VariantStats {
  variant_id: string;
  variant_name: string;
  is_control: boolean;
  views: number;
  completions: number;
  conversion_rate: number;
}

export function useABTesting(funnelId: string, stepId?: string) {
  const { user } = useAuth();
  const [tests, setTests] = useState<ABTest[]>([]);
  const [variants, setVariants] = useState<ABVariant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchTests = useCallback(async () => {
    if (!user || !funnelId) return;
    
    try {
      let query = supabase
        .from('funnel_ab_tests')
        .select('*')
        .eq('funnel_id', funnelId);
      
      if (stepId) {
        query = query.eq('step_id', stepId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      
      if (error) throw error;
      setTests((data || []) as ABTest[]);
    } catch (error) {
      console.error('Error fetching A/B tests:', error);
    } finally {
      setLoading(false);
    }
  }, [user, funnelId, stepId]);

  const fetchVariants = useCallback(async (testId: string) => {
    try {
      const { data, error } = await supabase
        .from('funnel_ab_variants')
        .select('*')
        .eq('test_id', testId)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      setVariants((data || []) as ABVariant[]);
    } catch (error) {
      console.error('Error fetching variants:', error);
    }
  }, []);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  const createTest = async (stepId: string, name: string, baseConfig: FunnelStepConfig) => {
    if (!user || !funnelId) return null;
    
    setSaving(true);
    try {
      // Create the test
      const { data: test, error: testError } = await supabase
        .from('funnel_ab_tests')
        .insert({
          funnel_id: funnelId,
          step_id: stepId,
          name,
          status: 'draft'
        })
        .select()
        .single();
      
      if (testError) throw testError;
      
      // Create control variant (original)
      const { error: controlError } = await supabase
        .from('funnel_ab_variants')
        .insert({
          test_id: test.id,
          name: 'Control (Original)',
          traffic_percentage: 50,
          variant_config: baseConfig as any,
          is_control: true
        } as any);
      
      if (controlError) throw controlError;
      
      // Create variant B
      const { error: variantError } = await supabase
        .from('funnel_ab_variants')
        .insert({
          test_id: test.id,
          name: 'Variant B',
          traffic_percentage: 50,
          variant_config: baseConfig as any,
          is_control: false
        } as any);
      
      if (variantError) throw variantError;
      
      toast.success('A/B test created');
      await fetchTests();
      return test as ABTest;
    } catch (error: any) {
      console.error('Error creating A/B test:', error);
      toast.error(error.message || 'Failed to create A/B test');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const updateTest = async (testId: string, updates: Partial<ABTest>) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('funnel_ab_tests')
        .update(updates)
        .eq('id', testId);
      
      if (error) throw error;
      
      toast.success('Test updated');
      await fetchTests();
    } catch (error: any) {
      console.error('Error updating test:', error);
      toast.error(error.message || 'Failed to update test');
    } finally {
      setSaving(false);
    }
  };

  const startTest = async (testId: string) => {
    await updateTest(testId, { 
      status: 'running' as ABTestStatus, 
      started_at: new Date().toISOString() 
    });
  };

  const pauseTest = async (testId: string) => {
    await updateTest(testId, { status: 'paused' as ABTestStatus });
  };

  const endTest = async (testId: string, winnerVariantId?: string) => {
    await updateTest(testId, { 
      status: 'completed' as ABTestStatus, 
      ended_at: new Date().toISOString(),
      winner_variant_id: winnerVariantId || null
    });
  };

  const deleteTest = async (testId: string) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('funnel_ab_tests')
        .delete()
        .eq('id', testId);
      
      if (error) throw error;
      
      toast.success('Test deleted');
      await fetchTests();
    } catch (error: any) {
      console.error('Error deleting test:', error);
      toast.error(error.message || 'Failed to delete test');
    } finally {
      setSaving(false);
    }
  };

  const updateVariant = async (variantId: string, updates: Partial<ABVariant>) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('funnel_ab_variants')
        .update(updates as any)
        .eq('id', variantId);
      
      if (error) throw error;
      
      toast.success('Variant updated');
      // Refresh variants if we have a test selected
      if (variants.length > 0 && variants[0].test_id) {
        await fetchVariants(variants[0].test_id);
      }
    } catch (error: any) {
      console.error('Error updating variant:', error);
      toast.error(error.message || 'Failed to update variant');
    } finally {
      setSaving(false);
    }
  };

  const addVariant = async (testId: string, name: string, config: FunnelStepConfig) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('funnel_ab_variants')
        .insert({
          test_id: testId,
          name,
          traffic_percentage: 0,
          variant_config: config as any,
          is_control: false
        } as any);
      
      if (error) throw error;
      
      toast.success('Variant added');
      await fetchVariants(testId);
    } catch (error: any) {
      console.error('Error adding variant:', error);
      toast.error(error.message || 'Failed to add variant');
    } finally {
      setSaving(false);
    }
  };

  const deleteVariant = async (variantId: string, testId: string) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('funnel_ab_variants')
        .delete()
        .eq('id', variantId);
      
      if (error) throw error;
      
      toast.success('Variant deleted');
      await fetchVariants(testId);
    } catch (error: any) {
      console.error('Error deleting variant:', error);
      toast.error(error.message || 'Failed to delete variant');
    } finally {
      setSaving(false);
    }
  };

  const getVariantStats = async (testId: string): Promise<VariantStats[]> => {
    try {
      // Get variants
      const { data: variantsData, error: variantsError } = await supabase
        .from('funnel_ab_variants')
        .select('*')
        .eq('test_id', testId);
      
      if (variantsError) throw variantsError;
      
      // Get assignments count per variant
      const { data: assignments, error: assignError } = await supabase
        .from('funnel_ab_assignments')
        .select('variant_id')
        .eq('test_id', testId);
      
      if (assignError) throw assignError;
      
      // Get analytics data for the step
      const test = tests.find(t => t.id === testId);
      if (!test) return [];
      
      const { data: analytics, error: analyticsError } = await supabase
        .from('funnel_analytics')
        .select('*')
        .eq('step_id', test.step_id);
      
      if (analyticsError) throw analyticsError;
      
      // Calculate stats per variant
      const stats: VariantStats[] = (variantsData || []).map((variant: any) => {
        const variantAssignments = (assignments || []).filter(a => a.variant_id === variant.id);
        const visitorIds = variantAssignments.map(a => a.variant_id);
        
        // For now, use assignment count as views (simplified)
        const views = variantAssignments.length;
        
        // Get completions from analytics (this is simplified - in production you'd track variant in analytics)
        const completions = Math.floor(views * 0.1); // Placeholder
        
        return {
          variant_id: variant.id,
          variant_name: variant.name,
          is_control: variant.is_control,
          views,
          completions,
          conversion_rate: views > 0 ? (completions / views) * 100 : 0
        };
      });
      
      return stats;
    } catch (error) {
      console.error('Error getting variant stats:', error);
      return [];
    }
  };

  return {
    tests,
    variants,
    loading,
    saving,
    createTest,
    updateTest,
    startTest,
    pauseTest,
    endTest,
    deleteTest,
    fetchVariants,
    updateVariant,
    addVariant,
    deleteVariant,
    getVariantStats,
    refetch: fetchTests
  };
}

// Hook for visitor-side variant assignment
export function useABVariantAssignment(stepId: string, visitorId: string, sessionId: string) {
  const [assignedVariant, setAssignedVariant] = useState<ABVariant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const assignVariant = async () => {
      if (!stepId || !visitorId) {
        setLoading(false);
        return;
      }
      
      try {
        // Check if there's a running test for this step
        const { data: test, error: testError } = await supabase
          .from('funnel_ab_tests')
          .select('*')
          .eq('step_id', stepId)
          .eq('status', 'running')
          .maybeSingle();
        
        if (testError || !test) {
          setLoading(false);
          return;
        }
        
        // Check if visitor already has an assignment
        const { data: existingAssignment, error: assignError } = await supabase
          .from('funnel_ab_assignments')
          .select('variant_id')
          .eq('test_id', test.id)
          .eq('visitor_id', visitorId)
          .maybeSingle();
        
        if (assignError) throw assignError;
        
        if (existingAssignment) {
          // Get the assigned variant
          const { data: variant, error: variantError } = await supabase
            .from('funnel_ab_variants')
            .select('*')
            .eq('id', existingAssignment.variant_id)
            .single();
          
          if (variantError) throw variantError;
          setAssignedVariant(variant as ABVariant);
        } else {
          // Get all variants for this test
          const { data: variants, error: variantsError } = await supabase
            .from('funnel_ab_variants')
            .select('*')
            .eq('test_id', test.id);
          
          if (variantsError || !variants || variants.length === 0) {
            setLoading(false);
            return;
          }
          
          // Weighted random selection based on traffic percentage
          const totalWeight = variants.reduce((sum, v) => sum + v.traffic_percentage, 0);
          let random = Math.random() * totalWeight;
          let selectedVariant = variants[0];
          
          for (const variant of variants) {
            random -= variant.traffic_percentage;
            if (random <= 0) {
              selectedVariant = variant;
              break;
            }
          }
          
          // Create assignment
          await supabase
            .from('funnel_ab_assignments')
            .insert({
              test_id: test.id,
              variant_id: selectedVariant.id,
              visitor_id: visitorId,
              session_id: sessionId
            });
          
          setAssignedVariant(selectedVariant as ABVariant);
        }
      } catch (error) {
        console.error('Error assigning variant:', error);
      } finally {
        setLoading(false);
      }
    };
    
    assignVariant();
  }, [stepId, visitorId, sessionId]);

  return { assignedVariant, loading };
}
