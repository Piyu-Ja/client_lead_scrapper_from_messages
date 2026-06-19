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

app = FastAPI(lifespan=lifespan, title="WhatsApp AI Extractor API")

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

from src.api.routes import router

app.include_router(router, prefix="/api")
