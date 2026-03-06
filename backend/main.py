from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, jobs, candidates, applications
from ai.embedder import get_model

app = FastAPI(
    title="SkillMatch AI",
    description="Intelligent Resume Screening & Skill Matching Platform",
    version="1.0.0",
)

# ─── CORS ───
# ⚠️ MODIFY: In production, replace "*" with your actual frontend URL
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── ROUTERS ───
app.include_router(auth.router)
app.include_router(jobs.router)
app.include_router(candidates.router)
app.include_router(applications.router)


@app.on_event("startup")
async def startup_event():
    """Pre-load the MiniLM model on startup so first request isn't slow."""
    print("🚀 SkillMatch AI starting up...")
    get_model()
    print("✅ All systems ready.")


@app.get("/")
def root():
    return {"status": "SkillMatch AI is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}