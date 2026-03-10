// Simple RSS scraper for sports news
const Parser = require('rss-parser');
const parser = new Parser();

// News sources
const SOURCES = {
  bbc: 'http://feeds.bbci.co.uk/sport/rss.xml',
  espn: 'https://www.espn.com/espn/rss/news',
  sky: 'https://www.skysports.com/rss/12040'
};

// In-memory storage (replace with DB in production)
let articles = [];
let userInterests = {
  // Default test user
  keywords: ['Ronaldo', 'Liverpool', 'triatlon', 'Norge'],
  teams: ['Liverpool', 'Real Madrid'],
  spoilerMode: [], // Match IDs to hide
  quietHours: { start: 23, end: 8 }
};

async function scrapeAll() {
  console.log('🔍 Scraping sports news...');
  const newArticles = [];
  
  for (const [source, url] of Object.entries(SOURCES)) {
    try {
      const feed = await parser.parseURL(url);
      for (const item of feed.items.slice(0, 10)) {
        newArticles.push({
          id: `${source}-${item.guid || item.link}`,
          source,
          title: item.title,
          link: item.link,
          pubDate: item.pubDate,
          content: item.contentSnippet || item.content,
          scrapedAt: new Date().toISOString()
        });
      }
      console.log(`✅ ${source}: ${feed.items.length} articles`);
    } catch (err) {
      console.error(`❌ ${source} failed:`, err.message);
    }
  }
  
  // Merge and deduplicate
  const existingIds = new Set(articles.map(a => a.id));
  const trulyNew = newArticles.filter(a => !existingIds.has(a.id));
  
  articles = [...trulyNew, ...articles].slice(0, 100); // Keep last 100
  
  console.log(`📰 ${trulyNew.length} new articles found`);
  
  // Check for matches with user interests
  const alerts = checkForAlerts(trulyNew);
  if (alerts.length > 0) {
    console.log('\n🚨 ALERTS:');
    alerts.forEach(a => console.log(`   • ${a.title}`));
  }
  
  return { new: trulyNew.length, alerts: alerts.length };
}

function checkForAlerts(newArticles) {
  const alerts = [];
  const now = new Date();
  const currentHour = now.getHours();
  
  // Check quiet hours
  const isQuietTime = currentHour >= userInterests.quietHours.start || 
                      currentHour < userInterests.quietHours.end;
  
  for (const article of newArticles) {
    const text = `${article.title} ${article.content}`.toLowerCase();
    
    // Check keyword matches
    const matchedKeywords = userInterests.keywords.filter(k => 
      text.includes(k.toLowerCase())
    );
    
    if (matchedKeywords.length > 0) {
      const alert = {
        ...article,
        matchedKeywords,
        isQuietTime
      };
      alerts.push(alert);
      
      // In production: send push notification here
      // For now, just log
    }
  }
  
  return alerts;
}

function getArticles(filter = {}) {
  let result = [...articles];
  
  if (filter.keyword) {
    result = result.filter(a => 
      a.title.toLowerCase().includes(filter.keyword.toLowerCase()) ||
      a.content?.toLowerCase().includes(filter.keyword.toLowerCase())
    );
  }
  
  if (filter.source) {
    result = result.filter(a => a.source === filter.source);
  }
  
  return result.slice(0, filter.limit || 20);
}

function updateInterests(newInterests) {
  userInterests = { ...userInterests, ...newInterests };
  return userInterests;
}

function getInterests() {
  return userInterests;
}

module.exports = {
  scrapeAll,
  getArticles,
  updateInterests,
  getInterests,
  checkForAlerts
};
