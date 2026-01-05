/**
 * Browser configuration settings
 */

export interface BrowserConfig {
  headless: boolean;
  viewport: { width: number; height: number };
  userAgent: string;
  locale: string;
  timezone: string;
  blockResources: string[];
  args: string[];
}

/**
 * Default browser configuration
 */
export const DEFAULT_BROWSER_CONFIG: BrowserConfig = {
  headless: false,
  viewport: { width: 1920, height: 1080 },
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  locale: 'en-US',
  timezone: 'America/New_York',
  blockResources: ['image', 'stylesheet', 'font', 'media'],
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-blink-features=AutomationControlled',
  ],
};

/**
 * Mobile browser configuration
 */
export const MOBILE_CONFIG: BrowserConfig = {
  headless: false,
  viewport: { width: 375, height: 667 },
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1',
  locale: 'en-US',
  timezone: 'America/New_York',
  blockResources: ['font', 'media'],
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
};

/**
 * Fast browser configuration (blocks more resources)
 */
export const FAST_CONFIG: BrowserConfig = {
  headless: true,
  viewport: { width: 1920, height: 1080 },
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  locale: 'en-US',
  timezone: 'America/New_York',
  blockResources: ['image', 'stylesheet', 'font', 'media', 'other'],
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-blink-features=AutomationControlled',
    '--disable-gpu',
  ],
};

/**
 * Stealth browser configuration (avoid detection)
 */
export const STEALTH_CONFIG: BrowserConfig = {
  headless: false,
  viewport: { width: 1920, height: 1080 },
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  locale: 'en-US',
  timezone: 'America/New_York',
  blockResources: [],
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-blink-features=AutomationControlled',
  ],
};

/**
 * Get browser config by name
 */
export function getBrowserConfig(name: string): BrowserConfig {
  switch (name.toLowerCase()) {
    case 'mobile':
      return MOBILE_CONFIG;
    case 'fast':
      return FAST_CONFIG;
    case 'stealth':
      return STEALTH_CONFIG;
    default:
      return DEFAULT_BROWSER_CONFIG;
  }
}