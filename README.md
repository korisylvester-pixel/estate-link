# EstateLink 🏠
### AI-Powered Real Estate Lead Generation & Client Acquisition Platform
**Built for the Lagos Property Market**

---

## What it does

EstateLink is a full-stack, production-ready platform that automates your real estate sales pipeline using AI:

- **Captures leads** from your website, WhatsApp, social media, and ad campaigns
- **Scores every lead 0–100** automatically based on budget, location, timeline, and engagement
- **Qualifies leads via AI** — chatbot handles initial conversations 24/7
- **Matches buyers to properties** intelligently
- **Generates ads automatically** for Facebook, Instagram, TikTok, Google
- **Monitors social media** for purchase-intent posts in Lagos
- **AI Voice Agent** calls and qualifies leads before routing to human agents
- **Property Valuation** estimates fair market value for any Lagos property
- **Investor ROI Calculator** with projections and growth area recommendations

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS, Recharts |
| Backend | Python 3.12, FastAPI, SQLAlchemy (async) |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Auth | JWT (python-jose) + bcrypt |
| AI | OpenAI GPT-4o-mini (optional) |
| Deployment | Docker + Docker Compose |

---

## Project Structure

```
estatelink/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + CORS + lifespan
│   │   ├── core/
│   │   │   ├── config.py        # All env vars via pydantic-settings
│   │   │   ├── database.py      # Async SQLAlchemy engine + session
│   │   │   └── security.py      # JWT + bcrypt + get_current_user
│   │   ├── models/
│   │   │   └── models.py        # All DB models (Lead, Property, CRM, etc.)
│   │   ├── schemas/
│   │   │   └── schemas.py       # Pydantic request/response schemas
│   │   └── api/routes/
│   │       ├── auth.py          # /register, /login, /me
│   │       ├── leads.py         # Full CRUD + auto-scoring
│   │       ├── properties.py    # Property listings CRUD
│   │       ├── analytics.py     # Dashboard stats + conversion
│   │       ├── chatbot.py       # AI chat (OpenAI or mock)
│   │       ├── valuation.py     # Property valuation engine
│   │       ├── voice.py         # Voice call management
│   │       ├── social.py        # Social listening posts
│   │       ├── ads.py           # AI ad generation
│   │       ├── crm.py           # Pipeline management
│   │       └── investor.py      # ROI calculator + hotspots
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Router setup
│   │   ├── main.tsx             # Entry point
│   │   ├── index.css            # Tailwind + custom classes
│   │   ├── lib/
│   │   │   ├── api.ts           # Axios client + all API calls
│   │   │   ├── store.ts         # Zustand auth store
│   │   │   └── utils.ts         # Formatters, helpers
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── AppLayout.tsx  # Protected layout wrapper
│   │   │   │   ├── Sidebar.tsx    # Navigation with SVG icons
│   │   │   │   └── Topbar.tsx     # Header bar
│   │   │   └── ui/
│   │   │       └── index.tsx      # StatCard, ScoreBadge, etc.
│   │   └── pages/
│   │       ├── Auth.tsx           # Login + Register
│   │       ├── Dashboard.tsx      # Overview with charts
│   │       ├── Leads.tsx          # Lead management table
│   │       └── OtherPages.tsx     # All other 11 pages
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── nginx.conf
│
└── docker-compose.yml
```

---

## Quick Start (Local Development)

### Prerequisites
- Docker & Docker Compose installed
- Node.js 20+ (for local frontend dev)
- Python 3.12+ (for local backend dev)

### 1. Clone and configure

```bash
git clone https://github.com/yourusername/estatelink.git
cd estatelink

# Backend env
cp backend/.env.example backend/.env
# Edit backend/.env with your values (see config section below)

# Frontend env
cp frontend/.env.example frontend/.env
```

### 2. Start with Docker (recommended)

```bash
docker-compose up --build
```

This starts:
- **PostgreSQL** on port 5432
- **Redis** on port 6379
- **Backend API** on http://localhost:8000
- **Frontend** on http://localhost:3000

### 3. Or run locally without Docker

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

# Start PostgreSQL and Redis first (or use Docker for just those)
docker-compose up db redis -d

uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Opens on http://localhost:3000
```

---

## Environment Variables

Edit `backend/.env`:

```env
# Required
DATABASE_URL=postgresql+asyncpg://estatelink:estatelink@localhost:5432/estatelink
SECRET_KEY=your-random-64-char-secret  # openssl rand -hex 32

# Optional — enables real AI responses
OPENAI_API_KEY=sk-...

# Optional — enables voice calls
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Optional — enables WhatsApp
WHATSAPP_TOKEN=
WHATSAPP_PHONE_ID=
```

---

## API Documentation

Once the backend is running, visit:
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

### Key endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/leads/` | List leads (paginated, filtered) |
| POST | `/api/leads/` | Create lead (auto-scores) |
| GET | `/api/analytics/dashboard` | Dashboard stats |
| POST | `/api/chatbot/message` | Send chat message |
| POST | `/api/valuation/estimate` | Get AI valuation |
| POST | `/api/investor/roi` | Calculate ROI |
| POST | `/api/ads/generate` | Generate ad copy |
| GET | `/api/crm/pipeline` | Get Kanban pipeline |

---

## Connecting OpenAI

1. Get your API key from https://platform.openai.com
2. Add to `backend/.env`:
   ```
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-4o-mini
   ```
3. Restart the backend

**This enables:**
- Real AI responses in the chatbot (instead of mock replies)
- Intelligent ad copy generation
- Natural language property matching

---

## Deployment to Production

### Option A — Single VPS (DigitalOcean / Render / Railway)

1. Push to GitHub
2. Connect to Railway/Render
3. Set environment variables in the dashboard
4. Deploy — it uses Docker Compose automatically

### Option B — Cloud (AWS / GCP)

```bash
# Build and push images
docker build -t estatelink-backend ./backend
docker build -t estatelink-frontend ./frontend

# Push to ECR / GCR / Docker Hub
docker tag estatelink-backend your-registry/estatelink-backend:latest
docker push your-registry/estatelink-backend:latest
```

### Option C — VPS with Nginx

```bash
# On your server
git clone https://github.com/yourusername/estatelink
cd estatelink
cp backend/.env.example backend/.env
# Edit .env with production values
docker-compose -f docker-compose.yml up -d --build

# Point your domain to the server
# Add SSL with Certbot:
certbot --nginx -d app.estatelink.ng
```

---

## Roadmap

### Phase 1 (Now)
- [x] Full dashboard with 13 sections
- [x] Lead capture + auto-scoring
- [x] AI chatbot (mock + OpenAI)
- [x] Property valuation engine
- [x] ROI calculator
- [x] Social listening UI
- [x] AI ad generator
- [x] JWT authentication

### Phase 2 (Next)
- [ ] WhatsApp Business API integration
- [ ] Twilio voice calls (live)
- [ ] Real social media scraping (Twitter/X API)
- [ ] Meta Ads API — publish ads directly
- [ ] Email campaign automation
- [ ] Property image upload (S3)
- [ ] SMS notifications (Termii)

### Phase 3 (Scale)
- [ ] Mobile app (React Native)
- [ ] Multi-agency / white-label
- [ ] Advanced ML lead scoring model
- [ ] Property recommendation engine (vector similarity)
- [ ] Lagos price index (public data aggregation)

---

## License
MIT — build freely, close deals confidently.

---

*Built with ❤️ for the Lagos real estate market*
# estate-link
