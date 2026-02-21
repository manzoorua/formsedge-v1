import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import type { Funnel, FunnelWithSteps, FunnelStep, FunnelSettings } from '@/types/funnel';

// Type for raw database response
type FunnelRow = {
  id: string;
  name: string;
  description: string | null;
  slug: string;
  status: string;
  owner_id: string;
  organization_id: string | null;
  settings: any;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

type FunnelStepRow = {
  id: string;
  funnel_id: string;
  name: string;
  step_type: string;
  step_config: any;
  order_index: number;
  created_at: string;
  updated_at: string;
};

export function useFunnels() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [funnels, setFunnels] = useState<Funnel[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFunnels = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('funnels' as any)
        .select('*')
        .eq('owner_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      
      const rows = (data || []) as unknown as FunnelRow[];
      const parsedFunnels: Funnel[] = rows.map(f => ({
        ...f,
        status: f.status as Funnel['status'],
        settings: typeof f.settings === 'string' ? JSON.parse(f.settings) : f.settings || {}
      }));
      
      setFunnels(parsedFunnels);
    } catch (error: any) {
      // Table might not exist yet
      console.log('Funnels table not ready:', error.message);
      setFunnels([]);
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    fetchFunnels();
  }, [fetchFunnels]);

  const createFunnel = async (name: string, description?: string): Promise<Funnel | null> => {
    if (!user) return null;

    try {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);

      const { data, error } = await supabase
        .from('funnels' as any)
        .insert({ name, description, slug, owner_id: user.id, status: 'draft', settings: {} })
        .select()
        .single();

      if (error) throw error;

      const row = data as unknown as FunnelRow;
      const newFunnel: Funnel = { ...row, status: row.status as Funnel['status'], settings: row.settings || {} };
      setFunnels(prev => [newFunnel, ...prev]);
      toast({ title: "Funnel created", description: `"${name}" has been created.` });
      return newFunnel;
    } catch (error: any) {
      toast({ title: "Error creating funnel", description: error.message, variant: "destructive" });
      return null;
    }
  };

  const updateFunnel = async (id: string, updates: Partial<Funnel>): Promise<boolean> => {
    try {
      const { error } = await supabase.from('funnels' as any).update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id);
      if (error) throw error;
      setFunnels(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
      return true;
    } catch (error: any) {
      toast({ title: "Error updating funnel", description: error.message, variant: "destructive" });
      return false;
    }
  };

  const deleteFunnel = async (id: string): Promise<boolean> => {
    try {
      const { error } = await supabase.from('funnels' as any).delete().eq('id', id);
      if (error) throw error;
      setFunnels(prev => prev.filter(f => f.id !== id));
      toast({ title: "Funnel deleted" });
      return true;
    } catch (error: any) {
      toast({ title: "Error deleting funnel", description: error.message, variant: "destructive" });
      return false;
    }
  };

  const duplicateFunnel = async (id: string): Promise<Funnel | null> => {
    if (!user) return null;
    try {
      const { data: funnel } = await supabase.from('funnels' as any).select('*').eq('id', id).single();
      if (!funnel) return null;
      
      const f = funnel as unknown as FunnelRow;
      const newName = `${f.name} (Copy)`;
      const newSlug = newName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36);

      const { data: newFunnel, error } = await supabase
        .from('funnels' as any)
        .insert({ name: newName, description: f.description, slug: newSlug, owner_id: user.id, status: 'draft', settings: f.settings })
        .select()
        .single();

      if (error) throw error;

      const row = newFunnel as unknown as FunnelRow;
      const duplicated: Funnel = { ...row, status: row.status as Funnel['status'], settings: row.settings || {} };
      setFunnels(prev => [duplicated, ...prev]);
      toast({ title: "Funnel duplicated" });
      return duplicated;
    } catch (error: any) {
      toast({ title: "Error duplicating funnel", description: error.message, variant: "destructive" });
      return null;
    }
  };

  return { funnels, loading, createFunnel, updateFunnel, deleteFunnel, duplicateFunnel, refetch: fetchFunnels };
}

