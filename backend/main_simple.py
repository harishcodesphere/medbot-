from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn

from app.database import engine, Base
from app.routers import patients, analytics, ai, staff
from app.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown


app = FastAPI(
    title="MedAssist API",
    description="AI-Powered Emergency Triage System API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include basic routers only
app.include_router(patients.router, prefix="/api/v1", tags=["patients"])
app.include_router(analytics.router, prefix="/api/v1", tags=["analytics"])
app.include_router(ai.router, prefix="/api/v1", tags=["ai"])
app.include_router(staff.router, prefix="/api/v1", tags=["staff"])

# Comment out new routers for now
# app.include_router(communication.router, prefix="/api/v1", tags=["communication"])
# app.include_router(patient_chatbot.router, prefix="/api/v1", tags=["patient_chatbot"])


@app.get("/")
async def root():
    return {"message": "MedAssist API - AI-Powered Emergency Triage System"}


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "MedAssist API"}


if __name__ == "__main__":
    uvicorn.run("main_simple:app", host="127.0.0.1", port=8000, reload=True)
