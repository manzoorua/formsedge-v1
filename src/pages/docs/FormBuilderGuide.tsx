import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DocsSidebar from "@/components/docs/DocsSidebar";
import DocsBreadcrumb from "@/components/docs/DocsBreadcrumb";
import DocsFeedback from "@/components/docs/DocsFeedback";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

const FormBuilderGuide = () => {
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
                  { label: "Form Builder Guide", href: "/docs/form-builder" }
                ]} 
              />

              <article className="prose prose-lg max-w-none">
                <h1 className="text-4xl font-bold mb-4">Form Builder Interface Guide</h1>
                
                <p className="text-xl text-muted-foreground mb-8">
                  Master the FormsEdge form builder with this comprehensive guide to the interface 
                  and all available features.
                </p>

                <h2 className="text-2xl font-bold mt-12 mb-4">Interface Overview</h2>
                <p className="mb-6">
                  The Form Builder consists of four main areas:
                </p>

                <div className="grid md:grid-cols-2 gap-4 mb-8">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2">1. Top Toolbar</h3>
                    <p className="text-sm text-muted-foreground">
                      Save status, preview, settings, and publish controls
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2">2. Field Palette (Left)</h3>
                    <p className="text-sm text-muted-foreground">
                      All available field types to drag onto your form
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2">3. Canvas (Center)</h3>
                    <p className="text-sm text-muted-foreground">
                      Where you build and arrange your form
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-bold mb-2">4. Settings Panel (Right)</h3>
                    <p className="text-sm text-muted-foreground">
                      Configure selected fields and form settings
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">AI Form Assistant</h2>
                <p className="mb-4">
                  Don't want to start with a blank canvas? Use our AI Form Assistant to generate complete 
                  forms from natural language descriptions—including complex features like validation rules, 
                  conditional logic, calculations, and multi-column layouts.
                </p>
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 mb-8 border border-yellow-200">
                  <div className="flex items-start gap-3 mb-4">
                    <Sparkles className="w-6 h-6 text-yellow-600 flex-shrink-0" />
                    <div>
                      <h3 className="font-bold mb-3">What AI Can Generate:</h3>
                      <ul className="space-y-2 text-sm">
                        <li>✓ Complete field structures with 25+ field types (text, email, matrix, file upload, etc.)</li>
                        <li>✓ Validation rules (email format, min/max length, required fields, custom messages)</li>
                        <li>✓ Conditional logic (show/hide fields based on responses)</li>
                        <li>✓ Calculations (totals, price formulas, scoring with formatting)</li>
                        <li>✓ Multi-column layouts (side-by-side fields, half-width, quarter-width)</li>
                        <li>✓ Presentation mode (Classic or Conversational)</li>
                        <li>✓ Design settings (colors, fonts, backgrounds, logos)</li>
                        <li>✓ Industry-appropriate questions and flow</li>
                      </ul>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    Access via Dashboard → "Generate with AI ✨" button
                  </p>
                  <Link to="/docs/ai-assistant" className="text-primary hover:underline text-sm font-medium">
                    Learn more about AI Form Assistant →
                  </Link>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Top Toolbar</h2>
                
                <h3 className="text-xl font-bold mt-8 mb-4">Auto-Save Indicator</h3>
                <p className="mb-4">
                  The toolbar shows your save status:
                </p>
                <ul className="space-y-2 mb-6">
                  <li><strong>Saved:</strong> All changes are saved to the cloud</li>
                  <li><strong>Saving...</strong> Changes are being synchronized</li>
                  <li><strong>Unsaved Changes:</strong> Some changes haven't been saved yet</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Preview Button</h3>
                <p className="mb-4">
                  Click to see how your form looks to respondents. Test functionality and responsive design.
                </p>

                <h3 className="text-xl font-bold mt-8 mb-4">Settings Button</h3>
                <p className="mb-4">
                  Access global form settings including:
                </p>
                <ul className="space-y-2 mb-6">
                  <li>Form title and description</li>
                  <li>Branding (colors, logo)</li>
                  <li>Thank you message</li>
                  <li>Email notifications</li>
                  <li>Response limits</li>
                  <li>URL parameters</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Publish Button</h3>
                <p className="mb-6">
                  Publish your form to make it live. Once published, you can share the link or embed it.
                </p>

                <h2 className="text-2xl font-bold mt-12 mb-4">Presentation Modes</h2>
                <p className="mb-4">
                  FormsEdge offers two presentation modes for displaying your forms:
                </p>

                <div className="grid md:grid-cols-2 gap-4 mb-8">
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-primary">
                    <h3 className="font-bold mb-2">Classic Mode</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      Traditional form layout showing all fields at once. Best for short forms 
                      or when respondents need to see the full context.
                    </p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• All fields visible simultaneously</li>
                      <li>• Multi-column grid layout support</li>
                      <li>• Quick form completion</li>
                    </ul>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-accent">
                    <h3 className="font-bold mb-2">Conversational Mode</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      One question at a time, Typeform-style experience. Increases engagement 
                      and completion rates for longer surveys.
                    </p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Single question focus</li>
                      <li>• Progress indicator</li>
                      <li>• Keyboard navigation (Enter to continue)</li>
                      <li>• Animated transitions</li>
                    </ul>
                  </div>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-8">
                  <h4 className="font-bold mb-2">How to Enable Conversational Mode</h4>
                  <ol className="text-sm text-muted-foreground space-y-2">
                    <li>1. Open your form in the Form Builder</li>
                    <li>2. Go to Settings (right sidebar)</li>
                    <li>3. Click on the "Layout" tab</li>
                    <li>4. Under "Presentation Mode", select "Conversational"</li>
                    <li>5. Save and publish your form</li>
                  </ol>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Field Types</h2>
                
                <h3 className="text-xl font-bold mt-8 mb-4">Input Fields</h3>
                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="font-bold">Text</h4>
                    <p className="text-sm text-muted-foreground">Single-line text input for names, titles, etc.</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Email</h4>
                    <p className="text-sm text-muted-foreground">Email input with built-in validation</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Phone</h4>
                    <p className="text-sm text-muted-foreground">Phone number with optional formatting</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Number</h4>
                    <p className="text-sm text-muted-foreground">Numeric input with min/max validation</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Textarea</h4>
                    <p className="text-sm text-muted-foreground">Multi-line text for longer responses</p>
                  </div>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Choice Fields</h3>
                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="font-bold">Radio Buttons</h4>
                    <p className="text-sm text-muted-foreground">Single selection from multiple options</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Checkboxes</h4>
                    <p className="text-sm text-muted-foreground">Multiple selections allowed</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Dropdown/Select</h4>
                    <p className="text-sm text-muted-foreground">Space-saving dropdown menu</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Multi-Select</h4>
                    <p className="text-sm text-muted-foreground">Dropdown with multiple selections</p>
                  </div>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Advanced Fields</h3>
                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="font-bold">File Upload</h4>
                    <p className="text-sm text-muted-foreground">Allow users to upload files (images, PDFs, etc.)</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Date Picker</h4>
                    <p className="text-sm text-muted-foreground">Calendar-based date selection</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Time Picker</h4>
                    <p className="text-sm text-muted-foreground">Time selection with AM/PM</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Rating</h4>
                    <p className="text-sm text-muted-foreground">Star or number-based ratings</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Slider</h4>
                    <p className="text-sm text-muted-foreground">Visual slider for numeric values</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Signature</h4>
                    <p className="text-sm text-muted-foreground">Digital signature capture</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Matrix</h4>
                    <p className="text-sm text-muted-foreground">Grid of questions with same answer options</p>
                  </div>
                  <div>
                    <h4 className="font-bold">QR Code</h4>
                    <p className="text-sm text-muted-foreground">Display dynamic QR codes from static values, URL parameters, or field values</p>
                  </div>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">QR Code Configuration</h3>
                <p className="mb-4">
                  QR code fields allow you to display scannable codes in your forms. Configure them with:
                </p>
                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="font-bold">Data Source</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 mt-1">
                      <li><strong>Static Value:</strong> Fixed URL or text (e.g., your website link)</li>
                      <li><strong>URL Parameter:</strong> Dynamic value from URL (e.g., ?trackingId=123)</li>
                      <li><strong>Field Reference (Recall):</strong> Value from another form field</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold">Frame Styles</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 mt-1">
                      <li><strong>None:</strong> Plain QR code without decoration</li>
                      <li><strong>Simple Frame:</strong> Rounded border with optional icon and label</li>
                      <li><strong>Button Frame:</strong> Pill-shaped "SCAN ME" button at bottom</li>
                      <li><strong>Shopping Bag:</strong> Decorative bag shape for retail use</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold">Display Settings</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 mt-1">
                      <li><strong>Size:</strong> Small (128px), Medium (192px), Large (256px), or Custom</li>
                      <li><strong>Error Correction:</strong> L (7%), M (15%), Q (25%), H (30%) - higher = more scannable</li>
                      <li><strong>Colors:</strong> Customize foreground and background colors</li>
                      <li><strong>Margin:</strong> Toggle quiet zone around QR code</li>
                    </ul>
                  </div>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Content Fields</h3>
                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="font-bold">Section/Heading</h4>
                    <p className="text-sm text-muted-foreground">Organize forms with section headers</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Divider</h4>
                    <p className="text-sm text-muted-foreground">Visual separator between sections</p>
                  </div>
                  <div>
                    <h4 className="font-bold">HTML</h4>
                    <p className="text-sm text-muted-foreground">Custom HTML content for rich formatting</p>
                  </div>
                  <div>
                    <h4 className="font-bold">Page Break</h4>
                    <p className="text-sm text-muted-foreground">Split forms into multiple pages</p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Field Configuration</h2>
                
                <h3 className="text-xl font-bold mt-8 mb-4">General Settings</h3>
                <p className="mb-4">
                  Every field has these basic settings:
                </p>
                <ul className="space-y-2 mb-6">
                  <li><strong>Label:</strong> The question or prompt displayed to users</li>
                  <li><strong>Description:</strong> Optional help text under the label</li>
                  <li><strong>Placeholder:</strong> Example text shown in input fields</li>
                  <li><strong>Required:</strong> Make the field mandatory</li>
                  <li><strong>Width:</strong> Control field width (25%, 50%, 75%, 100%)</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Validation Rules</h3>
                <p className="mb-4">
                  Add validation to ensure data quality:
                </p>
                <ul className="space-y-2 mb-6">
                  <li><strong>Min/Max Length:</strong> Character limits for text fields</li>
                  <li><strong>Min/Max Value:</strong> Numeric ranges</li>
                  <li><strong>Pattern Matching:</strong> Regular expressions for custom validation</li>
                  <li><strong>File Size Limits:</strong> Maximum upload size</li>
                  <li><strong>Allowed File Types:</strong> Restrict upload formats</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Conditional Logic</h3>
                <p className="mb-4">
                  Show or hide fields based on other answers:
                </p>
                <ol className="space-y-2 mb-6">
                  <li>Select a field to add logic to</li>
                  <li>Click "Add Logic" in the Logic tab</li>
                  <li>Choose the condition (show/hide when...)</li>
                  <li>Select the trigger field and value</li>
                </ol>

                <div className="bg-muted/50 rounded-lg p-4 mb-8">
                  <p className="text-sm"><strong>Example:</strong> Show "Company Name" field only when user selects "Business" as customer type.</p>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Calculations</h3>
                <p className="mb-6">
                  Perform math operations on numeric fields to calculate totals, prices, scores, etc.
                </p>

                <h2 className="text-2xl font-bold mt-12 mb-4">Field Layout Controls</h2>
                <p className="mb-4">
                  Control how fields are sized and positioned within your form grid:
                </p>
                
                <h3 className="text-xl font-bold mt-8 mb-4">Field Width</h3>
                <p className="mb-4">
                  Adjust how much horizontal space a field takes:
                </p>
                <ul className="space-y-2 mb-6">
                  <li><strong>25% (Quarter):</strong> Compact fields like checkboxes or short numbers</li>
                  <li><strong>50% (Half):</strong> Side-by-side layout for related fields (e.g., First/Last Name)</li>
                  <li><strong>75% (Three-Quarter):</strong> Larger fields with some space</li>
                  <li><strong>100% (Full):</strong> Full-width fields (default)</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Field Alignment</h3>
                <p className="mb-4">
                  For display-only fields like QR codes, headings, paragraphs, and ratings, you can control horizontal alignment:
                </p>
                <ul className="space-y-2 mb-6">
                  <li><strong>Left:</strong> Align to the left edge (default)</li>
                  <li><strong>Center:</strong> Center within the field's column</li>
                  <li><strong>Right:</strong> Align to the right edge</li>
                </ul>
                <div className="bg-muted/50 rounded-lg p-4 mb-8">
                  <p className="text-sm"><strong>Note:</strong> Alignment is stored in the field's styling settings and persists across preview, published forms, and embeds.</p>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Canvas Operations</h2>
                
                <h3 className="text-xl font-bold mt-8 mb-4">Adding Fields</h3>
                <ul className="space-y-2 mb-6">
                  <li>Drag a field from the palette to the canvas</li>
                  <li>Drop it between existing fields to insert</li>
                  <li>Drop at the end to append</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Reordering Fields</h3>
                <ul className="space-y-2 mb-6">
                  <li>Click and hold the drag handle (⋮⋮) on any field</li>
                  <li>Drag to a new position</li>
                  <li>Release to drop</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Duplicating Fields</h3>
                <ul className="space-y-2 mb-6">
                  <li>Click the duplicate icon on the field toolbar</li>
                  <li>Creates an exact copy below the original</li>
                  <li>Useful for repetitive fields</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Deleting Fields</h3>
                <ul className="space-y-2 mb-6">
                  <li>Click the delete icon on the field toolbar</li>
                  <li>Confirm deletion</li>
                  <li>Field and its data are removed</li>
                </ul>

                <h2 className="text-2xl font-bold mt-12 mb-4">Keyboard Shortcuts</h2>
                <div className="bg-muted/50 rounded-lg p-6 mb-8">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="font-mono text-sm mb-1"><kbd className="px-2 py-1 bg-background border rounded">Ctrl/Cmd + S</kbd></p>
                      <p className="text-sm text-muted-foreground">Save form</p>
                    </div>
                    <div>
                      <p className="font-mono text-sm mb-1"><kbd className="px-2 py-1 bg-background border rounded">Ctrl/Cmd + P</kbd></p>
                      <p className="text-sm text-muted-foreground">Preview form</p>
                    </div>
                    <div>
                      <p className="font-mono text-sm mb-1"><kbd className="px-2 py-1 bg-background border rounded">Delete</kbd></p>
                      <p className="text-sm text-muted-foreground">Delete selected field</p>
                    </div>
                    <div>
                      <p className="font-mono text-sm mb-1"><kbd className="px-2 py-1 bg-background border rounded">Ctrl/Cmd + D</kbd></p>
                      <p className="text-sm text-muted-foreground">Duplicate field</p>
                    </div>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Best Practices</h2>
                <ul className="space-y-3 mb-8">
                  <li><strong>Keep it simple:</strong> Only ask for information you truly need</li>
                  <li><strong>Logical order:</strong> Arrange fields in a natural flow</li>
                  <li><strong>Clear labels:</strong> Use simple, descriptive field labels</li>
                  <li><strong>Help text:</strong> Add descriptions for complex fields</li>
                  <li><strong>Mobile-first:</strong> Test on mobile devices regularly</li>
                  <li><strong>Save often:</strong> Auto-save is enabled but manual saves are instant</li>
                </ul>
              </article>

              <DocsFeedback />

              <div className="mt-12 border-t border-border pt-8">
                <h3 className="text-xl font-bold mb-4">Related Guides</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Link to="/docs/url-parameters">
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center justify-between">
                          URL Parameters
                          <ArrowRight className="w-5 h-5" />
                        </CardTitle>
                        <CardDescription>
                          Capture context data from URL parameters and hidden fields
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                  <Link to="/docs/embedding">
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center justify-between">
                          Embedding Forms
                          <ArrowRight className="w-5 h-5" />
                        </CardTitle>
                        <CardDescription>
                          Learn how to embed your forms on websites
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

export default FormBuilderGuide;
