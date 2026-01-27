// Domain to category mapping
// Privacy note: We never store the actual URL, only the category

interface CategoryRule {
  patterns: RegExp[];
  keywords?: string[];
}

const CATEGORY_RULES: Record<string, CategoryRule> = {
  news: {
    patterns: [
      /news\./i,
      /cnn\.com/i,
      /bbc\.(com|co\.uk)/i,
      /nytimes\.com/i,
      /washingtonpost\.com/i,
      /reuters\.com/i,
      /apnews\.com/i,
      /theguardian\.com/i,
      /npr\.org/i,
    ],
    keywords: ['news', 'breaking', 'headlines'],
  },
  shopping: {
    patterns: [
      /amazon\./i,
      /ebay\./i,
      /walmart\.com/i,
      /target\.com/i,
      /bestbuy\.com/i,
      /etsy\.com/i,
      /shopify\./i,
      /aliexpress\.com/i,
      /wayfair\.com/i,
    ],
    keywords: ['shop', 'store', 'buy', 'cart', 'checkout'],
  },
  social: {
    patterns: [
      /facebook\.com/i,
      /twitter\.com/i,
      /x\.com/i,
      /instagram\.com/i,
      /linkedin\.com/i,
      /reddit\.com/i,
      /tiktok\.com/i,
      /snapchat\.com/i,
      /pinterest\.com/i,
    ],
  },
  video: {
    patterns: [
      /youtube\.com/i,
      /youtu\.be/i,
      /vimeo\.com/i,
      /twitch\.tv/i,
      /netflix\.com/i,
      /hulu\.com/i,
      /disneyplus\.com/i,
      /hbomax\.com/i,
    ],
  },
  technology: {
    patterns: [
      /github\.com/i,
      /stackoverflow\.com/i,
      /techcrunch\.com/i,
      /theverge\.com/i,
      /wired\.com/i,
      /arstechnica\.com/i,
      /hackernews\./i,
      /dev\.to/i,
    ],
    keywords: ['tech', 'software', 'programming', 'code'],
  },
  finance: {
    patterns: [
      /bloomberg\.com/i,
      /wsj\.com/i,
      /cnbc\.com/i,
      /marketwatch\.com/i,
      /yahoo\.com\/finance/i,
      /coinbase\.com/i,
      /robinhood\.com/i,
    ],
    keywords: ['finance', 'stock', 'invest', 'crypto', 'trading'],
  },
  travel: {
    patterns: [
      /booking\.com/i,
      /airbnb\.com/i,
      /expedia\.com/i,
      /tripadvisor\.com/i,
      /kayak\.com/i,
      /hotels\.com/i,
      /vrbo\.com/i,
    ],
    keywords: ['travel', 'flight', 'hotel', 'vacation'],
  },
  food: {
    patterns: [
      /doordash\.com/i,
      /ubereats\.com/i,
      /grubhub\.com/i,
      /yelp\.com/i,
      /opentable\.com/i,
      /allrecipes\.com/i,
    ],
    keywords: ['food', 'restaurant', 'recipe', 'delivery'],
  },
  health: {
    patterns: [
      /webmd\.com/i,
      /healthline\.com/i,
      /mayoclinic\.org/i,
      /nih\.gov/i,
      /cdc\.gov/i,
    ],
    keywords: ['health', 'medical', 'doctor', 'symptom'],
  },
  education: {
    patterns: [
      /coursera\.org/i,
      /udemy\.com/i,
      /edx\.org/i,
      /khanacademy\.org/i,
      /\.edu$/i,
    ],
    keywords: ['learn', 'course', 'tutorial', 'education'],
  },
  entertainment: {
    patterns: [
      /imdb\.com/i,
      /rottentomatoes\.com/i,
      /spotify\.com/i,
      /soundcloud\.com/i,
      /pandora\.com/i,
    ],
    keywords: ['movie', 'music', 'game', 'entertainment'],
  },
  sports: {
    patterns: [
      /espn\.com/i,
      /nba\.com/i,
      /nfl\.com/i,
      /mlb\.com/i,
      /bleacherreport\.com/i,
    ],
    keywords: ['sports', 'score', 'team', 'league'],
  },
  automotive: {
    patterns: [
      /cars\.com/i,
      /autotrader\.com/i,
      /cargurus\.com/i,
      /edmunds\.com/i,
      /kbb\.com/i,
    ],
    keywords: ['car', 'auto', 'vehicle', 'dealer'],
  },
  realestate: {
    patterns: [
      /zillow\.com/i,
      /realtor\.com/i,
      /redfin\.com/i,
      /trulia\.com/i,
      /apartments\.com/i,
    ],
    keywords: ['home', 'house', 'apartment', 'rent', 'real estate'],
  },
  jobs: {
    patterns: [
      /indeed\.com/i,
      /glassdoor\.com/i,
      /monster\.com/i,
      /linkedin\.com\/jobs/i,
      /ziprecruiter\.com/i,
    ],
    keywords: ['job', 'career', 'hiring', 'resume'],
  },
  productivity: {
    patterns: [
      /notion\.so/i,
      /trello\.com/i,
      /asana\.com/i,
      /slack\.com/i,
      /monday\.com/i,
      /docs\.google\.com/i,
    ],
  },
  search: {
    patterns: [
      /google\.(com|[a-z]{2,3})\/search/i,
      /bing\.com\/search/i,
      /duckduckgo\.com/i,
      /search\.yahoo\.com/i,
    ],
  },
  email: {
    patterns: [
      /mail\.google\.com/i,
      /outlook\.(com|live\.com)/i,
      /mail\.yahoo\.com/i,
      /protonmail\.com/i,
    ],
  },
  gaming: {
    patterns: [
      /steam\./i,
      /epicgames\.com/i,
      /ign\.com/i,
      /gamespot\.com/i,
      /polygon\.com/i,
    ],
    keywords: ['game', 'gaming', 'playstation', 'xbox', 'nintendo'],
  },
  reference: {
    patterns: [
      /wikipedia\.org/i,
      /britannica\.com/i,
      /dictionary\.com/i,
      /thesaurus\.com/i,
    ],
  },
};

export function categorizeUrl(url: string): string {
  try {
    const hostname = new URL(url).hostname.toLowerCase();

    // Check domain patterns
    for (const [category, rule] of Object.entries(CATEGORY_RULES)) {
      for (const pattern of rule.patterns) {
        if (pattern.test(hostname) || pattern.test(url)) {
          return category;
        }
      }
    }

    // Fallback to 'other' category
    return 'other';
  } catch {
    return 'other';
  }
}

export function categorizeByContent(
  title: string,
  metaDescription?: string
): string | null {
  const text = `${title} ${metaDescription || ''}`.toLowerCase();

  for (const [category, rule] of Object.entries(CATEGORY_RULES)) {
    if (rule.keywords) {
      for (const keyword of rule.keywords) {
        if (text.includes(keyword)) {
          return category;
        }
      }
    }
  }

  return null;
}

export const CATEGORIES = Object.keys(CATEGORY_RULES);
