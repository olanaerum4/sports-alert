const express = require('express');
const cron = require('node-cron');
const path = require('path');
const { scrapeAll, getArticles, updateInterests, getInterests } = require('./scraper');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Health check
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Sports Alert API running',
    endpoints: {
      articles: '/api/articles',
      interests: '/api/interests',
      scrape: '/api/scrape'
    }
  });
});

// Get articles (with optional filters)
app.get('/api/articles', (req, res) => {
  const { keyword, source, limit } = req.query;
  const articles = getArticles({ keyword, source, limit: parseInt(limit) || 20 });
  res.json({
    count: articles.length,
    articles
  });
});

// Get/set user interests
app.get('/api/interests', (req, res) => {
  res.json(getInterests());
});

app.post('/api/interests', (req, res) => {
  const updated = updateInterests(req.body);
  res.json({ message: 'Interests updated', interests: updated });
});

// Manual scrape trigger
app.post('/api/scrape', async (req, res) => {
  try {
    const result = await scrapeAll();
    res.json({ 
      message: 'Scrape completed', 
      newArticles: result.new,
      alerts: result.alerts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// Auto-scrape every 5 minutes
console.log('⏰ Auto-scraper enabled (every 5 min)');
cron.schedule('*/5 * * * *', async () => {
  console.log('\n--- Auto-scrape triggered ---');
  await scrapeAll();
});

// Initial scrape on startup
scrapeAll();
