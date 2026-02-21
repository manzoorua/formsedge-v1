// Funnel Types for FormsEdge Funnel Builder

export type FunnelStatus = 'draft' | 'published' | 'archived';

export type FunnelStepType = 
  | 'landing_page'
  | 'form'
  | 'thank_you'
  | 'redirect'
  | 'booking';

export interface FunnelSettings {
  // Branding
  brandColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
  logoUrl?: string;
  buttonStyle?: 'solid' | 'outline' | 'gradient' | 'rounded';
  favicon?: string;
  
  // SEO
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  canonicalUrl?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  
  // Social/Open Graph
  socialImage?: string;
  ogType?: 'website' | 'article' | 'product';
  ogSiteName?: string;
  twitterHandle?: string;
  twitterCardType?: 'summary' | 'summary_large_image';
  
  // Advanced
  customCss?: string;
  trackingPixel?: string;
  
  // Custom Domain
  customDomain?: string;
  customDomainVerified?: boolean;
  customDomainStatus?: 'pending' | 'verifying' | 'active' | 'failed';
}

export interface LandingPageSection {
  id: string;
  type: 'hero' | 'features' | 'testimonials' | 'cta' | 'form_embed' | 'text' | 'image' | 'video' | 'qrcode';
  order_index: number;
  config: {
    headline?: string;
    subheadline?: string;
    buttonText?: string;
    buttonUrl?: string;
    backgroundImage?: string;
    backgroundColor?: string;
    textColor?: string;
    alignment?: 'left' | 'center' | 'right';
    imageUrl?: string;
    videoUrl?: string;
    features?: Array<{
      icon?: string;
      title: string;
      description: string;
    }>;
    testimonials?: Array<{
      name: string;
      role?: string;
      content: string;
      avatar?: string;
    }>;
    formId?: string; // For form_embed sections
    // Hero-specific background options
    backgroundType?: 'none' | 'solid' | 'gradient' | 'image';
    gradientFromColor?: string;
    gradientToColor?: string;
    gradientDirection?: 'to-r' | 'to-br' | 'to-b' | 'to-bl' | 'to-l' | 'to-tl' | 'to-t' | 'to-tr';
    // Hero image options
    heroImageUrl?: string;
    heroImagePosition?: 'left' | 'right' | 'background';
    heroImageOverlayOpacity?: number;
    [key: string]: any;
  };
}

export interface FunnelStepConfig {
  // Landing page config
  sections?: LandingPageSection[];
  templateId?: string;
  
  // Form step config
  formId?: string;
  
  // Thank you config
  headline?: string;
  message?: string;
  showSocialShare?: boolean;
  redirectDelay?: number;
  
  // Redirect config
  redirectUrl?: string;
  passParams?: boolean;
  
  // Booking config
  calendarUrl?: string;
  bookingProvider?: 'calendly' | 'cal' | 'custom';
  
  // Common config
  backgroundColor?: string;
  backgroundImage?: string;
}

export interface FunnelStep {
  id: string;
  funnel_id: string;
  name: string;
  step_type: FunnelStepType;
  step_config: FunnelStepConfig;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Funnel {
  id: string;
  name: string;
  description?: string;
  slug: string;
  status: FunnelStatus;
  owner_id: string;
  organization_id?: string;
  settings: FunnelSettings;
  created_at: string;
  updated_at: string;
  published_at?: string;
}

export interface FunnelWithSteps extends Funnel {
  steps: FunnelStep[];
}

// Analytics types
export interface FunnelStepAnalytics {
  step_id: string;
  step_name: string;
  views: number;
  completions: number;
  drop_offs: number;
  conversion_rate: number;
}

export interface FunnelAnalytics {
  funnel_id: string;
  total_views: number;
  total_completions: number;
  overall_conversion_rate: number;
  steps: FunnelStepAnalytics[];
}

// Template types
export interface FunnelTemplate {
  id: string;
  name: string;
  description?: string;
  category: 'lead_capture' | 'sales' | 'booking' | 'survey' | 'webinar';
  thumbnail_url?: string;
  template_data: {
    settings: FunnelSettings;
    steps: Omit<FunnelStep, 'id' | 'funnel_id' | 'created_at' | 'updated_at'>[];
  };
  is_featured: boolean;
  created_at: string;
}

// Landing page templates
export interface LandingPageTemplate {
  id: string;
  name: string;
  category: 'lead-capture' | 'sales' | 'webinar' | 'coming-soon' | 'thank-you' | 'saas' | 'ecommerce' | 'real-estate' | 'fitness' | 'education' | 'agency' | 'restaurant';
  thumbnail_url?: string;
  sections: LandingPageSection[];
}
