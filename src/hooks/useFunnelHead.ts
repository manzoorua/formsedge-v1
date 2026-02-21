import { useEffect, useRef } from 'react';

interface FunnelHeadOptions {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  socialImage?: string;
  ogType?: 'website' | 'article' | 'product';
  ogSiteName?: string;
  twitterHandle?: string;
  twitterCardType?: 'summary' | 'summary_large_image';
  favicon?: string;
  customCss?: string;
  trackingPixel?: string;
  fontFamily?: string;
}

export function useFunnelHead(options: FunnelHeadOptions) {
  const originalTitle = useRef<string>(document.title);
  const injectedElements = useRef<HTMLElement[]>([]);

  useEffect(() => {
    // Store original title
    originalTitle.current = document.title;

    // Set page title
    if (options.title) {
      document.title = options.title;
    }

    // Helper to create/update meta tag
    const setMetaTag = (name: string, content: string, property?: boolean) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      
      if (!meta) {
        meta = document.createElement('meta');
        if (property) {
          meta.setAttribute('property', name);
        } else {
          meta.setAttribute('name', name);
        }
        document.head.appendChild(meta);
        injectedElements.current.push(meta);
      }
      meta.content = content;
    };

    // Set meta description
    if (options.description) {
      setMetaTag('description', options.description);
      setMetaTag('og:description', options.description, true);
      setMetaTag('twitter:description', options.description);
    }

    // Set meta keywords
    if (options.keywords) {
      setMetaTag('keywords', options.keywords);
    }

    // Set robots meta
    const robotsDirectives: string[] = [];
    if (options.robotsIndex !== undefined) {
      robotsDirectives.push(options.robotsIndex ? 'index' : 'noindex');
    }
    if (options.robotsFollow !== undefined) {
      robotsDirectives.push(options.robotsFollow ? 'follow' : 'nofollow');
    }
    if (robotsDirectives.length > 0) {
      setMetaTag('robots', robotsDirectives.join(', '));
    }

    // Set canonical URL
    if (options.canonicalUrl) {
      let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
        injectedElements.current.push(canonical);
      }
      canonical.href = options.canonicalUrl;
    }

    // Set social image (Open Graph)
    if (options.socialImage) {
      setMetaTag('og:image', options.socialImage, true);
      setMetaTag('og:image:width', '1200', true);
      setMetaTag('og:image:height', '630', true);
      setMetaTag('twitter:image', options.socialImage);
    }

    // Set Open Graph type
    if (options.ogType) {
      setMetaTag('og:type', options.ogType, true);
    }

    // Set Open Graph site name
    if (options.ogSiteName) {
      setMetaTag('og:site_name', options.ogSiteName, true);
    }

    // Set title meta tags
    if (options.title) {
      setMetaTag('og:title', options.title, true);
      setMetaTag('twitter:title', options.title);
    }

    // Set Twitter-specific meta tags
    const twitterCard = options.twitterCardType || (options.socialImage ? 'summary_large_image' : 'summary');
    setMetaTag('twitter:card', twitterCard);
    
    if (options.twitterHandle) {
      const handle = options.twitterHandle.startsWith('@') ? options.twitterHandle : `@${options.twitterHandle}`;
      setMetaTag('twitter:site', handle);
      setMetaTag('twitter:creator', handle);
    }

    // Set current URL for Open Graph
    setMetaTag('og:url', window.location.href, true);

    // Set favicon
    if (options.favicon) {
      let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
      
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
        injectedElements.current.push(link);
      }
      link.href = options.favicon;
    }

    // Inject custom CSS
    if (options.customCss) {
      const style = document.createElement('style');
      style.id = 'funnel-custom-css';
      style.textContent = options.customCss;
      document.head.appendChild(style);
      injectedElements.current.push(style);
    }

    // Load Google Font if specified
    if (options.fontFamily) {
      const fontName = options.fontFamily.split(',')[0].trim().replace(/['"]/g, '');
      // Check if it's likely a Google Font (not a system font)
      const systemFonts = ['system-ui', 'sans-serif', 'serif', 'monospace', 'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana'];
      
      if (!systemFonts.some(sf => fontName.toLowerCase().includes(sf.toLowerCase()))) {
        const linkId = 'funnel-google-font';
        let fontLink = document.getElementById(linkId) as HTMLLinkElement;
        
        if (!fontLink) {
          fontLink = document.createElement('link');
          fontLink.id = linkId;
          fontLink.rel = 'stylesheet';
          document.head.appendChild(fontLink);
          injectedElements.current.push(fontLink);
        }
        
        const formattedFontName = fontName.replace(/\s+/g, '+');
        fontLink.href = `https://fonts.googleapis.com/css2?family=${formattedFontName}:wght@300;400;500;600;700&display=swap`;
      }
    }

    // Inject tracking pixel/scripts (with domain whitelist validation)
    if (options.trackingPixel) {
      // Whitelist of allowed tracking domains
      const allowedDomains = [
        'google-analytics.com',
        'googletagmanager.com',
        'www.googletagmanager.com',
        'analytics.google.com',
        'facebook.net',
        'connect.facebook.net',
        'facebook.com',
        'pixel.facebook.com',
        'snap.licdn.com',
        'linkedin.com',
        'px.ads.linkedin.com',
        'ads.linkedin.com',
        'twitter.com',
        'static.ads-twitter.com',
        'analytics.twitter.com',
        't.co',
        'bat.bing.com',
        'clarity.ms',
        'hotjar.com',
        'static.hotjar.com',
        'plausible.io',
        'cdn.segment.com',
        'api.segment.io',
        'cdn.amplitude.com',
        'api.amplitude.com',
        'cdn.heapanalytics.com',
        'heapanalytics.com',
        'cdn.mxpnl.com',
        'mixpanel.com',
        'js.hs-scripts.com',
        'js.hs-analytics.net',
        'hubspot.com',
        'snap.licdn.com',
        'tr.snapchat.com',
        'sc-static.net',
        'tiktok.com',
        'analytics.tiktok.com',
      ];

      // Extract all URLs from the tracking code
      const urlPattern = /(?:src|href)=["']?(https?:\/\/[^"'\s>]+)/gi;
      const matches = options.trackingPixel.matchAll(urlPattern);
      
      let isValid = true;
      for (const match of matches) {
        try {
          const url = new URL(match[1]);
          const hostname = url.hostname.toLowerCase();
          const isAllowed = allowedDomains.some(domain => 
            hostname === domain || hostname.endsWith('.' + domain)
          );
          if (!isAllowed) {
            console.warn(`Tracking script blocked: ${hostname} is not in the allowed domains list`);
            isValid = false;
            break;
          }
        } catch {
          console.warn('Invalid URL in tracking pixel, blocking injection');
          isValid = false;
          break;
        }
      }

      // Only inject if all URLs are from allowed domains
      if (isValid) {
        const container = document.createElement('div');
        container.id = 'funnel-tracking';
        container.innerHTML = options.trackingPixel;
        document.body.appendChild(container);
        injectedElements.current.push(container);

        // Execute only scripts from allowed domains
        const scripts = container.querySelectorAll('script');
        scripts.forEach((script) => {
          if (script.src) {
            try {
              const url = new URL(script.src);
              const hostname = url.hostname.toLowerCase();
              const isAllowed = allowedDomains.some(domain => 
                hostname === domain || hostname.endsWith('.' + domain)
              );
              if (isAllowed) {
                const newScript = document.createElement('script');
                newScript.src = script.src;
                document.body.appendChild(newScript);
                injectedElements.current.push(newScript);
              }
            } catch {
              // Invalid URL, skip this script
            }
          }
          // Note: Inline scripts without src are blocked for security
        });
      }
    }

    // Cleanup function
    return () => {
      // Restore original title
      document.title = originalTitle.current;

      // Remove injected elements
      injectedElements.current.forEach((el) => {
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      });
      injectedElements.current = [];
    };
  }, [
    options.title, 
    options.description, 
    options.keywords,
    options.canonicalUrl,
    options.robotsIndex,
    options.robotsFollow,
    options.socialImage, 
    options.ogType,
    options.ogSiteName,
    options.twitterHandle,
    options.twitterCardType,
    options.favicon, 
    options.customCss, 
    options.trackingPixel, 
    options.fontFamily
  ]);
}
