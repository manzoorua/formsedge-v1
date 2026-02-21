import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DocsSidebar from "@/components/docs/DocsSidebar";
import DocsBreadcrumb from "@/components/docs/DocsBreadcrumb";
import DocsFeedback from "@/components/docs/DocsFeedback";
import { Link } from "react-router-dom";
import { ExternalLink, Users, Zap, Shield, ArrowRight, CheckCircle } from "lucide-react";

const CRMsedgeGuide = () => {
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
                  { label: "Integrations", href: "/docs/integrations" },
                  { label: "CRMsedge", href: "/docs/crmsedge" }
                ]} 
              />

              <article className="prose prose-lg max-w-none">
                <h1 className="text-4xl font-bold mb-4">CRMsedge Integration Guide</h1>
                
                <p className="text-xl text-muted-foreground mb-8">
                  Automatically create and update CRM contacts from your FormsEdge form submissions with CRMsedge.
                </p>

                <div className="bg-gradient-to-r from-cyan-500/10 to-primary/10 border border-cyan-500/20 rounded-xl p-6 mb-8">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-cyan-500 rounded-lg">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-2">What is CRMsedge?</h3>
                      <p className="text-muted-foreground">
                        CRMsedge is a standalone CRM SaaS application designed to work seamlessly with FormsEdge. 
                        When integrated, form submissions automatically create or update contacts in your CRM, 
                        providing a complete lead management solution without any manual data entry.
                      </p>
                    </div>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Key Benefits</h2>
                <div className="grid md:grid-cols-2 gap-4 mb-8">
                  <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-bold mb-1">Automatic Contact Creation</h3>
                      <p className="text-sm text-muted-foreground">
                        New form submissions instantly create contacts in CRMsedge
                      </p>
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-bold mb-1">Smart Deduplication</h3>
                      <p className="text-sm text-muted-foreground">
                        Existing contacts are updated instead of creating duplicates
                      </p>
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-bold mb-1">Activity Timeline</h3>
                      <p className="text-sm text-muted-foreground">
                        Every form submission is logged in the contact's activity feed
                      </p>
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-bold mb-1">Secure HMAC Verification</h3>
                      <p className="text-sm text-muted-foreground">
                        All webhook requests are cryptographically signed for security
                      </p>
                    </div>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">How It Works</h2>
                <div className="bg-muted rounded-lg p-6 mb-8">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">1</div>
                      <div>
                        <span className="font-semibold">User submits a form</span>
                        <span className="text-muted-foreground"> → FormsEdge captures the response</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">2</div>
                      <div>
                        <span className="font-semibold">Webhook triggered</span>
                        <span className="text-muted-foreground"> → FormsEdge sends data to CRMsedge with HMAC signature</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">3</div>
                      <div>
                        <span className="font-semibold">CRMsedge verifies signature</span>
                        <span className="text-muted-foreground"> → Ensures request is authentic</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">4</div>
                      <div>
                        <span className="font-semibold">Contact upserted</span>
                        <span className="text-muted-foreground"> → Creates new contact or updates existing one</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold text-sm shrink-0">✓</div>
                      <div>
                        <span className="font-semibold">Activity logged</span>
                        <span className="text-muted-foreground"> → Form submission appears in contact timeline</span>
                      </div>
                    </div>
                  </div>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Setup Instructions</h2>

                <h3 className="text-xl font-bold mt-8 mb-4">Step 1: Get Your CRMsedge Credentials</h3>
                <ol className="space-y-3 mb-6">
                  <li>Log in to your CRMsedge account</li>
                  <li>Navigate to <strong>Settings → Integrations → FormsEdge</strong></li>
                  <li>Click <strong>"Generate Webhook Credentials"</strong></li>
                  <li>Copy your <strong>Webhook URL</strong> and <strong>Webhook Secret</strong></li>
                </ol>
                
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-6">
                  <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                    💡 Keep your webhook secret safe! It's used to verify that requests are genuinely from FormsEdge.
                  </p>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Step 2: Connect in FormsEdge</h3>
                <ol className="space-y-3 mb-6">
                  <li>Open the form you want to connect in FormsEdge</li>
                  <li>Go to the <strong>Integrations</strong> tab</li>
                  <li>Click <strong>"Add Integration"</strong></li>
                  <li>Select <strong>"CRMsedge"</strong> from the available integrations</li>
                  <li>Enter your integration name (e.g., "My CRM Connection")</li>
                  <li>Paste your <strong>CRMsedge Webhook URL</strong></li>
                  <li>Paste your <strong>Webhook Secret</strong></li>
                  <li>Click <strong>"Save Integration"</strong></li>
                </ol>

                <div className="bg-muted rounded-lg p-4 mb-6">
                  <p className="text-sm text-muted-foreground">
                    <strong>Example Webhook URL format:</strong><br />
                    <code className="text-xs bg-background px-2 py-1 rounded">
                      https://your-crmsedge-instance.com/api/webhook/org-abc123
                    </code>
                  </p>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Step 3: Test the Integration</h3>
                <ol className="space-y-3 mb-6">
                  <li>Submit a test response to your form</li>
                  <li>Check the integration logs in FormsEdge (Integrations tab → View Logs)</li>
                  <li>Verify the contact appears in CRMsedge</li>
                </ol>

                <h2 className="text-2xl font-bold mt-12 mb-4">Data Mapping</h2>
                <p className="mb-4">
                  CRMsedge automatically maps form fields to contact properties based on field labels and types:
                </p>
                
                <div className="overflow-x-auto mb-8">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Form Field Type</th>
                        <th className="text-left py-3 px-4">CRMsedge Property</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b">
                        <td className="py-3 px-4">Email field</td>
                        <td className="py-3 px-4"><code>email</code> (primary identifier)</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-3 px-4">Name / Full Name</td>
                        <td className="py-3 px-4"><code>full_name</code></td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-3 px-4">Phone / Phone Number</td>
                        <td className="py-3 px-4"><code>phone</code></td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-3 px-4">Company / Organization</td>
                        <td className="py-3 px-4"><code>company</code></td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-3 px-4">Other fields</td>
                        <td className="py-3 px-4">Stored in <code>custom_fields</code></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Webhook Payload Structure</h2>
                <p className="mb-4">
                  FormsEdge sends the following payload to CRMsedge on each form submission:
                </p>
                <div className="bg-muted rounded-lg p-4 mb-6">
                  <pre className="text-sm font-mono overflow-x-auto">
{`{
  "event_id": "evt_abc123",
  "event_type": "form_response",
  "created_at": "2024-11-21T10:32:15Z",
  "form_response": {
    "id": "resp_xyz789",
    "form_id": "form_456",
    "form_title": "Contact Form",
    "status": "complete",
    "submitted_at": "2024-11-21T10:32:15Z",
    "answers": [
      {
        "field": {
          "id": "field_1",
          "label": "Email Address",
          "type": "email"
        },
        "value": "jane@example.com"
      },
      {
        "field": {
          "id": "field_2",
          "label": "Full Name",
          "type": "text"
        },
        "value": "Jane Smith"
      }
    ]
  }
}`}
                  </pre>
                </div>

                <h2 className="text-2xl font-bold mt-12 mb-4">Security</h2>
                
                <div className="flex items-start gap-4 bg-muted/50 rounded-lg p-4 mb-6">
                  <Shield className="h-6 w-6 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-bold mb-2">HMAC Signature Verification</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Every webhook request includes an <code>X-FormsEdge-Signature</code> header containing 
                      an HMAC-SHA256 signature. CRMsedge verifies this signature using your webhook secret 
                      to ensure requests are authentic.
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <strong>Signature format:</strong> <code>sha256=&lt;hex_digest&gt;</code>
                    </p>
                  </div>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Idempotency</h3>
                <p className="mb-6">
                  Each webhook includes a unique <code>event_id</code>. CRMsedge tracks processed event IDs 
                  to prevent duplicate processing if the same webhook is delivered multiple times.
                </p>

                <h2 className="text-2xl font-bold mt-12 mb-4">Troubleshooting</h2>

                <h3 className="text-xl font-bold mt-8 mb-4">Integration Not Triggering</h3>
                <ul className="space-y-2 mb-6">
                  <li>✓ Verify the integration is enabled (toggle should be on)</li>
                  <li>✓ Check that the webhook URL is correct</li>
                  <li>✓ Ensure your CRMsedge account is active</li>
                  <li>✓ Review the integration logs for error messages</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Signature Verification Failed</h3>
                <ul className="space-y-2 mb-6">
                  <li>✓ Confirm the webhook secret matches in both FormsEdge and CRMsedge</li>
                  <li>✓ Regenerate credentials if you've changed the secret</li>
                  <li>✓ Ensure no whitespace was copied with the secret</li>
                </ul>

                <h3 className="text-xl font-bold mt-8 mb-4">Contact Not Created</h3>
                <ul className="space-y-2 mb-6">
                  <li>✓ Ensure your form has an email field (required for contact identification)</li>
                  <li>✓ Check CRMsedge webhook logs for processing errors</li>
                  <li>✓ Verify the email value is valid in the form submission</li>
                </ul>

                <h2 className="text-2xl font-bold mt-12 mb-4">Need Help?</h2>
                <p className="mb-4">
                  If you're experiencing issues with your CRMsedge integration:
                </p>
                <ul className="space-y-2 mb-8">
                  <li>Check the <Link to="/docs/troubleshooting" className="text-primary hover:underline">Troubleshooting Guide</Link></li>
                  <li>Review the <Link to="/docs/integrations" className="text-primary hover:underline">General Integrations Guide</Link></li>
                  <li><Link to="/contact" className="text-primary hover:underline">Contact our support team</Link></li>
                </ul>
              </article>

              <DocsFeedback />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CRMsedgeGuide;
