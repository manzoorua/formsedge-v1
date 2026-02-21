import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DocsSidebar from "@/components/docs/DocsSidebar";
import DocsBreadcrumb from "@/components/docs/DocsBreadcrumb";
import DocsFeedback from "@/components/docs/DocsFeedback";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Rocket, 
  Target, 
  BarChart3, 
  Palette, 
  Globe, 
  Zap,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Users,
  TrendingUp,
  Briefcase,
  Play,
  MousePointer,
  Layers,
  Settings,
  Eye
} from "lucide-react";
import { useState } from "react";

const FunnelBuilderGuide = () => {
  const [activeWalkthrough, setActiveWalkthrough] = useState<string | null>(null);

  // Animated walkthrough component
  const AnimatedWalkthrough = ({ 
    id, 
    title, 
    steps 
  }: { 
    id: string; 
    title: string; 
    steps: { icon: React.ReactNode; title: string; description: string }[] 
  }) => {
    const isActive = activeWalkthrough === id;
    
    return (
      <Card className="overflow-hidden border-primary/20 hover:border-primary/40 transition-all">
        <button
          onClick={() => setActiveWalkthrough(isActive ? null : id)}
          className="w-full p-4 flex items-center justify-between bg-gradient-to-r from-primary/5 to-primary/10 hover:from-primary/10 hover:to-primary/15 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/20">
              <Play className={`w-5 h-5 text-primary transition-transform ${isActive ? 'rotate-90' : ''}`} />
            </div>
            <span className="font-semibold text-left">{title}</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {steps.length} steps
          </Badge>
        </button>
        
        {isActive && (
          <div className="p-4 space-y-3 animate-fade-in">
            {steps.map((step, index) => (
              <div 
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 animate-fade-in"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {step.icon}
                    <span className="font-medium text-sm">{step.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <DocsSidebar />
          
          <main className="flex-1 max-w-4xl">
            <DocsBreadcrumb 
              items={[
                { label: "Documentation", href: "/docs" },
                { label: "Funnel Builder Guide", href: "/docs/funnel-builder" }
              ]} 
            />

            <div className="prose prose-slate dark:prose-invert max-w-none">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-lg bg-gradient-to-r from-emerald-500/20 to-teal-500/20">
                  <Rocket className="w-8 h-8 text-emerald-600" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold mb-0">Marketing Funnels</h1>
                  <Badge className="mt-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0">
                    New Feature
                  </Badge>
                </div>
              </div>

              <p className="text-xl text-muted-foreground mb-8">
                Build complete marketing funnels with landing pages, forms, and thank-you screens. 
                Perfect for freelancers, agencies, and solo entrepreneurs who need to capture leads 
                and drive conversions.
              </p>

              {/* Video Tutorials & Walkthroughs */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Play className="w-6 h-6 text-primary" />
                  Video Tutorials & Walkthroughs
                </h2>
                <p className="text-muted-foreground mb-4">
                  Interactive step-by-step guides to help you master the Funnel Builder. Click any tutorial to expand.
                </p>
                <div className="space-y-3">
                  <AnimatedWalkthrough
                    id="create-funnel"
                    title="Creating Your First Funnel"
                    steps={[
                      {
                        icon: <MousePointer className="w-4 h-4 text-blue-500" />,
                        title: "Navigate to Funnels",
                        description: "Click 'Funnels' in the main navigation to access your funnel dashboard."
                      },
                      {
                        icon: <Zap className="w-4 h-4 text-yellow-500" />,
                        title: "Click Create Funnel",
                        description: "Use 'Create Funnel' for manual setup or 'Create with AI' for AI-assisted generation."
                      },
                      {
                        icon: <Palette className="w-4 h-4 text-purple-500" />,
                        title: "Choose a Template",
                        description: "Select from 24 industry templates or start with a blank canvas."
                      },
                      {
                        icon: <Settings className="w-4 h-4 text-gray-500" />,
                        title: "Configure Settings",
                        description: "Set your funnel name, slug, and basic settings for SEO and branding."
                      },
                      {
                        icon: <Eye className="w-4 h-4 text-green-500" />,
                        title: "Preview & Publish",
                        description: "Review your funnel and click Publish to make it live."
                      }
                    ]}
                  />

                  <AnimatedWalkthrough
                    id="add-landing"
                    title="Building a Landing Page Step"
                    steps={[
                      {
                        icon: <Layers className="w-4 h-4 text-blue-500" />,
                        title: "Add a Landing Page Step",
                        description: "Click '+ Add Step' and select 'Landing Page' from the step types."
                      },
                      {
                        icon: <Palette className="w-4 h-4 text-purple-500" />,
                        title: "Choose Template or Build Custom",
                        description: "Pick from pre-built layouts or start fresh with an empty page."
                      },
                      {
                        icon: <Target className="w-4 h-4 text-orange-500" />,
                        title: "Add Sections",
                        description: "Build your page with Hero, Features, Testimonials, CTA, Forms, and more."
                      },
                      {
                        icon: <Settings className="w-4 h-4 text-gray-500" />,
                        title: "Customize Each Section",
                        description: "Edit text, upload images, adjust colors, and configure layouts."
                      },
                      {
                        icon: <Eye className="w-4 h-4 text-green-500" />,
                        title: "Preview Your Page",
                        description: "See how your landing page looks on desktop and mobile devices."
                      }
                    ]}
                  />

                  <AnimatedWalkthrough
                    id="embed-form"
                    title="Embedding Forms in Funnels"
                    steps={[
                      {
                        icon: <Layers className="w-4 h-4 text-blue-500" />,
                        title: "Create Form Step or Section",
                        description: "Add a Form step to your funnel, or add a Form Embed section to a landing page."
                      },
                      {
                        icon: <MousePointer className="w-4 h-4 text-purple-500" />,
                        title: "Select Your Form",
                        description: "Choose from your existing FormsEdge forms to embed."
                      },
                      {
                        icon: <Settings className="w-4 h-4 text-gray-500" />,
                        title: "Configure Display Options",
                        description: "Set the form height, padding, and presentation mode (classic or conversational)."
                      },
                      {
                        icon: <ArrowRight className="w-4 h-4 text-green-500" />,
                        title: "Automatic Progression",
                        description: "Forms automatically advance visitors to the next funnel step on submission."
                      }
                    ]}
                  />

                  <AnimatedWalkthrough
                    id="ab-testing"
                    title="Setting Up A/B Tests"
                    steps={[
                      {
                        icon: <Target className="w-4 h-4 text-blue-500" />,
                        title: "Select a Landing Page Step",
                        description: "A/B testing is available for landing page steps in your funnel."
                      },
                      {
                        icon: <TrendingUp className="w-4 h-4 text-purple-500" />,
                        title: "Open A/B Test Manager",
                        description: "Click the A/B testing icon in the step settings panel."
                      },
                      {
                        icon: <Layers className="w-4 h-4 text-orange-500" />,
                        title: "Create Variants",
                        description: "Add variant B, C, etc. with different headlines, images, or layouts."
                      },
                      {
                        icon: <Settings className="w-4 h-4 text-gray-500" />,
                        title: "Set Traffic Split",
                        description: "Allocate traffic percentages between your control and variants."
                      },
                      {
                        icon: <BarChart3 className="w-4 h-4 text-green-500" />,
                        title: "Monitor Results",
                        description: "Track conversion rates for each variant in the analytics dashboard."
                      }
                    ]}
                  />

                  <AnimatedWalkthrough
                    id="analytics"
                    title="Analyzing Funnel Performance"
                    steps={[
                      {
                        icon: <BarChart3 className="w-4 h-4 text-blue-500" />,
                        title: "Open Funnel Analytics",
                        description: "Click 'Analytics' from the funnel card menu or funnel editor."
                      },
                      {
                        icon: <Eye className="w-4 h-4 text-purple-500" />,
                        title: "Review Overview Metrics",
                        description: "See total views, completion rate, and overall conversion percentage."
                      },
                      {
                        icon: <Target className="w-4 h-4 text-orange-500" />,
                        title: "Analyze Step Performance",
                        description: "View drop-off rates and completion percentages for each step."
                      },
                      {
                        icon: <TrendingUp className="w-4 h-4 text-green-500" />,
                        title: "Identify Bottlenecks",
                        description: "Find steps with high drop-off rates and optimize them for better conversions."
                      }
                    ]}
                  />
                </div>

                {/* Quick Tips Card */}
                <Card className="mt-6 p-4 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border-blue-500/30">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-full bg-blue-500/20 flex-shrink-0">
                      <Sparkles className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm mb-1">Pro Tip: Use AI to Get Started Fast</h3>
                      <p className="text-xs text-muted-foreground">
                        Describe your funnel in natural language and let AI generate the complete structure. 
                        Try: "Create a lead capture funnel for a web design agency with landing page, contact form, and thank you page."
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

              {/* Who Is This For Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Users className="w-6 h-6 text-primary" />
                  Who Is This For?
                </h2>
                <div className="grid md:grid-cols-3 gap-4">
                  <Card className="p-4 border-emerald-500/30 bg-emerald-500/5">
                    <div className="flex items-center gap-3 mb-2">
                      <Briefcase className="w-5 h-5 text-emerald-600" />
                      <h3 className="font-semibold">Freelancers</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Capture client leads, showcase services, and book consultations with professional funnels.
                    </p>
                  </Card>
                  <Card className="p-4 border-emerald-500/30 bg-emerald-500/5">
                    <div className="flex items-center gap-3 mb-2">
                      <Users className="w-5 h-5 text-emerald-600" />
                      <h3 className="font-semibold">Agencies</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Manage multiple client campaigns, create white-label funnels, and track conversions at scale.
                    </p>
                  </Card>
                  <Card className="p-4 border-emerald-500/30 bg-emerald-500/5">
                    <div className="flex items-center gap-3 mb-2">
                      <Target className="w-5 h-5 text-emerald-600" />
                      <h3 className="font-semibold">Solo Entrepreneurs</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Build your email list, launch products, and grow your business with high-converting funnels.
                    </p>
                  </Card>
                </div>
              </section>

              {/* Getting Started Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-primary" />
                  Getting Started
                </h2>
                <div className="space-y-4">
                  <Card className="p-4">
                    <h3 className="font-semibold mb-2">1. Access the Funnel Dashboard</h3>
                    <p className="text-muted-foreground mb-3">
                      Navigate to the <strong>Funnels</strong> section from your main dashboard. You can access it via 
                      the navigation menu or by clicking "Funnels" in the header.
                    </p>
                  </Card>
                  
                  <Card className="p-4">
                    <h3 className="font-semibold mb-2">2. Create a New Funnel</h3>
                    <p className="text-muted-foreground mb-3">
                      Click <strong>"Create Funnel"</strong> or use <strong>"Create with AI"</strong> to generate 
                      a complete funnel from a description. The AI understands your industry and can suggest 
                      optimal funnel structures.
                    </p>
                  </Card>
                  
                  <Card className="p-4">
                    <h3 className="font-semibold mb-2">3. Choose a Template (Optional)</h3>
                    <p className="text-muted-foreground mb-3">
                      Select from 24 industry-specific templates covering Lead Capture, SaaS, Real Estate, 
                      E-commerce, Agency, Education, Fitness, Restaurant, and more.
                    </p>
                  </Card>
                  
                  <Card className="p-4">
                    <h3 className="font-semibold mb-2">4. Build Your Funnel Steps</h3>
                    <p className="text-muted-foreground mb-3">
                      Add and configure steps: Landing Pages, Forms, Thank You screens, Redirects, and Booking integrations.
                      Drag to reorder steps and customize each one to match your conversion goals.
                    </p>
                  </Card>
                </div>
              </section>

              {/* Step Types Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Target className="w-6 h-6 text-primary" />
                  Funnel Step Types
                </h2>
                <div className="space-y-4">
                  <Card className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded bg-blue-500/20">
                        <Globe className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Landing Page</h3>
                        <p className="text-muted-foreground text-sm">
                          Build engaging landing pages with Hero sections, Features, Testimonials, CTAs, 
                          embedded forms, text blocks, images, videos, and QR codes. Choose from templates 
                          or build from scratch.
                        </p>
                      </div>
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded bg-purple-500/20">
                        <Palette className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Form</h3>
                        <p className="text-muted-foreground text-sm">
                          Embed any of your FormsEdge forms into the funnel. Forms automatically advance 
                          to the next step upon submission, creating a seamless user experience.
                        </p>
                      </div>
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded bg-green-500/20">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Thank You</h3>
                        <p className="text-muted-foreground text-sm">
                          Customize thank-you messages with headlines, descriptions, social sharing options, 
                          and optional redirect delays to other pages.
                        </p>
                      </div>
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded bg-orange-500/20">
                        <ArrowRight className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Redirect</h3>
                        <p className="text-muted-foreground text-sm">
                          Send users to external URLs after completing steps. Pass URL parameters for tracking 
                          and attribution across your marketing stack.
                        </p>
                      </div>
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded bg-pink-500/20">
                        <Zap className="w-5 h-5 text-pink-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Booking</h3>
                        <p className="text-muted-foreground text-sm">
                          Integrate with Calendly, Cal.com, or custom booking solutions. Let users schedule 
                          appointments directly within your funnel flow.
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>
              </section>

              {/* Landing Page Sections */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Palette className="w-6 h-6 text-primary" />
                  Landing Page Sections
                </h2>
                <p className="text-muted-foreground mb-4">
                  Each landing page can contain multiple sections. Add, remove, and reorder sections to create 
                  the perfect page layout:
                </p>
                <div className="grid md:grid-cols-2 gap-3">
                  {[
                    { name: "Hero", desc: "Eye-catching headers with backgrounds, images, and CTAs" },
                    { name: "Features", desc: "Showcase product or service features with icons" },
                    { name: "Testimonials", desc: "Social proof with customer quotes and avatars" },
                    { name: "CTA", desc: "Call-to-action blocks to drive conversions" },
                    { name: "Form Embed", desc: "Embed forms directly into landing pages" },
                    { name: "Text Block", desc: "Rich text content for descriptions" },
                    { name: "Image", desc: "Full-width or contained images" },
                    { name: "Video", desc: "YouTube and Vimeo embeds" },
                    { name: "QR Code", desc: "Dynamic QR codes for mobile engagement" }
                  ].map((section, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                      <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-medium">{section.name}</span>
                        <p className="text-xs text-muted-foreground">{section.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* AI Funnel Assistant */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-yellow-500" />
                  AI Funnel Assistant
                </h2>
                <Card className="p-6 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30">
                  <p className="text-muted-foreground mb-4">
                    Generate complete funnels using natural language. Simply describe what you need:
                  </p>
                  <ul className="space-y-2 mb-4">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-yellow-600" />
                      <span className="text-sm">"Create a lead capture funnel for a real estate agency"</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-yellow-600" />
                      <span className="text-sm">"Build a webinar registration funnel with landing page and confirmation"</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-yellow-600" />
                      <span className="text-sm">"Generate a SaaS free trial signup funnel"</span>
                    </li>
                  </ul>
                  <p className="text-sm text-muted-foreground">
                    The AI understands funnel structure, industry best practices, and can suggest optimal 
                    step sequences for maximum conversion.
                  </p>
                </Card>
              </section>

              {/* A/B Testing */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  A/B Testing
                </h2>
                <p className="text-muted-foreground mb-4">
                  Optimize your funnels with built-in A/B testing on landing page steps:
                </p>
                <ul className="space-y-2 mb-4">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                    <span>Create multiple variants of your landing page</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                    <span>Set traffic split percentages between variants</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                    <span>Track conversion rates for each variant</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                    <span>Automatically assign returning visitors to consistent variants</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                    <span>Start, pause, and end tests at any time</span>
                  </li>
                </ul>
              </section>

              {/* Analytics */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-primary" />
                  Funnel Analytics
                </h2>
                <p className="text-muted-foreground mb-4">
                  Access detailed analytics for each funnel:
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <h3 className="font-semibold mb-2">Step-Level Metrics</h3>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Views per step</li>
                      <li>• Completions per step</li>
                      <li>• Drop-off rates</li>
                      <li>• Time on each step</li>
                    </ul>
                  </Card>
                  <Card className="p-4">
                    <h3 className="font-semibold mb-2">Funnel Overview</h3>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Total funnel views</li>
                      <li>• Overall conversion rate</li>
                      <li>• Visitor journey tracking</li>
                      <li>• Session-based analytics</li>
                    </ul>
                  </Card>
                </div>
              </section>

              {/* Custom Domains */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Globe className="w-6 h-6 text-primary" />
                  Custom Domains
                </h2>
                <Card className="p-4 border-primary/30 bg-primary/5">
                  <p className="text-muted-foreground mb-3">
                    <strong>Pro and Enterprise users</strong> can connect custom domains to their funnels 
                    for a professional, branded experience.
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      <span>Use your own domain (e.g., offers.yourbrand.com)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      <span>Automatic SSL certificate provisioning</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      <span>Simple DNS configuration</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      <span>White-label appearance for clients</span>
                    </li>
                  </ul>
                </Card>
              </section>

              {/* Tips Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4">Tips for High-Converting Funnels</h2>
                <div className="space-y-3">
                  <Card className="p-4 bg-muted/50">
                    <h3 className="font-semibold mb-1">Keep it simple</h3>
                    <p className="text-sm text-muted-foreground">
                      Shorter funnels typically convert better. Only include steps that are essential to your goal.
                    </p>
                  </Card>
                  <Card className="p-4 bg-muted/50">
                    <h3 className="font-semibold mb-1">Write compelling headlines</h3>
                    <p className="text-sm text-muted-foreground">
                      Your hero headline is the first thing visitors see. Make it clear, benefit-focused, and action-oriented.
                    </p>
                  </Card>
                  <Card className="p-4 bg-muted/50">
                    <h3 className="font-semibold mb-1">Use social proof</h3>
                    <p className="text-sm text-muted-foreground">
                      Add testimonials, logos, or stats to build trust and credibility with your visitors.
                    </p>
                  </Card>
                  <Card className="p-4 bg-muted/50">
                    <h3 className="font-semibold mb-1">Test and iterate</h3>
                    <p className="text-sm text-muted-foreground">
                      Use A/B testing to experiment with headlines, images, and CTAs. Small changes can lead to big improvements.
                    </p>
                  </Card>
                </div>
              </section>

              {/* CTA */}
              <Card className="p-6 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500/30">
                <div className="text-center">
                  <h3 className="text-xl font-bold mb-2">Ready to Build Your First Funnel?</h3>
                  <p className="text-muted-foreground mb-4">
                    Start capturing more leads and driving conversions today.
                  </p>
                  <Button asChild className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700">
                    <Link to="/funnels">
                      Go to Funnels Dashboard
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </Card>

              <DocsFeedback />
            </div>
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default FunnelBuilderGuide;
