from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import subprocess

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Run alembic migrations dynamically on startup
    print("Running database migrations...")
    try:
        subprocess.run(["uv", "run", "alembic", "upgrade", "head"], check=True)
        print("Database migrations applied successfully.")
    except subprocess.CalledProcessError as e:
        print(f"Error applying migrations: {e}")
    yield
    print("Shutting down application...")

import os
is_production = os.getenv("PRODUCTION", "0") == "1"

app_kwargs = {
    "lifespan": lifespan,
    "title": "WhatsApp AI Extractor API"
}

if is_production:
    app_kwargs.update({
        "docs_url": None,
        "redoc_url": None,
        "openapi_url": None
    })

app = FastAPI(**app_kwargs)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev MVP
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "WhatsApp AI Extractor API is running."}

from src.api.conversations_routes import router as conversations_router
from src.api.fields_routes import router as fields_router
from src.api.whatsapp_routes import router as whatsapp_router

app.include_router(conversations_router, prefix="/api", tags=["conversations"])
app.include_router(fields_router, prefix="/api", tags=["fields"])
app.include_router(whatsapp_router, prefix="/api", tags=["whatsapp"])
