# EstateLink — How to Start (Fixed Version)

## The Simplest Way (Recommended)

You need: **Docker Desktop** running + **Node.js** installed.

### Terminal 1 — Database + Backend
```bash
cd estatelink

# Start ONLY the database and backend via Docker
docker-compose up db backend
```
Wait until you see:
```
backend | INFO:     Application startup complete.
```

### Terminal 2 — Create the demo user (run this ONCE only)
```bash
cd estatelink/backend

# Install Python packages locally
python3 -m venv .venv
source .venv/bin/activate          # Mac/Linux
# .venv\Scripts\activate           # Windows

pip install -r requirements.txt

# Create the demo login user
python seed.py
```
You should see:
```
✅ Demo user created successfully!
   Email:    demo@estatelink.ng
   Password: demo1234
```

### Terminal 3 — Frontend
```bash
cd estatelink/frontend
npm install
npm run dev
```

### Open browser
Go to: **http://localhost:3000**

Login with:
- Email: `demo@estatelink.ng`
- Password: `demo1234`

---

## If you prefer running backend locally (no Docker for backend)

### Step 1 — Start just the database
```bash
docker-compose up db
```

### Step 2 — Run backend directly
```bash
cd estatelink/backend
python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt

# .env is already configured for localhost
uvicorn app.main:app --reload --port 8000
```

### Step 3 — Seed the database
Open a NEW terminal:
```bash
cd estatelink/backend
source .venv/bin/activate
python seed.py
```

### Step 4 — Start frontend
```bash
cd estatelink/frontend
npm install
npm run dev
```

---

## Verify everything is working

Test the backend is alive:
```bash
curl http://localhost:8000/ping
# Should return: {"pong":true}
```

Test you can register:
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","full_name":"Test User","password":"test1234"}'
# Should return a token
```

---

## Common Errors and Fixes

| Error | Fix |
|-------|-----|
| `connection reset by peer` | GzipMiddleware was removed — pull latest files |
| `No module named 'app'` | You must `cd backend` before running uvicorn |
| `ModuleNotFoundError` | Run `pip install -r requirements.txt` in your venv |
| `could not connect to server` | Make sure `docker-compose up db` is running |
| Login fails | Run `python seed.py` to create the demo user |
| `npm ERR! enoent` | You're in wrong folder — `cd frontend` first |
| Python 3.14 errors | Install Python 3.11 or 3.12 from python.org |

---

## Adding your OpenAI key

Edit `backend/.env` and add your key:
```
OPENAI_API_KEY=sk-your-key-here
```
Then restart the backend. The chatbot and ad generator will use real AI immediately.
