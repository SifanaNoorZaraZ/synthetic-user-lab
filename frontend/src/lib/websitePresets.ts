export interface WebsitePreset {
  id: string;
  label: string;
  url: string;
  defaultTask: string;
  note?: string;
}

export const UNIVERSAL_WEBSITE_PRESETS: WebsitePreset[] = [
  {
    id: 'campusconnect-local',
    label: 'CampusConnect (Default Demo)',
    url: 'http://127.0.0.1:5500/',
    defaultTask:
      'Find the event registration section and register for the AI Innovation Summit using dummy test details.',
    note: 'Default research benchmark target',
  },
  {
    id: 'campusconnect-live',
    label: 'CampusConnect (Live)',
    url: 'https://campusconnect-demo-nine.vercel.app/',
    defaultTask:
      'Find the AI Innovation Summit event details and complete the student registration form.',
    note: 'Public static demo',
  },
  {
    id: 'amazon',
    label: 'Amazon',
    url: 'https://www.amazon.in/',
    defaultTask:
      'Search for wireless headphones, apply a filter or sort, and inspect a product listing without purchasing.',
    note: 'Read-only browsing (may enforce CAPTCHA/bot protection)',
  },
  {
    id: 'flipkart',
    label: 'Flipkart',
    url: 'https://www.flipkart.com/',
    defaultTask:
      'Search for running shoes, inspect filter options, and view a product page without logging in or buying.',
    note: 'Read-only browsing (may enforce login/bot protection)',
  },
  {
    id: 'myntra',
    label: 'Myntra',
    url: 'https://www.myntra.com/',
    defaultTask:
      'Search for casual jackets, explore category filters, and view a product detail page without purchasing.',
    note: 'Read-only browsing (may enforce bot protection)',
  },
  {
    id: 'zomato',
    label: 'Zomato',
    url: 'https://www.zomato.com/',
    defaultTask:
      'Explore restaurant listings or search for cafes and inspect menu/details without placing an order.',
    note: 'Read-only browsing (may enforce bot protection)',
  },
];
