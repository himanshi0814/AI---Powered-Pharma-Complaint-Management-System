import os

class Settings:
    APP_NAME: str = "AIVOA Pharma QMS - Complaint Management"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./qms_complaints.db")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_PRIMARY_MODEL: str = os.getenv("GROQ_PRIMARY_MODEL", "gemma2-9b-it")
    GROQ_REASONING_MODEL: str = os.getenv("GROQ_REASONING_MODEL", "llama-3.3-70b-versatile")

settings = Settings()
