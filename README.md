# Sports Alert App 🚨

Personalized sports news aggregator with spoiler-free mode.

## Quick Start

```bash
cd sports-alert
npm install
npm start
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Health check |
| `/api/articles` | GET | Get articles (query: `?keyword=Ronaldo&source=nrk&limit=10`) |
| `/api/interests` | GET | Get current interests |
| `/api/interests` | POST | Update interests |
| `/api/scrape` | POST | Trigger manual scrape |

## Example Usage

```bash
# Get all articles
curl http://localhost:3000/api/articles

# Filter by keyword
curl http://localhost:3000/api/articles?keyword=Ronaldo

# Update interests
curl -X POST http://localhost:3000/api/interests \
  -H "Content-Type: application/json" \
  -d '{
    "keywords": ["Ronaldo", "Liverpool", "triatlon"],
    "teams": ["Liverpool", "Real Madrid"],
    "spoilerMode": ["match-123"]
  }'

# Trigger scrape
curl -X POST http://localhost:3000/api/scrape
```

## Features

- ✅ RSS scraping from NRK, VG, BBC Sport
- ✅ Keyword-based filtering
- ✅ Auto-scrape every 5 minutes
- ✅ Quiet hours (no alerts 23:00-08:00)
- ✅ Spoiler mode placeholder
- 🔄 Push notifications (next)
- 🔄 Mobile app (next)

## Data Sources

- NRK Sport RSS
- VG Sport RSS  
- BBC Sport RSS

## Next Steps

1. Add Firebase for push notifications
2. Build React Native frontend
3. Add more sources (API-Football, etc.)
4. User authentication
