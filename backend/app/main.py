from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.database import engine, Base
from app.api.routes import (
    auth, leads, properties, analytics,
    chatbot, valuation, voice, social, ads, crm, investor
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            print("DB connected successfully")
    except Exception as e:
        print("DB connection failed at startup:", e)
    yield
    await engine.dispose()

app = FastAPI(
    title="EstateLink API",
    description="AI-Powered Real Estate Lead Generation Platform for Lagos",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS must be added FIRST, before any other middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "https://estatelink-fixed2.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router,       prefix="/api/auth",       tags=["Auth"])
app.include_router(leads.router,      prefix="/api/leads",      tags=["Leads"])
app.include_router(properties.router, prefix="/api/properties", tags=["Properties"])
app.include_router(analytics.router,  prefix="/api/analytics",  tags=["Analytics"])
app.include_router(chatbot.router,    prefix="/api/chatbot",    tags=["Chatbot"])
app.include_router(valuation.router,  prefix="/api/valuation",  tags=["Valuation"])
app.include_router(voice.router,      prefix="/api/voice",      tags=["Voice"])
app.include_router(social.router,     prefix="/api/social",     tags=["Social"])
app.include_router(ads.router,        prefix="/api/ads",        tags=["Ads"])
app.include_router(crm.router,        prefix="/api/crm",        tags=["CRM"])
app.include_router(investor.router,   prefix="/api/investor",   tags=["Investor"])


@app.get("/")
async def root():
    return {"message": "EstateLink API v1.0", "status": "operational"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.get("/ping")
async def ping():
    return {"pong": True}
