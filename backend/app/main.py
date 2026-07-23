from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from .database import engine, Base
from .routers import complaints, analytics
from .config import settings
from .seed import seed_database

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    description="Enterprise AI-Powered Customer Complaint Management System for Pharmaceutical API and FDF Manufacturing.",
    version="1.0.0"
)

# CORS Middleware setup for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(complaints.router)
app.include_router(analytics.router)

@app.on_event("startup")
def startup_event():
    print(f"Starting {settings.APP_NAME}...")
    try:
        seed_database()
    except Exception as e:
        print(f"[Startup Warning] Seed execution: {e}")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": settings.APP_NAME,
        "models": {
            "primary": settings.GROQ_PRIMARY_MODEL,
            "reasoning": settings.GROQ_REASONING_MODEL,
            "groq_api_key_configured": bool(settings.GROQ_API_KEY)
        },
        "docs_url": "/docs"
    }
