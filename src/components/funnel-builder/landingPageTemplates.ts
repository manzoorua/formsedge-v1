import type { LandingPageSection } from '@/types/funnel';

export interface LandingPageTemplate {
  id: string;
  name: string;
  description: string;
  category: 'lead-capture' | 'sales' | 'webinar' | 'coming-soon' | 'thank-you' | 'saas' | 'ecommerce' | 'real-estate' | 'fitness' | 'education' | 'agency' | 'restaurant';
  thumbnail?: string;
  sections: Omit<LandingPageSection, 'id'>[];
}

export const landingPageTemplates: LandingPageTemplate[] = [
  // Lead Capture Templates
  {
    id: 'lead-magnet',
    name: 'Lead Magnet',
    description: 'Capture leads with a compelling offer and simple form',
    category: 'lead-capture',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Get Your Free [Resource Name] Today',
          subheadline: 'Discover the secrets that top professionals use to achieve amazing results. Download our comprehensive guide now.',
          buttonText: 'Get Instant Access',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: "What You'll Learn",
          features: [
            { title: 'Proven Strategies', description: 'Step-by-step methods that actually work', icon: 'target' },
            { title: 'Time-Saving Tips', description: 'Shortcuts to accelerate your progress', icon: 'clock' },
            { title: 'Expert Insights', description: 'Knowledge from industry leaders', icon: 'lightbulb' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 2,
        config: {
          headline: 'Enter Your Email to Download',
          formId: '',
        },
      },
    ],
  },
  {
    id: 'newsletter-signup',
    name: 'Newsletter Signup',
    description: 'Build your email list with a clean newsletter signup page',
    category: 'lead-capture',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Stay Ahead of the Curve',
          subheadline: 'Join 10,000+ subscribers who get exclusive insights, tips, and updates delivered to their inbox weekly.',
          buttonText: 'Subscribe Now',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'What to Expect',
          features: [
            { title: 'Weekly Updates', description: 'Fresh content every week', icon: 'zap' },
            { title: 'No Spam', description: 'Only valuable content, unsubscribe anytime', icon: 'shield' },
            { title: 'Exclusive Access', description: 'Subscriber-only content and offers', icon: 'star' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'What Subscribers Say',
          testimonials: [
            { name: 'Sarah M.', role: 'Marketing Director', content: 'The best newsletter I subscribe to. Always packed with actionable insights!' },
            { name: 'James K.', role: 'Entrepreneur', content: 'I look forward to every email. Pure gold.' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Join the Community',
          formId: '',
        },
      },
    ],
  },
  {
    id: 'free-consultation',
    name: 'Free Consultation',
    description: 'Book free consultations with qualified leads',
    category: 'lead-capture',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Get Your Free 30-Minute Strategy Session',
          subheadline: 'Book a no-obligation call with our experts and discover how we can help you achieve your goals.',
          buttonText: 'Book My Free Call',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'What We\'ll Cover',
          features: [
            { title: 'Your Current Situation', description: 'Understand where you are now', icon: 'target' },
            { title: 'Your Goals', description: 'Define where you want to be', icon: 'star' },
            { title: 'Action Plan', description: 'Get a roadmap to success', icon: 'rocket' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'What Others Say About Us',
          testimonials: [
            { name: 'Mark T.', role: 'Business Owner', content: 'The consultation alone was worth more than what I paid for other services. Incredibly valuable!' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Schedule Your Free Session',
          formId: '',
        },
      },
    ],
  },

  // Sales Templates
  {
    id: 'product-launch',
    name: 'Product Launch',
    description: 'Launch your product with a high-converting sales page',
    category: 'sales',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Introducing [Product Name]',
          subheadline: 'The revolutionary solution that will transform how you [achieve result]. Finally available to the public.',
          buttonText: 'Get Started Today',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Why Choose Us',
          features: [
            { title: 'Easy to Use', description: 'Get started in minutes with our intuitive interface', icon: 'zap' },
            { title: 'Powerful Results', description: 'See measurable improvements from day one', icon: 'target' },
            { title: 'Expert Support', description: '24/7 support from our dedicated team', icon: 'users' },
            { title: 'Money Back Guarantee', description: '30-day no-questions-asked refund policy', icon: 'shield' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Success Stories',
          testimonials: [
            { name: 'Michael R.', role: 'CEO, TechStart', content: 'This product transformed our business. We saw a 300% increase in efficiency within the first month.' },
            { name: 'Lisa T.', role: 'Operations Manager', content: 'Finally a solution that actually delivers on its promises. Highly recommended!' },
            { name: 'David P.', role: 'Small Business Owner', content: 'Worth every penny. The ROI has been incredible.' },
          ],
        },
      },
      {
        type: 'cta',
        order_index: 3,
        config: {
          headline: 'Ready to Transform Your Results?',
          subheadline: 'Join thousands of satisfied customers. Start your journey today.',
          buttonText: 'Buy Now',
        },
      },
    ],
  },
  {
    id: 'service-offering',
    name: 'Service Offering',
    description: 'Showcase your services and capture client inquiries',
    category: 'sales',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Professional [Service] That Delivers Results',
          subheadline: 'Let our expert team handle [service area] while you focus on what matters most — growing your business.',
          buttonText: 'Schedule a Consultation',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Our Services',
          features: [
            { title: 'Strategy & Planning', description: 'Custom strategies tailored to your goals', icon: 'target' },
            { title: 'Implementation', description: 'Expert execution from start to finish', icon: 'rocket' },
            { title: 'Ongoing Support', description: 'Continuous optimization and improvement', icon: 'heart' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Client Results',
          testimonials: [
            { name: 'Jennifer W.', role: 'VP Marketing, GlobalCo', content: 'Working with this team was a game-changer. They exceeded all our expectations.' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Request a Free Consultation',
          formId: '',
        },
      },
    ],
  },

  // Webinar Templates
  {
    id: 'webinar-registration',
    name: 'Webinar Registration',
    description: 'Drive registrations for your upcoming webinar or event',
    category: 'webinar',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Free Live Webinar: [Topic]',
          subheadline: 'Join us on [Date] at [Time] to discover how to [achieve outcome]. Limited spots available!',
          buttonText: 'Reserve My Spot',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: "What You'll Discover",
          features: [
            { title: 'The #1 Mistake', description: 'Why most people fail and how to avoid it', icon: 'shield' },
            { title: 'Proven Framework', description: 'The exact system top performers use', icon: 'award' },
            { title: 'Live Q&A', description: 'Get your questions answered in real-time', icon: 'users' },
          ],
        },
      },
      {
        type: 'text',
        order_index: 2,
        config: {
          content: '🎯 About Your Host\n\n[Name] is a [credentials] with over [X] years of experience helping [audience] achieve [results]. Featured in [publications/media], [Name] has helped thousands of people transform their [area].',
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Register Now — It\'s Free!',
          formId: '',
        },
      },
    ],
  },
  {
    id: 'workshop-registration',
    name: 'Workshop Registration',
    description: 'Promote hands-on workshops and training sessions',
    category: 'webinar',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Hands-On Workshop: Master [Skill] in One Day',
          subheadline: 'Join our intensive workshop and walk away with practical skills you can use immediately.',
          buttonText: 'Secure My Seat',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Workshop Agenda',
          features: [
            { title: 'Morning Session', description: 'Foundation & fundamentals (9am-12pm)', icon: 'clock' },
            { title: 'Afternoon Session', description: 'Hands-on practice & projects (1pm-4pm)', icon: 'target' },
            { title: 'Q&A & Networking', description: 'Connect with experts & peers (4pm-5pm)', icon: 'users' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Past Attendee Reviews',
          testimonials: [
            { name: 'Alex P.', role: 'Software Developer', content: 'Best workshop I\'ve ever attended. Left with real skills I used the very next day.' },
            { name: 'Maria S.', role: 'Designer', content: 'The hands-on approach made all the difference. Highly recommend!' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Register for the Workshop',
          formId: '',
        },
      },
    ],
  },

  // Coming Soon Templates
  {
    id: 'coming-soon',
    name: 'Coming Soon',
    description: 'Build anticipation before your launch',
    category: 'coming-soon',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Something Amazing is Coming',
          subheadline: 'We\'re working on something special. Be the first to know when we launch.',
          buttonText: 'Notify Me',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: "Here's a Sneak Peek",
          features: [
            { title: 'Revolutionary', description: 'A completely new approach', icon: 'rocket' },
            { title: 'User-First', description: 'Designed with you in mind', icon: 'heart' },
            { title: 'Coming Soon', description: 'Launch date: [Date]', icon: 'clock' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 2,
        config: {
          headline: 'Get Early Access',
          formId: '',
        },
      },
    ],
  },
  {
    id: 'beta-waitlist',
    name: 'Beta Waitlist',
    description: 'Build a waitlist for your beta program',
    category: 'coming-soon',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Join the Exclusive Beta',
          subheadline: 'Be among the first to experience our groundbreaking platform. Limited spots available.',
          buttonText: 'Join Waitlist',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Beta Member Benefits',
          features: [
            { title: 'Early Access', description: 'Get in before everyone else', icon: 'zap' },
            { title: 'Lifetime Discount', description: 'Locked-in pricing for beta users', icon: 'star' },
            { title: 'Shape the Product', description: 'Your feedback directly influences development', icon: 'lightbulb' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 2,
        config: {
          headline: 'Request Beta Access',
          formId: '',
        },
      },
    ],
  },

  // Thank You Templates
  {
    id: 'thank-you-download',
    name: 'Thank You (Download)',
    description: 'Deliver content and guide users to next steps',
    category: 'thank-you',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Thank You! Your Download is Ready',
          subheadline: 'Click the button below to download your free resource. Check your email for additional materials.',
          buttonText: 'Download Now',
          alignment: 'center',
        },
      },
      {
        type: 'text',
        order_index: 1,
        config: {
          content: '📧 Check Your Inbox\n\nWe\'ve also sent a copy to your email along with some bonus tips to help you get the most out of your download.\n\nIf you don\'t see it within a few minutes, please check your spam folder.',
        },
      },
      {
        type: 'cta',
        order_index: 2,
        config: {
          headline: 'Ready for the Next Step?',
          subheadline: 'While you\'re here, check out how we can help you achieve even better results.',
          buttonText: 'Learn More',
        },
      },
    ],
  },
  {
    id: 'thank-you-registration',
    name: 'Thank You (Registration)',
    description: 'Confirm registration and share next steps',
    category: 'thank-you',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: "You're Registered! See You There",
          subheadline: 'Mark your calendar for [Date] at [Time]. We can\'t wait to share valuable insights with you.',
          buttonText: 'Add to Calendar',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Before the Event',
          features: [
            { title: 'Check Email', description: 'Look for your confirmation with event details', icon: 'check-circle' },
            { title: 'Save the Date', description: 'Add it to your calendar so you don\'t miss it', icon: 'clock' },
            { title: 'Prepare Questions', description: 'Think of what you\'d like to ask during Q&A', icon: 'lightbulb' },
          ],
        },
      },
      {
        type: 'text',
        order_index: 2,
        config: {
          content: '🎁 Special Bonus\n\nAs a registered attendee, you\'ll receive an exclusive bonus just for showing up live! Don\'t miss it.',
        },
      },
    ],
  },

  // SaaS Templates
  {
    id: 'saas-landing',
    name: 'SaaS Product',
    description: 'Modern landing page for software products',
    category: 'saas',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'The Smarter Way to [Solve Problem]',
          subheadline: 'Join 10,000+ teams who use [Product] to save time, reduce costs, and scale faster.',
          buttonText: 'Start Free Trial',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Everything You Need',
          features: [
            { title: 'Automation', description: 'Automate repetitive tasks and workflows', icon: 'zap' },
            { title: 'Analytics', description: 'Real-time insights and reporting dashboards', icon: 'target' },
            { title: 'Integrations', description: 'Connect with 100+ tools you already use', icon: 'users' },
            { title: 'Security', description: 'Enterprise-grade security & compliance', icon: 'shield' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Trusted by Industry Leaders',
          testimonials: [
            { name: 'Chris M.', role: 'CTO, TechScale', content: 'We reduced our operational costs by 40% within 3 months of implementing this solution.' },
            { name: 'Emma R.', role: 'VP Engineering', content: 'The best investment we\'ve made this year. Our team productivity skyrocketed.' },
          ],
        },
      },
      {
        type: 'cta',
        order_index: 3,
        config: {
          headline: 'Ready to Get Started?',
          subheadline: '14-day free trial. No credit card required.',
          buttonText: 'Start Free Trial',
        },
      },
    ],
  },
  {
    id: 'saas-demo',
    name: 'SaaS Demo Request',
    description: 'Book product demos for enterprise sales',
    category: 'saas',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'See [Product] in Action',
          subheadline: 'Book a personalized demo and discover how leading companies use our platform to achieve 3x faster results.',
          buttonText: 'Book Demo',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'What You\'ll See',
          features: [
            { title: 'Live Walkthrough', description: 'Personalized tour of key features', icon: 'target' },
            { title: 'Use Case Discussion', description: 'Tailored to your specific needs', icon: 'lightbulb' },
            { title: 'ROI Analysis', description: 'Understand the potential impact', icon: 'star' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'What Demo Attendees Say',
          testimonials: [
            { name: 'Robert K.', role: 'Director of Operations', content: 'The demo was incredibly insightful. We signed up the same week.' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Schedule Your Demo',
          formId: '',
        },
      },
    ],
  },

  // E-commerce Templates
  {
    id: 'ecommerce-product',
    name: 'Product Showcase',
    description: 'Highlight a single product with compelling copy',
    category: 'ecommerce',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Discover the [Product Name]',
          subheadline: 'Premium quality. Exceptional design. Made for those who demand the best.',
          buttonText: 'Shop Now',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Why Customers Love It',
          features: [
            { title: 'Premium Materials', description: 'Crafted with the finest quality materials', icon: 'star' },
            { title: 'Free Shipping', description: 'Free delivery on orders over $50', icon: 'zap' },
            { title: '30-Day Returns', description: 'Hassle-free returns, no questions asked', icon: 'shield' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Customer Reviews',
          testimonials: [
            { name: 'Jessica L.', role: 'Verified Buyer', content: 'Absolutely love this product! The quality exceeded my expectations.' },
            { name: 'Tom B.', role: 'Verified Buyer', content: 'Fast shipping and beautiful packaging. Will definitely buy again.' },
          ],
        },
      },
      {
        type: 'cta',
        order_index: 3,
        config: {
          headline: 'Limited Time Offer',
          subheadline: 'Get 20% off your first order. Use code: WELCOME20',
          buttonText: 'Claim Discount',
        },
      },
    ],
  },
  {
    id: 'ecommerce-sale',
    name: 'Flash Sale',
    description: 'Create urgency with a limited-time sale page',
    category: 'ecommerce',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: '🔥 Flash Sale: Up to 50% Off',
          subheadline: 'Limited time only! Don\'t miss our biggest sale of the year. Ends [Date].',
          buttonText: 'Shop the Sale',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Sale Highlights',
          features: [
            { title: 'Best Sellers', description: 'Our top products at unbeatable prices', icon: 'star' },
            { title: 'New Arrivals', description: 'Fresh styles added to the sale', icon: 'zap' },
            { title: 'Bundle Deals', description: 'Save even more when you bundle', icon: 'target' },
          ],
        },
      },
      {
        type: 'cta',
        order_index: 2,
        config: {
          headline: 'Don\'t Miss Out!',
          subheadline: 'Sale ends in [countdown]. Free shipping on all orders.',
          buttonText: 'Shop Now',
        },
      },
    ],
  },

  // Real Estate Templates
  {
    id: 'real-estate-listing',
    name: 'Property Listing',
    description: 'Showcase properties and capture buyer inquiries',
    category: 'real-estate',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Your Dream Home Awaits',
          subheadline: 'Discover luxury living in [Location]. 4 beds, 3 baths, stunning views.',
          buttonText: 'Schedule a Tour',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Property Highlights',
          features: [
            { title: 'Modern Kitchen', description: 'Gourmet kitchen with premium appliances', icon: 'star' },
            { title: 'Outdoor Space', description: 'Private backyard with pool access', icon: 'heart' },
            { title: 'Prime Location', description: 'Walking distance to shops & dining', icon: 'target' },
            { title: 'Smart Home', description: 'Fully integrated smart home technology', icon: 'zap' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 2,
        config: {
          headline: 'Schedule a Private Viewing',
          formId: '',
        },
      },
    ],
  },
  {
    id: 'real-estate-agent',
    name: 'Real Estate Agent',
    description: 'Personal branding page for real estate agents',
    category: 'real-estate',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Find Your Perfect Home with [Agent Name]',
          subheadline: 'Over 15 years of experience helping families find their dream homes in [Area].',
          buttonText: 'Contact Me',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Why Work With Me',
          features: [
            { title: 'Local Expert', description: 'Deep knowledge of the local market', icon: 'target' },
            { title: '200+ Happy Clients', description: 'Proven track record of success', icon: 'users' },
            { title: '24/7 Availability', description: 'Always here when you need me', icon: 'clock' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Client Success Stories',
          testimonials: [
            { name: 'The Johnson Family', role: 'First-Time Buyers', content: 'Made our first home purchase so easy! Couldn\'t have done it without this amazing guidance.' },
            { name: 'Sarah & Mike', role: 'Relocating Family', content: 'Found us the perfect home in just 2 weeks. Incredible service!' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Let\'s Find Your Home',
          formId: '',
        },
      },
    ],
  },

  // Fitness Templates
  {
    id: 'fitness-program',
    name: 'Fitness Program',
    description: 'Promote fitness programs and challenges',
    category: 'fitness',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Transform Your Body in 30 Days',
          subheadline: 'Join our proven fitness program and see real results. No gym required.',
          buttonText: 'Start Your Transformation',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'What\'s Included',
          features: [
            { title: 'Daily Workouts', description: '30-minute workouts you can do anywhere', icon: 'zap' },
            { title: 'Meal Plans', description: 'Customized nutrition guidance', icon: 'heart' },
            { title: 'Community Support', description: 'Join 5,000+ active members', icon: 'users' },
            { title: 'Expert Coaching', description: 'Direct access to certified trainers', icon: 'award' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Real Transformations',
          testimonials: [
            { name: 'Amanda K.', role: 'Lost 25 lbs', content: 'This program changed my life. I\'ve never felt stronger or more confident!' },
            { name: 'Derek M.', role: 'Built Lean Muscle', content: 'Finally found a program that fits my busy schedule. The results speak for themselves.' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Join the Challenge',
          formId: '',
        },
      },
    ],
  },
  {
    id: 'fitness-trainer',
    name: 'Personal Trainer',
    description: 'Personal branding for fitness coaches',
    category: 'fitness',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Achieve Your Fitness Goals with Coach [Name]',
          subheadline: 'Certified personal trainer specializing in weight loss, strength training, and lifestyle transformation.',
          buttonText: 'Book Free Consultation',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Training Options',
          features: [
            { title: '1-on-1 Training', description: 'Personalized sessions at your location', icon: 'target' },
            { title: 'Online Coaching', description: 'Train anywhere with virtual guidance', icon: 'zap' },
            { title: 'Group Classes', description: 'Fun, energetic small group sessions', icon: 'users' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Client Transformations',
          testimonials: [
            { name: 'Rachel S.', role: 'Weight Loss Client', content: 'Lost 30 pounds and gained so much confidence. Best decision I ever made!' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Start Your Journey',
          formId: '',
        },
      },
    ],
  },

  // Education Templates
  {
    id: 'online-course',
    name: 'Online Course',
    description: 'Sell online courses and educational content',
    category: 'education',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Master [Skill] in Just 8 Weeks',
          subheadline: 'Learn from industry experts and gain practical skills that will advance your career.',
          buttonText: 'Enroll Now',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Course Curriculum',
          features: [
            { title: '40+ Video Lessons', description: 'Learn at your own pace', icon: 'target' },
            { title: 'Hands-On Projects', description: 'Apply what you learn immediately', icon: 'zap' },
            { title: 'Certificate', description: 'Earn a completion certificate', icon: 'award' },
            { title: 'Lifetime Access', description: 'Review materials anytime', icon: 'clock' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Student Success Stories',
          testimonials: [
            { name: 'Kevin L.', role: 'Career Changer', content: 'This course helped me land my dream job. Worth every penny!' },
            { name: 'Michelle P.', role: 'Entrepreneur', content: 'The practical skills I learned helped me grow my business 3x.' },
          ],
        },
      },
      {
        type: 'cta',
        order_index: 3,
        config: {
          headline: 'Invest in Your Future',
          subheadline: 'Early bird pricing: Save $200 when you enroll today.',
          buttonText: 'Get Started',
        },
      },
    ],
  },
  {
    id: 'tutoring-service',
    name: 'Tutoring Service',
    description: 'Promote tutoring and educational services',
    category: 'education',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Expert Tutoring for Academic Success',
          subheadline: 'Personalized learning plans that help students achieve their full potential.',
          buttonText: 'Book a Trial Session',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Our Approach',
          features: [
            { title: 'Personalized Learning', description: 'Tailored to each student\'s needs', icon: 'target' },
            { title: 'Expert Tutors', description: 'Qualified teachers with proven results', icon: 'award' },
            { title: 'Flexible Scheduling', description: 'Online or in-person sessions', icon: 'clock' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Parent Testimonials',
          testimonials: [
            { name: 'Linda M.', role: 'Parent', content: 'My son\'s grades improved from C\'s to A\'s in just one semester!' },
            { name: 'Robert J.', role: 'Parent', content: 'The tutors are amazing. My daughter actually enjoys learning now.' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Schedule a Free Consultation',
          formId: '',
        },
      },
    ],
  },

  // Agency Templates
  {
    id: 'marketing-agency',
    name: 'Marketing Agency',
    description: 'Showcase agency services and generate leads',
    category: 'agency',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Grow Your Business with Data-Driven Marketing',
          subheadline: 'We help ambitious brands achieve exponential growth through strategic digital marketing.',
          buttonText: 'Get a Free Audit',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Our Services',
          features: [
            { title: 'SEO & Content', description: 'Rank higher and attract organic traffic', icon: 'target' },
            { title: 'Paid Advertising', description: 'ROI-focused ad campaigns', icon: 'zap' },
            { title: 'Social Media', description: 'Build engaged communities', icon: 'users' },
            { title: 'Analytics', description: 'Data-driven decision making', icon: 'star' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Client Results',
          testimonials: [
            { name: 'TechStartup Inc.', role: 'B2B SaaS', content: '312% increase in qualified leads within 6 months of working together.' },
            { name: 'LocalBiz Co.', role: 'E-commerce', content: 'Our online sales doubled. Best marketing investment we\'ve made.' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Get Your Free Marketing Audit',
          formId: '',
        },
      },
    ],
  },
  {
    id: 'design-agency',
    name: 'Design Agency',
    description: 'Creative agency portfolio and contact page',
    category: 'agency',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Design That Makes an Impact',
          subheadline: 'Award-winning creative studio specializing in brand identity, web design, and digital experiences.',
          buttonText: 'View Our Work',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'What We Create',
          features: [
            { title: 'Brand Identity', description: 'Logos, guidelines, and visual systems', icon: 'star' },
            { title: 'Web Design', description: 'Beautiful, functional websites', icon: 'target' },
            { title: 'UI/UX Design', description: 'Intuitive digital experiences', icon: 'zap' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'What Clients Say',
          testimonials: [
            { name: 'Fashion Brand', role: 'Retail', content: 'They completely transformed our brand. Sales increased 150% after the rebrand.' },
            { name: 'Tech Startup', role: 'B2B', content: 'The website they designed converts incredibly well. Worth every dollar.' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Start a Project',
          formId: '',
        },
      },
    ],
  },

  // Restaurant Templates
  {
    id: 'restaurant-landing',
    name: 'Restaurant',
    description: 'Showcase your restaurant and take reservations',
    category: 'restaurant',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Experience Culinary Excellence',
          subheadline: 'Award-winning cuisine in an unforgettable atmosphere. Reserve your table today.',
          buttonText: 'Make a Reservation',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'Why Dine With Us',
          features: [
            { title: 'Farm to Table', description: 'Fresh, locally-sourced ingredients', icon: 'heart' },
            { title: 'Award-Winning Chef', description: 'Michelin-star culinary experience', icon: 'award' },
            { title: 'Private Events', description: 'Perfect for special occasions', icon: 'users' },
          ],
        },
      },
      {
        type: 'testimonials',
        order_index: 2,
        config: {
          headline: 'Guest Reviews',
          testimonials: [
            { name: 'Food Critic', role: 'City Magazine', content: 'A dining experience that transcends expectations. Simply extraordinary.' },
            { name: 'Regular Guest', role: 'Local Foodie', content: 'Our go-to spot for special occasions. Never disappoints!' },
          ],
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Reserve Your Table',
          formId: '',
        },
      },
    ],
  },
  {
    id: 'cafe-menu',
    name: 'Café & Coffee Shop',
    description: 'Cozy café vibes with menu highlights',
    category: 'restaurant',
    sections: [
      {
        type: 'hero',
        order_index: 0,
        config: {
          headline: 'Your Daily Coffee Ritual',
          subheadline: 'Artisan coffee, fresh pastries, and a warm atmosphere. The perfect spot to start your day.',
          buttonText: 'View Menu',
          alignment: 'center',
        },
      },
      {
        type: 'features',
        order_index: 1,
        config: {
          headline: 'What We Offer',
          features: [
            { title: 'Specialty Coffee', description: 'Single-origin beans, expertly roasted', icon: 'star' },
            { title: 'Fresh Pastries', description: 'Baked in-house every morning', icon: 'heart' },
            { title: 'Free WiFi', description: 'Work-friendly environment', icon: 'zap' },
          ],
        },
      },
      {
        type: 'text',
        order_index: 2,
        config: {
          content: '📍 Visit Us\n\n123 Main Street, Downtown\nOpen Daily: 7am - 7pm\n\nFree parking available. Dog-friendly patio!',
        },
      },
      {
        type: 'form_embed',
        order_index: 3,
        config: {
          headline: 'Join Our Loyalty Program',
          formId: '',
        },
      },
    ],
  },
];

export const templateCategories = [
  { id: 'lead-capture', label: 'Lead Capture', description: 'Grow your email list' },
  { id: 'sales', label: 'Sales Pages', description: 'Sell products & services' },
  { id: 'webinar', label: 'Webinar & Events', description: 'Drive registrations' },
  { id: 'coming-soon', label: 'Coming Soon', description: 'Build anticipation' },
  { id: 'thank-you', label: 'Thank You Pages', description: 'Post-conversion pages' },
  { id: 'saas', label: 'SaaS', description: 'Software products' },
  { id: 'ecommerce', label: 'E-commerce', description: 'Online stores & products' },
  { id: 'real-estate', label: 'Real Estate', description: 'Properties & agents' },
  { id: 'fitness', label: 'Fitness', description: 'Gyms & trainers' },
  { id: 'education', label: 'Education', description: 'Courses & tutoring' },
  { id: 'agency', label: 'Agency', description: 'Creative & marketing' },
  { id: 'restaurant', label: 'Restaurant', description: 'Dining & cafés' },
] as const;
