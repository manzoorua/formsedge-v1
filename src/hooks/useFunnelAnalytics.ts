import { useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';

interface UseFunnelAnalyticsOptions {
  funnelId: string;
  enabled?: boolean;
}

export function useFunnelAnalytics({ funnelId, enabled = true }: UseFunnelAnalyticsOptions) {
  const sessionIdRef = useRef<string>(getOrCreateSessionId());
  const visitorIdRef = useRef<string>(getOrCreateVisitorId());
  const trackedViewsRef = useRef<Set<string>>(new Set());

  // Track a step view
  const trackView = useCallback(async (stepId: string) => {
    if (!enabled || !funnelId || !stepId) return;
    
    // Prevent duplicate view tracking for same step in same session
    const viewKey = `${sessionIdRef.current}-${stepId}`;
    if (trackedViewsRef.current.has(viewKey)) return;
    
    trackedViewsRef.current.add(viewKey);

    try {
      await supabase.from('funnel_analytics').insert({
        funnel_id: funnelId,
        step_id: stepId,
        event_type: 'view',
        session_id: sessionIdRef.current,
        visitor_id: visitorIdRef.current,
        metadata: {
          timestamp: new Date().toISOString(),
          referrer: document.referrer,
          userAgent: navigator.userAgent,
        },
      });
    } catch (error) {
      console.error('Failed to track funnel view:', error);
    }
  }, [funnelId, enabled]);

  // Track a step completion
  const trackCompletion = useCallback(async (stepId: string) => {
    if (!enabled || !funnelId || !stepId) return;

    try {
      await supabase.from('funnel_analytics').insert({
        funnel_id: funnelId,
        step_id: stepId,
        event_type: 'completion',
        session_id: sessionIdRef.current,
        visitor_id: visitorIdRef.current,
        metadata: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('Failed to track funnel completion:', error);
    }
  }, [funnelId, enabled]);

  return {
    trackView,
    trackCompletion,
    sessionId: sessionIdRef.current,
  };
}

// Helper to get or create a session ID (per browser tab session)
function getOrCreateSessionId(): string {
  const key = 'funnel_session_id';
  let sessionId = sessionStorage.getItem(key);
  if (!sessionId) {
    sessionId = uuidv4();
    sessionStorage.setItem(key, sessionId);
  }
  return sessionId;
}

// Helper to get or create a visitor ID (persistent across sessions)
function getOrCreateVisitorId(): string {
  const key = 'funnel_visitor_id';
  let visitorId = localStorage.getItem(key);
  if (!visitorId) {
    visitorId = uuidv4();
    localStorage.setItem(key, visitorId);
  }
  return visitorId;
}

// Hook to fetch analytics data for a funnel
export function useFunnelAnalyticsData(funnelId: string) {
  const fetchAnalytics = useCallback(async (dateRange?: { start: Date; end: Date }) => {
    let query = supabase
      .from('funnel_analytics')
      .select(`
        *,
        funnel_steps!inner(id, name, order_index, step_type)
      `)
      .eq('funnel_id', funnelId)
      .order('created_at', { ascending: true });

    if (dateRange) {
      query = query
        .gte('created_at', dateRange.start.toISOString())
        .lte('created_at', dateRange.end.toISOString());
    }

    const { data, error } = await query;

    if (error) {
      console.error('Failed to fetch funnel analytics:', error);
      return null;
    }

    return processAnalyticsData(data || []);
  }, [funnelId]);

  return { fetchAnalytics };
}

interface AnalyticsRecord {
  id: string;
  funnel_id: string;
  step_id: string;
  event_type: string;
  session_id: string;
  visitor_id: string | null;
  created_at: string;
  funnel_steps: {
    id: string;
    name: string;
    order_index: number;
    step_type: string;
  };
}

interface StepAnalytics {
  stepId: string;
  stepName: string;
  stepType: string;
  orderIndex: number;
  views: number;
  completions: number;
  uniqueVisitors: number;
  conversionRate: number;
  dropOffRate: number;
}

interface ProcessedAnalytics {
  totalViews: number;
  totalCompletions: number;
  uniqueVisitors: number;
  overallConversionRate: number;
  steps: StepAnalytics[];
}

function processAnalyticsData(data: AnalyticsRecord[]): ProcessedAnalytics {
  const stepMap = new Map<string, {
    stepId: string;
    stepName: string;
    stepType: string;
    orderIndex: number;
    views: Set<string>;
    completions: Set<string>;
    visitors: Set<string>;
  }>();

  const allVisitors = new Set<string>();

  data.forEach(record => {
    allVisitors.add(record.visitor_id);

    if (!stepMap.has(record.step_id)) {
      stepMap.set(record.step_id, {
        stepId: record.step_id,
        stepName: record.funnel_steps.name,
        stepType: record.funnel_steps.step_type,
        orderIndex: record.funnel_steps.order_index,
        views: new Set(),
        completions: new Set(),
        visitors: new Set(),
      });
    }

    const step = stepMap.get(record.step_id)!;
    step.visitors.add(record.visitor_id);

    if (record.event_type === 'view') {
      step.views.add(record.session_id);
    } else if (record.event_type === 'completion') {
      step.completions.add(record.session_id);
    }
  });

  const steps = Array.from(stepMap.values())
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((step, index, arr) => {
      const views = step.views.size;
      const completions = step.completions.size;
      const previousViews = index > 0 ? arr[index - 1].views.size : views;
      
      return {
        stepId: step.stepId,
        stepName: step.stepName,
        stepType: step.stepType,
        orderIndex: step.orderIndex,
        views,
        completions,
        uniqueVisitors: step.visitors.size,
        conversionRate: views > 0 ? (completions / views) * 100 : 0,
        dropOffRate: previousViews > 0 ? ((previousViews - views) / previousViews) * 100 : 0,
      };
    });

  const totalViews = steps.length > 0 ? steps[0].views : 0;
  const totalCompletions = steps.length > 0 ? steps[steps.length - 1].completions : 0;

  return {
    totalViews,
    totalCompletions,
    uniqueVisitors: allVisitors.size,
    overallConversionRate: totalViews > 0 ? (totalCompletions / totalViews) * 100 : 0,
    steps,
  };
}
