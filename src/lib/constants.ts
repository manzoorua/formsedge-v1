/**
 * RAGcanvas Widget Configuration
 * 
 * NOTE: The base URL is now stored in the database (chatbot_settings table)
 * and is admin-configurable via the Admin Panel > Chatbot Settings.
 * 
 * This constant is kept for documentation and as a fallback default only.
 * The actual runtime value comes from useChatbotSettings() hook.
 * 
 * Architecture:
 * - Frontend (React): https://ragcanvas.com
 * - Backend (Supabase): https://ihnvrzwjxexdminrqivs.supabase.co
 * 
 * Routes:
 * - /widget-app: Full viewport overlay (used for chatbot embed)
 * - /widget-iframe/{widgetId}: Fixed-size widget (alternative)
 */
export const RAGCANVAS_WIDGET_BASE_URL_DEFAULT = 'https://ragcanvas.com';