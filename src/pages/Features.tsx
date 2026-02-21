import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { Check, Zap, Shield, BarChart3, Palette, Users, Globe, Code, HelpCircle, Sparkles, QrCode, Store, Utensils, Calendar, Wand2, MessageSquare, Bot, Rocket, Target, TrendingUp, Briefcase } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import qrBuilderPreview from "@/assets/qr-builder-preview.png";
import aiFeatureCollage from "@/assets/ai-features-collage.png";

const Features = () => {
  const featureCategories = [
    {
      title: "AI & Automation",
      description: "Let AI do the heavy lifting for form creation",
      icon: Sparkles,
      features: [
        "AI Form Assistant",
        "Natural language form generation",
        "Industry-specific suggestions",
        "Smart field recommendations",
        "RAG-powered knowledge base",
        "Instant form creation"
      ]
    },
    {
      title: "Form Builder",
      description: "Create beautiful forms with our intuitive drag-and-drop builder",
      icon: Palette,
      features: [
        "Drag-and-drop interface",
        "Real-time preview",
        "Conditional logic",
        "Custom styling",
        "Mobile responsive",
        "Multi-page forms"
      ]
    },
    {
      title: "Analytics & Insights",
      description: "Understand your form performance with detailed analytics",
      icon: BarChart3,
      features: [
        "Response tracking",
        "Conversion analytics",
        "Drop-off analysis",
        "Export to CSV/Excel",
        "Real-time reporting",
        "Custom dashboards"
      ]
    },
    {
      title: "Security & Compliance",
      description: "Enterprise-grade security for your form data",
      icon: Shield,
      features: [
        "GDPR compliance",
        "Data encryption",
        "SSL protection",
        "Spam filtering",
        "Data residency",
        "Access controls"
      ]
    },
    {
      title: "Integrations",
      description: "Connect with your favorite tools and services",
      icon: Zap,
      features: [
        "6,000+ apps via Zapier",
        "Native integrations",
        "Webhook support",
        "API access",
        "Real-time sync",
        "Custom connections"
      ]
    },
    {
      title: "Collaboration",
      description: "Work together with your team on form creation",
      icon: Users,
      features: [
        "Team workspaces",
        "Role-based permissions",
        "Shared templates",
        "Comment system",
        "Version history",
        "Activity logs"
      ]
    },
    {
      title: "Publishing & Sharing",
      description: "Share your forms anywhere on the web",
      icon: Globe,
      features: [
        "Custom domains",
        "Embed anywhere",
        "Social sharing",
        "Dynamic QR codes with custom frames",
        "Popup forms",
        "Widget integration"
      ]
    }
  ];

  const comparisonFeatures = [
    { name: "Form fields", free: "Basic fields", pro: "All field types + custom" },
    { name: "Responses per month", free: "100", pro: "Unlimited" },
    { name: "File uploads", free: "10MB total", pro: "10GB per form" },
    { name: "Custom branding", free: "✗", pro: "✓" },
    { name: "Analytics", free: "Basic", pro: "Advanced" },
    { name: "Integrations", free: "Limited", pro: "All integrations" },
    { name: "Support", free: "Community", pro: "Priority support" }
  ];

  const faqs = [
    {
      question: "What can the AI Form Assistant do?",
      answer: "The AI Form Assistant creates complete forms from natural language descriptions. It understands FormsEdge's 25+ field types, presentation modes (Classic & Conversational), design options, and can suggest industry-appropriate questions. Describe your needs like 'Create a patient intake form for a dental clinic' and get a working form in seconds."
    },
    {
      question: "Can I add QR codes to my forms?",
      answer: "Yes! FormsEdge is one of the few form builders with native QR code field support. Add dynamic QR codes linking to your website, product pages, menus, or booking systems. Choose from decorative frames (Simple, Button, Shopping Bag), customize colors, and even pull QR values from URL parameters or other form fields for personalized tracking. Perfect for restaurants, retailers, and event organizers."
    },
    {
      question: "How does the drag-and-drop builder work?",
      answer: "Our intuitive builder lets you add fields by simply dragging them onto your form canvas. You can rearrange, customize, and preview changes in real-time without any coding knowledge. It's as easy as building with blocks!"
    },
    {
      question: "Can I use conditional logic to show/hide fields?",
      answer: "Yes! Create smart forms with conditional logic that shows or hides fields based on user responses. Build branching paths, calculate scores, and direct users to different endings based on their answers."
    },
    {
      question: "What types of forms can I create?",
      answer: "You can create any type of form including surveys, lead capture forms, contact forms, registration forms, quizzes, order forms, feedback forms, application forms, and more. Our 500+ templates cover most use cases."
    },
    {
      question: "How do integrations work?",
      answer: "Connect your forms to 6,000+ apps through Zapier, or use native integrations with popular tools like Google Sheets, Slack, and Calendly. Data flows automatically when someone submits a form - no manual export needed."
    },
    {
      question: "Can I customize the look and feel of my forms?",
      answer: "Absolutely! Customize colors, fonts, backgrounds, button styles, and layouts to match your brand. Add your logo, use custom domains, and remove our branding on Pro plans for a completely white-label experience."
    },
    {
      question: "Are forms mobile-responsive automatically?",
      answer: "Yes! Every form is automatically optimized for mobile, tablet, and desktop. Our responsive design ensures your forms look perfect and work smoothly on any device with touch-friendly controls."
    },
    {
      question: "What analytics can I track?",
      answer: "Track views, submissions, conversion rates, completion times, drop-off points, and field-level analytics. See where users abandon forms and optimize for better results with our advanced analytics dashboard (Pro plan)."
    },
    {
      question: "Can multiple team members work on the same form?",
      answer: "Yes! With our Team Collaboration feature (Pro plan), multiple team members can work together on forms, share templates, manage responses, and assign roles with different permission levels."
    },
    {
      question: "Is my data secure and GDPR compliant?",
      answer: "Yes! We store all data on secure EU AWS servers with end-to-end encryption. We're fully GDPR compliant with data processing agreements, right to deletion, data export, and privacy controls built-in."
    },
    {
      question: "Can I embed forms on my website?",
      answer: "Yes! Embed forms using three flexible modes: inline (directly in your page), popup (modal overlay), or slider (side tab trigger). Choose your website platform (WordPress, Squarespace, Webflow, Shopify, Wix, or HTML) and get step-by-step embedding instructions tailored to your platform. Works everywhere!"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-16 pb-10 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Everything You Need to Build
            <span className="bg-gradient-primary bg-clip-text text-transparent"> Amazing Forms</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            From simple contact forms to complex surveys, our feature-rich platform helps you create, 
            customize, and optimize forms that convert visitors into customers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/auth">Start Building Free</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-10 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-4">Powerful Features for Every Use Case</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Whether you're a startup or enterprise, our comprehensive feature set scales with your needs.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featureCategories.map((category, index) => {
              const Icon = category.icon;
              return (
                <Card key={index} className="h-full">
                  <CardHeader>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle>{category.title}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {category.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI-Powered Form Generation Showcase Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-amber-500/5 via-amber-500/10 to-amber-500/5 border-y border-amber-500/20">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600">
              <Sparkles className="w-3 h-3 mr-1" />
              Industry First
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-amber-600 to-amber-500 bg-clip-text text-transparent">AI-Powered</span> Form Generation
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Skip the blank canvas. Describe what you need in plain English—get a complete, professional form in seconds.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-400">
                  <Wand2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">RAG-Powered Intelligence</h3>
                  <p className="text-muted-foreground">
                    Our AI understands 25+ field types, presentation modes, industry templates, and form design best practices. It doesn't just generate—it designs.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-400">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Natural Language to Form</h3>
                  <p className="text-muted-foreground">
                    "Create a customer feedback form with rating scales and follow-up questions" → Done. Multi-turn conversation lets you refine until it's perfect.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-400">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Available on All Plans</h3>
                  <p className="text-muted-foreground">
                    AI form generation isn't locked behind enterprise pricing. Every tier gets access—from free to enterprise.
                  </p>
                </div>
              </div>

              <Card className="p-4 bg-gradient-to-r from-amber-500/10 to-amber-500/5 border-amber-500/30">
                <div className="space-y-3">
                  <p className="font-medium text-amber-700 dark:text-amber-400">AI understands:</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="border-amber-500/30 text-amber-700 dark:text-amber-400">25+ field types</Badge>
                    <Badge variant="outline" className="border-amber-500/30 text-amber-700 dark:text-amber-400">Presentation modes</Badge>
                    <Badge variant="outline" className="border-amber-500/30 text-amber-700 dark:text-amber-400">Industry templates</Badge>
                    <Badge variant="outline" className="border-amber-500/30 text-amber-700 dark:text-amber-400">Design best practices</Badge>
                  </div>
                </div>
              </Card>
            </div>

            {/* AI Features Collage Image */}
            <div className="flex justify-center">
              <Card className="p-4 bg-gradient-to-br from-background to-amber-500/5 border-amber-500/20 shadow-lg">
                <img 
                  src={aiFeatureCollage} 
                  alt="AI Form Assistant generating forms from natural language"
                  className="w-full max-w-md h-auto rounded-lg shadow-md"
                />
                <p className="text-center text-sm text-muted-foreground mt-3">
                  AI Form Assistant: Describe your form, get it instantly
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* QR Code Showcase Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-pink-500/5 via-purple-500/10 to-pink-500/5 border-y border-pink-500/20">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white border-pink-600">
              <QrCode className="w-3 h-3 mr-1" />
              Unique Feature
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Drive Mobile Engagement with <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">Dynamic QR Codes</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Enable businesses to connect customers directly to their digital content through scannable QR codes embedded in any form.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-pink-500/20 text-pink-700 dark:text-pink-400">
                  <Utensils className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Restaurants & Hospitality</h3>
                  <p className="text-muted-foreground">
                    Link directly to digital menus, reservation systems, or special offers. Customers scan and order instantly.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-pink-500/20 text-pink-700 dark:text-pink-400">
                  <Store className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Retailers & E-commerce</h3>
                  <p className="text-muted-foreground">
                    Connect customers to product pages, promotional landing pages, or loyalty programs with a single scan.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-pink-500/20 text-pink-700 dark:text-pink-400">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Service Providers & Events</h3>
                  <p className="text-muted-foreground">
                    Share booking links, event tickets, or contact vCards. Perfect for check-ins and instant scheduling.
                  </p>
                </div>
              </div>

              <Card className="p-4 bg-gradient-to-r from-pink-500/10 to-purple-500/5 border-pink-500/30">
                <div className="space-y-3">
                  <p className="font-medium text-pink-700 dark:text-pink-400">Customization options:</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="border-pink-500/30 text-pink-700 dark:text-pink-400">Decorative frames</Badge>
                    <Badge variant="outline" className="border-pink-500/30 text-pink-700 dark:text-pink-400">Custom colors</Badge>
                    <Badge variant="outline" className="border-pink-500/30 text-pink-700 dark:text-pink-400">Dynamic data sources</Badge>
                    <Badge variant="outline" className="border-pink-500/30 text-pink-700 dark:text-pink-400">Multiple sizes</Badge>
                  </div>
                </div>
              </Card>
            </div>

            {/* QR Builder Preview Image */}
            <div className="flex justify-center">
              <Card className="p-4 bg-gradient-to-br from-background to-pink-500/5 border-pink-500/20 shadow-lg">
                <img 
                  src={qrBuilderPreview} 
                  alt="QR code field in form builder with customization options"
                  className="w-full max-w-md h-auto rounded-lg shadow-md"
                />
                <p className="text-center text-sm text-muted-foreground mt-3">
                  QR code field with frame customization in the form builder
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Marketing Funnels Showcase Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-emerald-500/5 via-teal-500/10 to-emerald-500/5 border-y border-emerald-500/20">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-emerald-600">
              <Rocket className="w-3 h-3 mr-1" />
              New Feature
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Marketing Funnels</span> for Growing Businesses
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Build complete lead capture and sales funnels with landing pages, multi-step forms, and thank-you screens. 
              Perfect for freelancers, agencies, and solo entrepreneurs.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Built for Freelancers & Agencies</h3>
                  <p className="text-muted-foreground">
                    Manage multiple client projects with ease. Create professional funnels that capture leads, nurture prospects, and drive conversions—all from one dashboard.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                  <Target className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Complete Conversion Flows</h3>
                  <p className="text-muted-foreground">
                    Landing pages, multi-step forms, thank-you screens, redirects, and booking integrations. Build entire customer journeys without switching tools.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">A/B Testing & Analytics</h3>
                  <p className="text-muted-foreground">
                    Optimize your funnels with built-in A/B testing and detailed analytics. Track views, conversions, and drop-off rates at every step.
                  </p>
                </div>
              </div>

              <Card className="p-4 bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border-emerald-500/30">
                <div className="space-y-3">
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">24 industry templates including:</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400">Lead Capture</Badge>
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400">SaaS</Badge>
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400">Real Estate</Badge>
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400">Agency</Badge>
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400">E-commerce</Badge>
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400">Education</Badge>
                  </div>
                </div>
              </Card>
            </div>

            {/* Funnel Benefits Card */}
            <div className="flex justify-center">
              <Card className="p-6 bg-gradient-to-br from-background to-emerald-500/5 border-emerald-500/20 shadow-lg max-w-md">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-emerald-500/20">
                      <Rocket className="w-6 h-6 text-emerald-600" />
                    </div>
                    <h3 className="font-bold text-lg">Why Funnels?</h3>
                  </div>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground text-sm">2-3x higher conversion rates vs standalone forms</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground text-sm">Guide visitors through a structured journey</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground text-sm">Reduce bounce rates with engaging content</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground text-sm">Custom branding & white-label options</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground text-sm">Custom domains for professional appearance</span>
                    </li>
                  </ul>
                  <Button className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700" asChild>
                    <Link to="/funnels">Start Building Funnels →</Link>
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-10 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-4">Free vs Pro Features</h2>
            <p className="text-lg text-muted-foreground">
              Start free and upgrade when you need more advanced features.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-card rounded-lg border overflow-hidden">
              <div className="grid grid-cols-3 gap-0">
                <div className="p-6 border-r">
                  <h3 className="font-semibold text-foreground">Feature</h3>
                </div>
                <div className="p-6 border-r text-center">
                  <h3 className="font-semibold text-foreground">Free Forever</h3>
                </div>
                <div className="p-6 text-center bg-primary/5">
                  <h3 className="font-semibold text-foreground">Pro</h3>
                  <Badge className="mt-1">Most Popular</Badge>
                </div>
              </div>
              
              {comparisonFeatures.map((feature, index) => (
                <div key={index} className="grid grid-cols-3 gap-0 border-t">
                  <div className="p-4 border-r">
                    <span className="text-sm text-foreground">{feature.name}</span>
                  </div>
                  <div className="p-4 border-r text-center">
                    <span className="text-sm text-muted-foreground">{feature.free}</span>
                  </div>
                  <div className="p-4 text-center bg-primary/5">
                    <span className="text-sm font-medium text-foreground">{feature.pro}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-10 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Common Questions About
              <span className="block bg-gradient-primary bg-clip-text text-transparent">
                Our Features
              </span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Everything you need to know about what FormsEdge can do for you.
            </p>
          </div>

        <div className="max-w-4xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-b">
                <AccordionTrigger className="text-left hover:no-underline py-4 px-6">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="font-semibold text-base text-foreground">
                      {faq.question}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4">
                  <p className="text-muted-foreground text-sm leading-relaxed pl-8">
                    {faq.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-10 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to Build Your First Form?
          </h2>
          <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
            Join thousands of businesses using FormsEdge to collect data, generate leads, and grow their business.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/auth">Start Free Trial</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/templates">Browse Templates</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Features;
