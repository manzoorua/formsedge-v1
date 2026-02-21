import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DocsSidebar from "@/components/docs/DocsSidebar";
import DocsBreadcrumb from "@/components/docs/DocsBreadcrumb";
import DocsFeedback from "@/components/docs/DocsFeedback";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Lightbulb, Zap, CheckCircle2 } from "lucide-react";

const AIFormAssistantGuide = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-[250px,1fr] gap-12">
            <DocsSidebar />

            <div>
              <DocsBreadcrumb 
                items={[
                  { label: "Docs", href: "/docs" },
                  { label: "Building Forms", href: "/docs/form-builder" },
                  { label: "AI Form Assistant", href: "/docs/ai-assistant" }
                ]} 
              />

              <article className="prose prose-lg max-w-none">
                <div className="flex items-center gap-3 mb-4">
                  <Sparkles className="w-10 h-10 text-yellow-500" />
                  <h1 className="text-4xl font-bold mb-0">AI Form Assistant</h1>
                </div>
                
                <p className="text-xl text-muted-foreground mb-8">
                  Generate complete, professional forms in seconds using natural language. 
                  Just describe what you need, and our AI creates it for you.
                </p>

                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-6 mb-8">
                  <h3 className="text-lg font-bold mb-2 flex items-center text-yellow-800">
                    <Zap className="w-5 h-5 mr-2" />
                    Industry-First RAG-Powered Generation
                  </h3>
                  <p className="text-sm text-yellow-800 mb-0">
                    Our AI Form Assistant uses RAG (Retrieval-Augmented Generation) technology to understand 
                    FormsEdge's full capabilities. It knows all 22+ field types, presentation modes, design options, 
                    and can suggest industry-appropriate questions for your specific use case.
                  </p>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">How to Access</h2>
                <ol className="space-y-3 mb-6">
                  <li>Log in to your FormsEdge account</li>
                  <li>Navigate to your <strong>Dashboard</strong></li>
                  <li>Click the <strong>"Generate with AI ✨"</strong> button</li>
                  <li>Describe your form in the chat interface</li>
                  <li>Review the generated form preview</li>
                  <li>Click <strong>"Use This Form"</strong> to create it</li>
                </ol>

                <h2 className="text-2xl font-bold mt-12 mb-4">What AI Can Generate</h2>
                <div className="grid md:grid-cols-2 gap-4 mb-8">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2 flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2 text-success" />
                      Complete Field Structures
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Text, email, phone, dropdowns, checkboxes, file uploads, ratings, signatures, matrix grids, QR codes, and 25+ field types
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2 flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2 text-success" />
                      Validation Rules
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Email format, min/max length, number ranges, required fields, custom error messages
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2 flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2 text-success" />
                      Conditional Logic
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Show/hide fields based on responses, create branching flows, personalize form experience
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2 flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2 text-success" />
                      Calculations
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Automatic totals, price calculations, scoring formulas, with currency and percentage formatting
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2 flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2 text-success" />
                      Presentation Mode
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Classic (all fields at once) or Conversational (one question at a time, Typeform-style)
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2 flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2 text-success" />
                      Multi-Column Layouts
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Side-by-side fields, half-width and quarter-width options for compact, professional forms
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2 flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2 text-success" />
                      Design Settings
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Colors, fonts, backgrounds (color/gradient/image), logos, and styling that match your brand
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2 flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2 text-success" />
                      Industry-Appropriate Questions
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Smart suggestions based on your use case (healthcare, education, business, e-commerce, etc.)
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Tips for Better Results</h2>
                
                <div className="space-y-4 mb-8">
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold mb-1">Be Specific About Your Use Case</h4>
                        <p className="text-sm text-muted-foreground mb-0">
                          Instead of "create a form", say "create a patient intake form for a dental clinic"
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold mb-1">Mention Specific Field Types</h4>
                        <p className="text-sm text-muted-foreground mb-0">
                          "Include a file upload for documents and a signature field at the end"
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold mb-1">Specify Presentation Mode</h4>
                        <p className="text-sm text-muted-foreground mb-0">
                          "Make it conversational" for one-question-at-a-time experience
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold mb-1">Request Design Preferences</h4>
                        <p className="text-sm text-muted-foreground mb-0">
                          "Use a professional blue color scheme" or "make it modern and minimal"
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Example Prompts</h2>
                
                <h3 className="text-xl font-bold mt-8 mb-4">Basic Forms</h3>
                <div className="space-y-4 mb-8">
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-primary">
                    <p className="font-medium mb-1">Lead Capture</p>
                    <p className="text-sm text-muted-foreground italic">
                      "Create a lead capture form for a SaaS company. Ask for name, email, company, and how they heard about us. Make it conversational."
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-accent">
                    <p className="font-medium mb-1">Event Registration</p>
                    <p className="text-sm text-muted-foreground italic">
                      "Build an event registration form with name, email, phone, dietary restrictions, and t-shirt size. Include payment information collection."
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-success">
                    <p className="font-medium mb-1">Customer Feedback</p>
                    <p className="text-sm text-muted-foreground italic">
                      "Create a customer satisfaction survey with a 5-star rating, NPS question, and open-ended feedback field. Keep it short."
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-chart-4">
                    <p className="font-medium mb-1">Job Application</p>
                    <p className="text-sm text-muted-foreground italic">
                      "Design a job application form for a marketing position. Include resume upload, portfolio link, salary expectations, and availability date."
                    </p>
                  </div>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Complex Forms with Advanced Features</h3>
                <div className="space-y-4 mb-8">
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-primary">
                    <p className="font-medium mb-1">Product Order with Calculations</p>
                    <p className="text-sm text-muted-foreground italic">
                      "Create a product order form with quantity and price fields that automatically calculate the total. Show shipping options only if total is over $50. Add email validation and make all fields required."
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-accent">
                    <p className="font-medium mb-1">Conditional Business Form</p>
                    <p className="text-sm text-muted-foreground italic">
                      "Build a job application where 'Years of Experience' field appears only if employment status is 'Employed'. Put first and last name side-by-side, and add minimum 2 character validation on name fields."
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-success">
                    <p className="font-medium mb-1">Survey with Matrix Grid</p>
                    <p className="text-sm text-muted-foreground italic">
                      "Create a satisfaction survey with a matrix grid asking about Product Quality, Customer Service, and Value using a 1-5 scale. Include email validation and make it required."
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-chart-4">
                    <p className="font-medium mb-1">Multi-Column Registration</p>
                    <p className="text-sm text-muted-foreground italic">
                      "Design an event registration form with name fields in half-width side-by-side layout. Show 'Company' field only when 'Attendee Type' is 'Business'. Calculate the total ticket price based on attendee count."
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Generation Limits by Plan</h2>
                <div className="bg-card border border-border rounded-lg overflow-hidden mb-8">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-4 font-semibold">Plan</th>
                        <th className="text-left p-4 font-semibold">Monthly Generations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr>
                        <td className="p-4">Free</td>
                        <td className="p-4">3 generations</td>
                      </tr>
                      <tr>
                        <td className="p-4">Pro</td>
                        <td className="p-4">20 generations</td>
                      </tr>
                      <tr>
                        <td className="p-4">Enterprise</td>
                        <td className="p-4 font-medium text-primary">Unlimited</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 mb-8">
                  <p className="text-sm"><strong>Note:</strong> Generation limits reset at the start of each billing cycle. You can always create forms manually without using AI generations.</p>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">After Generation</h2>
                <p className="mb-4">
                  Once the AI generates your form, you can:
                </p>
                <ul className="space-y-2 mb-8">
                  <li><strong>Edit freely:</strong> Modify any field, add more questions, or adjust settings</li>
                  <li><strong>Change design:</strong> Update colors, fonts, backgrounds, and branding</li>
                  <li><strong>Refine logic:</strong> Adjust conditional rules, validation messages, and calculations</li>
                  <li><strong>Adjust layout:</strong> Change field widths, reorder questions, or add sections</li>
                  <li><strong>Set up integrations:</strong> Connect webhooks and third-party tools</li>
                  <li><strong>Publish immediately:</strong> Your form is ready to share—including all advanced features</li>
                </ul>

                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-8">
                  <p className="text-sm"><strong>💡 Pro Tip:</strong> AI-generated validation rules, conditional logic, and calculations are fully functional immediately. You can test them in preview mode before publishing!</p>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Troubleshooting</h2>
                <div className="space-y-4 mb-8">
                  <div className="bg-card border border-border rounded-lg p-4">
                    <h4 className="font-bold mb-2">AI not generating expected fields?</h4>
                    <p className="text-sm text-muted-foreground">
                      Try being more specific in your prompt. Mention exact field types you need (e.g., "include a date picker" or "add a file upload field").
                    </p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <h4 className="font-bold mb-2">Validation or conditional logic not working?</h4>
                    <p className="text-sm text-muted-foreground">
                      Be explicit in your prompt: "Add email validation", "Show field X only when field Y equals Z", or "Calculate total price from quantity times unit price". Use clear, logical statements.
                    </p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <h4 className="font-bold mb-2">Calculations not appearing?</h4>
                    <p className="text-sm text-muted-foreground">
                      Mention calculation explicitly: "Calculate the total by multiplying quantity and price" or "Show running sum of all numeric fields". Specify format needed (currency, percentage, number).
                    </p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <h4 className="font-bold mb-2">Fields not showing side-by-side?</h4>
                    <p className="text-sm text-muted-foreground">
                      Request layout explicitly: "Put first and last name side-by-side", "Make address fields half-width", or "Use two-column layout for contact info".
                    </p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <h4 className="font-bold mb-2">Generation limit reached?</h4>
                    <p className="text-sm text-muted-foreground">
                      Wait for your billing cycle to reset, upgrade to a higher plan, or create forms manually using templates or the form builder.
                    </p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <h4 className="font-bold mb-2">Feature not available?</h4>
                    <p className="text-sm text-muted-foreground">
                      The AI Form Assistant may be temporarily disabled by your administrator. Contact support if the issue persists.
                    </p>
                  </div>
                </div>
              </article>

              <DocsFeedback />

              <div className="mt-12 border-t border-border pt-8">
                <h3 className="text-xl font-bold mb-4">Related Guides</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Link to="/docs/form-builder">
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center justify-between">
                          Form Builder Guide
                          <ArrowRight className="w-5 h-5" />
                        </CardTitle>
                        <CardDescription>
                          Learn to customize and enhance your AI-generated forms
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                  <Link to="/docs/building-first-form">
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center justify-between">
                          Build Your First Form
                          <ArrowRight className="w-5 h-5" />
                        </CardTitle>
                        <CardDescription>
                          Step-by-step tutorial for creating forms manually
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AIFormAssistantGuide;
