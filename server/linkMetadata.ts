import fetch from 'node-fetch';

export interface LinkMetadata {
  title: string;
  description: string | null;
  favicon: string | null;
  domain: string;
  error?: string;
}

/**
 * Fetches metadata from a URL including title, description, and favicon
 */
export async function fetchLinkMetadata(url: string): Promise<LinkMetadata> {
  try {
    // Parse URL to get domain
    const urlObj = new URL(url);
    const domain = urlObj.hostname.replace('www.', '');
    
    // Default metadata
    const metadata: LinkMetadata = {
      title: domain,
      description: null,
      favicon: null,
      domain: domain
    };

    try {
      // Fetch the HTML with a timeout
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const html = await response.text();
      
      // Extract title
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i) ||
                        html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i) ||
                        html.match(/<meta\s+name="twitter:title"\s+content="([^"]+)"/i);
      if (titleMatch) {
        metadata.title = titleMatch[1].trim();
      }

      // Extract description
      const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i) ||
                       html.match(/<meta\s+property="og:description"\s+content="([^"]+)"/i) ||
                       html.match(/<meta\s+name="twitter:description"\s+content="([^"]+)"/i);
      if (descMatch) {
        metadata.description = descMatch[1].trim();
      }

      // Extract favicon - try multiple sources
      let favicon = null;
      
      // Try to find favicon in HTML
      const faviconMatch = html.match(/<link\s+[^>]*rel="(?:icon|shortcut icon)"[^>]*href="([^"]+)"/i) ||
                          html.match(/<link\s+[^>]*href="([^"]+)"[^>]*rel="(?:icon|shortcut icon)"/i);
      
      if (faviconMatch) {
        favicon = faviconMatch[1];
        // Make relative URLs absolute
        if (favicon.startsWith('//')) {
          favicon = `${urlObj.protocol}${favicon}`;
        } else if (favicon.startsWith('/')) {
          favicon = `${urlObj.protocol}//${urlObj.host}${favicon}`;
        } else if (!favicon.startsWith('http')) {
          favicon = `${urlObj.protocol}//${urlObj.host}/${favicon}`;
        }
      }
      
      // Fallback to standard favicon location
      if (!favicon) {
        favicon = `${urlObj.protocol}//${urlObj.host}/favicon.ico`;
      }
      
      metadata.favicon = favicon;
      
    } catch (fetchError) {
      // If fetch fails, use Google's favicon service as fallback
      metadata.favicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
      console.log(`Failed to fetch metadata for ${url}, using defaults:`, fetchError);
    }

    return metadata;
    
  } catch (error) {
    console.error('Error parsing URL:', error);
    return {
      title: url,
      description: null,
      favicon: null,
      domain: url,
      error: error instanceof Error ? error.message : 'Invalid URL'
    };
  }
}

/**
 * Validates if a string is a valid URL
 */
export function isValidUrl(string: string): boolean {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}