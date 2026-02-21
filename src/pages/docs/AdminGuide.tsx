import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DocsSidebar from "@/components/docs/DocsSidebar";
import DocsBreadcrumb from "@/components/docs/DocsBreadcrumb";
import DocsFeedback from "@/components/docs/DocsFeedback";
import { 
  Shield, 
  LayoutDashboard, 
  MessageSquare, 
  Building2, 
  Gift, 
  FileText, 
  Bot, 
  Sparkles, 
  CreditCard, 
  Users, 
  Settings, 
  Database,
  Bell,
  Search,
  Download,
  AlertTriangle,
  CheckCircle,
  Info,
  Lock
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const AdminGuide = () => {
  const breadcrumbItems = [
    { label: "Docs", href: "/docs" },
    { label: "Admin Guide", href: "/docs/admin-guide" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex gap-8">
          <div className="hidden lg:block w-64 flex-shrink-0">
            <DocsSidebar />
          </div>
          
          <div className="flex-1 max-w-4xl">
            <DocsBreadcrumb items={breadcrumbItems} />
            
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <h1 className="text-4xl font-bold mb-4 flex items-center gap-3">
                <Shield className="w-10 h-10 text-primary" />
                Admin User Guide
              </h1>
              
              <p className="text-xl text-muted-foreground mb-8">
                Complete documentation for managing the FormsEdge admin panel, including user management, system configuration, and platform monitoring.
              </p>

              {/* Table of Contents */}
              <div className="bg-muted/50 rounded-lg p-6 mb-8">
                <h2 className="text-lg font-semibold mb-4">Table of Contents</h2>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                  <li><a href="#introduction" className="text-primary hover:underline">Introduction</a></li>
                  <li><a href="#overview-dashboard" className="text-primary hover:underline">Overview Dashboard</a></li>
                  <li><a href="#contact-submissions" className="text-primary hover:underline">Contact Submissions</a></li>
                  <li><a href="#company-settings" className="text-primary hover:underline">Company Settings</a></li>
                  <li><a href="#referral-system" className="text-primary hover:underline">Referral System</a></li>
                  <li><a href="#form-templates" className="text-primary hover:underline">Form Templates</a></li>
                  <li><a href="#chatbot-settings" className="text-primary hover:underline">Chatbot Settings</a></li>
                  <li><a href="#ai-settings" className="text-primary hover:underline">AI Form Assistant Settings</a></li>
                  <li><a href="#billing" className="text-primary hover:underline">Billing & Subscriptions</a></li>
                  <li><a href="#user-management" className="text-primary hover:underline">User Management</a></li>
                  <li><a href="#system-config" className="text-primary hover:underline">System Configuration</a></li>
                  <li><a href="#best-practices" className="text-primary hover:underline">Best Practices & Security</a></li>
                </ol>
              </div>

              {/* Section 1: Introduction */}
              <section id="introduction" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Shield className="w-6 h-6 text-primary" />
                  1. Introduction
                </h2>
                
                <h3 className="text-lg font-semibold mb-2">Who is this guide for?</h3>
                <p className="mb-4">
                  This guide is intended for <strong>System Administrators</strong> and <strong>Super Admins</strong> who have access to the FormsEdge admin panel. Admin privileges are required to access these features.
                </p>

                <h3 className="text-lg font-semibold mb-2">How to Access the Admin Panel</h3>
                <ol className="list-decimal list-inside space-y-2 mb-4">
                  <li>Log in to your FormsEdge account with admin credentials</li>
                  <li>Click on your profile avatar in the top-right corner</li>
                  <li>Select <strong>"Admin Panel"</strong> from the dropdown menu</li>
                  <li>Alternatively, navigate directly to <code className="bg-muted px-2 py-1 rounded">/admin</code></li>
                </ol>

                <Alert className="mb-4">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    If you don't see the "Admin Panel" option, contact your system administrator to grant you admin access.
                  </AlertDescription>
                </Alert>

                <h3 className="text-lg font-semibold mb-2">Navigation Overview</h3>
                <p className="mb-4">
                  The admin panel features a collapsible sidebar with the following sections:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li><strong>Overview</strong> - Platform statistics at a glance</li>
                  <li><strong>Contact Submissions</strong> - Manage contact form inquiries</li>
                  <li><strong>Company Settings</strong> - Configure company information</li>
                  <li><strong>Referrals</strong> - Manage referral program</li>
                  <li><strong>Templates</strong> - Manage form templates</li>
                  <li><strong>Chatbot</strong> - Configure RAGcanvas integration</li>
                  <li><strong>AI Settings</strong> - Manage AI Form Assistant</li>
                  <li><strong>Billing</strong> - View subscription and revenue data</li>
                  <li><strong>User Management</strong> - Manage users and admins</li>
                  <li><strong>System Config</strong> - Configure system-wide settings</li>
                </ul>
              </section>

              {/* Section 2: Overview Dashboard */}
              <section id="overview-dashboard" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <LayoutDashboard className="w-6 h-6 text-primary" />
                  2. Overview Dashboard
                </h2>
                
                <p className="mb-4">
                  The Overview dashboard provides a quick snapshot of your platform's health and activity.
                </p>

                <h3 className="text-lg font-semibold mb-2">Platform Statistics</h3>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">User Metrics</h4>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      <li>Total Users - All registered accounts</li>
                      <li>Active Admins - Users with admin privileges</li>
                    </ul>
                  </div>
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Form Metrics</h4>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      <li>Total Forms - All forms created</li>
                      <li>Total Responses - All form submissions</li>
                    </ul>
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-2">Referral Statistics</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li><strong>Active Referral Codes</strong> - Currently usable referral codes</li>
                  <li><strong>Total Referrals</strong> - Completed referral signups</li>
                  <li><strong>Pending Rewards</strong> - Rewards awaiting payout</li>
                </ul>
              </section>

              {/* Section 3: Contact Submissions */}
              <section id="contact-submissions" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <MessageSquare className="w-6 h-6 text-primary" />
                  3. Contact Submissions
                </h2>
                
                <p className="mb-4">
                  Manage all contact form submissions from your website's contact page.
                </p>

                <h3 className="text-lg font-semibold mb-2">Viewing Submissions</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>View all submissions in a sortable table</li>
                  <li>Click any row to expand and view full details</li>
                  <li>See submitter name, email, company, and inquiry type</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Filtering & Search</h3>
                <div className="flex items-start gap-2 mb-4">
                  <Search className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="mb-2">Use the search box to find submissions by:</p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      <li>Name or email</li>
                      <li>Company name</li>
                      <li>Message content</li>
                    </ul>
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-2">Status Management</h3>
                <p className="mb-2">Track submission progress through these statuses:</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">New</span>
                  <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-full text-sm">In Progress</span>
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full text-sm">Resolved</span>
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-full text-sm">Closed</span>
                </div>

                <h3 className="text-lg font-semibold mb-2">Internal Notes</h3>
                <p className="mb-4">
                  Add private notes to submissions for team collaboration. Notes are only visible to admins.
                </p>

                <h3 className="text-lg font-semibold mb-2">Export to CSV</h3>
                <div className="flex items-start gap-2 mb-4">
                  <Download className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <p>Export all or filtered submissions to CSV for external analysis or record-keeping.</p>
                </div>
              </section>

              {/* Section 4: Company Settings */}
              <section id="company-settings" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-primary" />
                  4. Company Settings
                </h2>
                
                <p className="mb-4">
                  Configure your company's contact information displayed on the public contact page.
                </p>

                <h3 className="text-lg font-semibold mb-2">Address Configuration</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Address Line 1 (street address)</li>
                  <li>Address Line 2 (suite, floor, etc.)</li>
                  <li>City, State, ZIP</li>
                  <li>Country</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Phone Numbers</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li><strong>Sales Phone</strong> - For sales inquiries</li>
                  <li><strong>Support Phone</strong> - For customer support</li>
                  <li><strong>Emergency Phone</strong> - For urgent matters</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Email Addresses</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li><strong>General Email</strong> - Main contact email</li>
                  <li><strong>Sales Email</strong> - Sales team email</li>
                  <li><strong>Support Email</strong> - Support team email</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Business Hours</h3>
                <p className="mb-4">
                  Set your business hours to display on the contact page (e.g., "Monday - Friday, 9 AM - 5 PM EST").
                </p>

                <Alert className="mb-4">
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Changes are saved immediately when you click "Save Changes". The public contact page will update in real-time.
                  </AlertDescription>
                </Alert>
              </section>

              {/* Section 5: Referral System */}
              <section id="referral-system" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Gift className="w-6 h-6 text-primary" />
                  5. Referral System
                </h2>
                
                <p className="mb-4">
                  Manage your referral program including codes, tracking, and reward processing.
                </p>

                <h3 className="text-lg font-semibold mb-2">Managing Referral Codes</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>View all referral codes and their owners</li>
                  <li>See usage count for each code</li>
                  <li>Activate or deactivate codes</li>
                  <li>Set maximum usage limits</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Tracking Referrals</h3>
                <p className="mb-4">
                  Monitor referral activity including:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Referrer and referred user information</li>
                  <li>Referral date and status</li>
                  <li>Whether the referred user has subscribed</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Processing Rewards</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>View pending rewards awaiting payout</li>
                  <li>Mark rewards as paid once processed</li>
                  <li>Track reward history and amounts</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Referral Settings</h3>
                <p className="mb-4">
                  Configure program parameters such as reward amounts, eligibility requirements, and payout thresholds.
                </p>
              </section>

              {/* Section 6: Form Templates */}
              <section id="form-templates" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-primary" />
                  6. Form Templates
                </h2>
                
                <p className="mb-4">
                  Create and manage form templates that users can select when creating new forms.
                </p>

                <h3 className="text-lg font-semibold mb-2">Creating Templates</h3>
                <ol className="list-decimal list-inside space-y-1 mb-4">
                  <li>Click "Add Template" button</li>
                  <li>Enter template title and description</li>
                  <li>Select a category (e.g., Surveys, Registration, Feedback)</li>
                  <li>Add tags for discoverability</li>
                  <li>Define the template's form structure (fields, settings)</li>
                  <li>Save the template</li>
                </ol>

                <h3 className="text-lg font-semibold mb-2">Template Categories</h3>
                <p className="mb-2">Organize templates into categories for easier browsing:</p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Surveys & Feedback</li>
                  <li>Registration & Signup</li>
                  <li>Lead Generation</li>
                  <li>HR & Recruitment</li>
                  <li>Events & RSVP</li>
                  <li>Healthcare & Medical</li>
                  <li>Education</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Featured Templates</h3>
                <p className="mb-4">
                  Mark templates as "Featured" to highlight them on the template selection page for users.
                </p>
              </section>

              {/* Section 7: Chatbot Settings */}
              <section id="chatbot-settings" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Bot className="w-6 h-6 text-primary" />
                  7. Chatbot Settings
                </h2>
                
                <p className="mb-4">
                  Configure the RAGcanvas chatbot integration for your platform.
                </p>

                <h3 className="text-lg font-semibold mb-2">Enabling/Disabling Chatbot</h3>
                <p className="mb-4">
                  Toggle the chatbot on or off for all users. When disabled, the chatbot widget will not appear on any pages.
                </p>

                <h3 className="text-lg font-semibold mb-2">Widget Configuration</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li><strong>Widget URL</strong> - The RAGcanvas embed URL</li>
                  <li><strong>Position</strong> - Where the widget appears (bottom-right, bottom-left)</li>
                  <li><strong>Theme</strong> - Light or dark mode</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Display Mode Settings</h3>
                <p className="mb-4">
                  Choose how the chatbot widget behaves:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li><strong>Always visible</strong> - Widget button always shown</li>
                  <li><strong>On hover</strong> - Widget appears on page hover</li>
                  <li><strong>On specific pages</strong> - Control which pages show the widget</li>
                </ul>

                <Alert className="mb-4">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    The chatbot is automatically hidden on embedded forms to prevent interference with form submission.
                  </AlertDescription>
                </Alert>
              </section>

              {/* Section 8: AI Settings */}
              <section id="ai-settings" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-primary" />
                  8. AI Form Assistant Settings
                </h2>
                
                <p className="mb-4">
                  Configure the AI-powered form generation feature.
                </p>

                <h3 className="text-lg font-semibold mb-2">Feature Toggle</h3>
                <p className="mb-4">
                  Enable or disable the AI Form Assistant globally. When disabled, users will not see the "Generate with AI" option.
                </p>

                <h3 className="text-lg font-semibold mb-2">System Prompt</h3>
                <p className="mb-4">
                  Edit the system prompt that guides AI form generation behavior. This controls how the AI interprets user requests and generates forms.
                </p>

                <h3 className="text-lg font-semibold mb-2">RAG Knowledge Base</h3>
                <p className="mb-4">
                  Manage the knowledge base that informs AI generation. The knowledge base includes:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Field type definitions and use cases</li>
                  <li>Presentation mode options</li>
                  <li>Design capabilities</li>
                  <li>Industry-specific templates</li>
                  <li>Form design best practices</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Per-Tier Generation Limits</h3>
                <div className="bg-muted/50 p-4 rounded-lg mb-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Tier</th>
                        <th className="text-left py-2">Monthly Limit</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td className="py-2">Free</td><td>3 generations</td></tr>
                      <tr><td className="py-2">Pro</td><td>20 generations</td></tr>
                      <tr><td className="py-2">Enterprise</td><td>Unlimited</td></tr>
                    </tbody>
                  </table>
                </div>

                <h3 className="text-lg font-semibold mb-2">Usage Analytics</h3>
                <p className="mb-4">
                  View AI usage statistics including top users by generation count and monthly usage trends.
                </p>
              </section>

              {/* Section 9: Billing */}
              <section id="billing" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <CreditCard className="w-6 h-6 text-primary" />
                  9. Billing & Subscriptions
                </h2>
                
                <p className="mb-4">
                  Monitor subscription activity and revenue metrics.
                </p>

                <h3 className="text-lg font-semibold mb-2">Revenue Metrics</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li><strong>MRR</strong> - Monthly Recurring Revenue</li>
                  <li><strong>ARR</strong> - Annual Recurring Revenue</li>
                  <li><strong>Total Revenue</strong> - Lifetime revenue</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Subscription Overview</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Active subscriptions count</li>
                  <li>Canceled subscriptions</li>
                  <li>Subscription breakdown by tier</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Subscriber Search</h3>
                <p className="mb-4">
                  Search subscribers by email, name, or subscription tier to find specific accounts.
                </p>

                <h3 className="text-lg font-semibold mb-2">Failed Payments</h3>
                <p className="mb-4">
                  Monitor failed payment attempts and take action to recover revenue.
                </p>

                <h3 className="text-lg font-semibold mb-2">Webhook Event Logs</h3>
                <p className="mb-4">
                  View Stripe webhook events for debugging payment issues.
                </p>
              </section>

              {/* Section 10: User Management */}
              <section id="user-management" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Users className="w-6 h-6 text-primary" />
                  10. User Management
                </h2>
                
                <p className="mb-4">
                  Manage users, send notifications, and administer admin roles.
                </p>

                <h3 className="text-lg font-semibold mb-2">Searching Users</h3>
                <p className="mb-4">
                  Use the search box to find users by email or name. Results show subscription status and account creation date.
                </p>

                <h3 className="text-lg font-semibold mb-2">User Details</h3>
                <p className="mb-4">
                  Click on a user to view detailed information:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Profile information (name, email, company)</li>
                  <li>Subscription status and tier</li>
                  <li>Forms created and response counts</li>
                  <li>Account activity history</li>
                  <li>Support notes</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Support Notes</h3>
                <p className="mb-4">
                  Add internal notes about users for support team reference. Notes are only visible to admins.
                </p>

                <h3 className="text-lg font-semibold mb-2">Sending Notifications</h3>
                <div className="flex items-start gap-2 mb-4">
                  <Bell className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="mb-2">Send notifications to users:</p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      <li><strong>Individual</strong> - Send to a specific user</li>
                      <li><strong>Bulk</strong> - Select multiple users and send at once</li>
                    </ul>
                  </div>
                </div>
                <p className="mb-4">
                  Notification options include type (message, announcement, alert), priority level, and optional action URL.
                </p>

                <h3 className="text-lg font-semibold mb-2">Admin Management</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li><strong>View Admins</strong> - See all users with admin privileges</li>
                  <li><strong>Promote to Admin</strong> - Grant admin or moderator role</li>
                  <li><strong>Remove Admin</strong> - Revoke admin privileges</li>
                </ul>

                <Alert className="mb-4" variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    The system prevents removing the last admin to ensure there's always at least one administrator.
                  </AlertDescription>
                </Alert>
              </section>

              {/* Section 11: System Configuration */}
              <section id="system-config" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Settings className="w-6 h-6 text-primary" />
                  11. System Configuration
                </h2>
                
                <p className="mb-4">
                  Configure system-wide settings across multiple categories.
                </p>

                <h3 className="text-lg font-semibold mb-2">Feature Flags</h3>
                <p className="mb-4">
                  Toggle global features on or off:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>AI Form Assistant</li>
                  <li>Referral Program</li>
                  <li>Analytics Features</li>
                  <li>Diagnostic Tools</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Tier Limits</h3>
                <p className="mb-4">
                  Configure limits for each subscription tier:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Maximum forms per user</li>
                  <li>Maximum responses per form</li>
                  <li>Organization member limits</li>
                  <li>AI generation limits</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">SMTP Settings</h3>
                <p className="mb-4">
                  Configure email server settings for transactional emails (notifications, password resets, etc.).
                </p>

                <h3 className="text-lg font-semibold mb-2">Security Settings</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Maximum login attempts before lockout</li>
                  <li>Session timeout duration</li>
                  <li>Password requirements (length, complexity)</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Pricing Configuration</h3>
                <p className="mb-4">
                  Update subscription pricing without code changes:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Monthly and yearly prices per tier</li>
                  <li>Stripe Price IDs for checkout</li>
                  <li>Custom yearly pricing with savings calculation</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Database Maintenance</h3>
                <div className="flex items-start gap-2 mb-4">
                  <Database className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="mb-2">Maintain database health:</p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      <li><strong>Run Cleanup</strong> - Manually trigger cleanup of expired data</li>
                      <li><strong>View History</strong> - See past cleanup operations</li>
                      <li><strong>Monitor Tables</strong> - Check table sizes and health status</li>
                    </ul>
                  </div>
                </div>

                <p className="mb-4">Cleanup operations include:</p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Expired rate limits (older than 24 hours)</li>
                  <li>Old security logs (older than 90 days)</li>
                  <li>Successful webhook logs (older than 30 days)</li>
                  <li>Expired form locks</li>
                  <li>Expired partial submissions</li>
                </ul>
              </section>

              {/* Section 12: Best Practices */}
              <section id="best-practices" className="mb-12">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Lock className="w-6 h-6 text-primary" />
                  12. Best Practices & Security
                </h2>

                <h3 className="text-lg font-semibold mb-2">Audit Trail</h3>
                <p className="mb-4">
                  All admin actions are logged to the audit trail. This includes:
                </p>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Configuration changes</li>
                  <li>User management actions</li>
                  <li>Admin role changes</li>
                  <li>System setting updates</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Permission Considerations</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Grant admin access only to trusted team members</li>
                  <li>Use moderator role for limited admin access</li>
                  <li>Regularly review admin user list</li>
                  <li>Remove admin access when team members leave</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Regular Maintenance Tasks</h3>
                <ul className="list-disc list-inside space-y-1 mb-4">
                  <li>Run database cleanup weekly or set up automated scheduling</li>
                  <li>Review failed payment logs and follow up with users</li>
                  <li>Monitor AI usage to prevent abuse</li>
                  <li>Check security logs for suspicious activity</li>
                  <li>Keep company settings updated</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Security Tips</h3>
                <Alert className="mb-4">
                  <Lock className="h-4 w-4" />
                  <AlertDescription>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                      <li>Use strong, unique passwords for admin accounts</li>
                      <li>Enable two-factor authentication if available</li>
                      <li>Never share admin credentials</li>
                      <li>Log out when finished with admin tasks</li>
                      <li>Access admin panel only from trusted devices/networks</li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </section>

              {/* Related Links */}
              <div className="bg-muted/50 rounded-lg p-6 mt-8">
                <h3 className="font-semibold mb-4">Related Documentation</h3>
                <ul className="space-y-2">
                  <li>
                    <Link to="/docs/team-collaboration" className="text-primary hover:underline">
                      Team Collaboration Guide →
                    </Link>
                  </li>
                  <li>
                    <Link to="/docs/billing" className="text-primary hover:underline">
                      Billing & Subscriptions →
                    </Link>
                  </li>
                  <li>
                    <Link to="/docs/ai-assistant" className="text-primary hover:underline">
                      AI Form Assistant Guide →
                    </Link>
                  </li>
                  <li>
                    <Link to="/docs/troubleshooting" className="text-primary hover:underline">
                      Troubleshooting →
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            
            <DocsFeedback />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default AdminGuide;
