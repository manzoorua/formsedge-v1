// Shared AI Generation Types

import type { FunnelSettings, FunnelStepType, LandingPageSection } from './funnel';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface UsageInfo {
  used: number;
  limit: number;
  remaining: number;
  canGenerate: boolean;
}

// Form Generation Types (existing)
export interface GeneratedForm {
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

// Funnel Generation Types
export interface GeneratedFunnelStep {
  name: string;
  step_type: FunnelStepType;
  step_config: {
    sections?: Array<{
      type: LandingPageSection['type'];
      config: Record<string, any>;
    }>;
    templateId?: string;
    formId?: string;
    headline?: string;
    message?: string;
    showSocialShare?: boolean;
    redirectUrl?: string;
    passParams?: boolean;
    backgroundColor?: string;
    backgroundImage?: string;
  };
}

export interface GeneratedFunnel {
  name: string;
  description?: string;
  settings: {
    brandColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
    buttonStyle?: 'solid' | 'outline' | 'gradient' | 'rounded';
    seoTitle?: string;
    seoDescription?: string;
  };
  steps: GeneratedFunnelStep[];
}

// Type guards
export function isGeneratedForm(output: GeneratedForm | GeneratedFunnel): output is GeneratedForm {
  return 'fields' in output && 'presentation_mode' in output;
}

export function isGeneratedFunnel(output: GeneratedForm | GeneratedFunnel): output is GeneratedFunnel {
  return 'steps' in output && !('fields' in output);
}
