from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.connection import engine, Base
from app.routers import (
    members_router,
    chits_router,
    monthly_amounts_router,
    summary_router,
    messages_router
)

# Initialize database tables on application startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ChitDesk Backend API",
    description="Local business management backend for ChitDesk organizers",
    version="1.0.0"
)

# Enable CORS for local Vite development frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(members_router.router)
app.include_router(chits_router.router)
app.include_router(monthly_amounts_router.router)
app.include_router(summary_router.router)
app.include_router(messages_router.router)

@app.get("/")
def root():
    return {"app": "ChitDesk API", "status": "running"}