export function useFunnelBuilder(funnelId: string | undefined) {
  const { toast } = useToast();
  const [funnel, setFunnel] = useState<FunnelWithSteps | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchFunnel = useCallback(async () => {
    if (!funnelId) { setLoading(false); return; }

    try {
      const { data: funnelData, error: funnelError } = await supabase.from('funnels' as any).select('*').eq('id', funnelId).single();
      if (funnelError) throw funnelError;

      const { data: stepsData } = await supabase.from('funnel_steps' as any).select('*').eq('funnel_id', funnelId).order('order_index');

      const f = funnelData as unknown as FunnelRow;
      const steps = ((stepsData || []) as unknown as FunnelStepRow[]).map(s => ({
        ...s,
        step_type: s.step_type as FunnelStep['step_type'],
        step_config: typeof s.step_config === 'string' ? JSON.parse(s.step_config) : s.step_config || {}
      })) as FunnelStep[];

      setFunnel({
        ...f,
        status: f.status as Funnel['status'],
        settings: typeof f.settings === 'string' ? JSON.parse(f.settings) : f.settings || {},
        steps
      });
    } catch (error: any) {
      toast({ title: "Error loading funnel", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [funnelId, toast]);

  useEffect(() => { fetchFunnel(); }, [fetchFunnel]);

  const updateFunnelSettings = async (settings: Partial<FunnelSettings>): Promise<boolean> => {
    if (!funnel) return false;
    setSaving(true);
    try {
      const newSettings = { ...funnel.settings, ...settings };
      await supabase.from('funnels' as any).update({ settings: newSettings, updated_at: new Date().toISOString() }).eq('id', funnel.id);
      setFunnel(prev => prev ? { ...prev, settings: newSettings } : null);
      return true;
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    } finally { setSaving(false); }
  };

  const addStep = async (step: Omit<FunnelStep, 'id' | 'funnel_id' | 'created_at' | 'updated_at'>): Promise<FunnelStep | null> => {
    if (!funnel) return null;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('funnel_steps' as any)
        .insert({ funnel_id: funnel.id, name: step.name, step_type: step.step_type, step_config: step.step_config, order_index: step.order_index })
        .select()
        .single();
      if (error) throw error;
      const row = data as unknown as FunnelStepRow;
      const newStep: FunnelStep = { ...row, step_type: row.step_type as FunnelStep['step_type'], step_config: row.step_config || {} };
      setFunnel(prev => prev ? { ...prev, steps: [...prev.steps, newStep].sort((a, b) => a.order_index - b.order_index) } : null);
      return newStep;
    } catch (error: any) {
      toast({ title: "Error adding step", description: error.message, variant: "destructive" });
      return null;
    } finally { setSaving(false); }
  };

  const updateStep = async (stepId: string, updates: Partial<FunnelStep>): Promise<boolean> => {
    setSaving(true);
    try {
      await supabase.from('funnel_steps' as any).update({ ...updates, updated_at: new Date().toISOString() }).eq('id', stepId);
      setFunnel(prev => prev ? { ...prev, steps: prev.steps.map(s => s.id === stepId ? { ...s, ...updates } : s) } : null);
      return true;
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    } finally { setSaving(false); }
  };

  const deleteStep = async (stepId: string): Promise<boolean> => {
    setSaving(true);
    try {
      await supabase.from('funnel_steps' as any).delete().eq('id', stepId);
      setFunnel(prev => prev ? { ...prev, steps: prev.steps.filter(s => s.id !== stepId) } : null);
      return true;
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    } finally { setSaving(false); }
  };

  const reorderSteps = async (reorderedSteps: FunnelStep[]): Promise<boolean> => {
    if (!funnel) return false;
    setSaving(true);
    try {
      await Promise.all(reorderedSteps.map((step, index) => supabase.from('funnel_steps' as any).update({ order_index: index }).eq('id', step.id)));
      setFunnel(prev => prev ? { ...prev, steps: reorderedSteps.map((s, i) => ({ ...s, order_index: i })) } : null);
      return true;
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    } finally { setSaving(false); }
  };

  const publishFunnel = async (): Promise<boolean> => {
    if (!funnel) return false;
    setSaving(true);
    try {
      await supabase.from('funnels' as any).update({ status: 'published', published_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', funnel.id);
      setFunnel(prev => prev ? { ...prev, status: 'published', published_at: new Date().toISOString() } : null);
      toast({ title: "Funnel published!" });
      return true;
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    } finally { setSaving(false); }
  };

  return { funnel, loading, saving, updateFunnelSettings, addStep, updateStep, deleteStep, reorderSteps, publishFunnel, refetch: fetchFunnel };
}
