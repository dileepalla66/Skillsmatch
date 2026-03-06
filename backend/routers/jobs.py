from fastapi import APIRouter, Depends, HTTPException
from database import supabase
from models import JobCreate, JobResponse
from auth import get_current_user, require_role
from ai.extractor import extract_skills
from ai.embedder import embed_text
from typing import List

router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.post("/", response_model=JobResponse)
def post_job(body: JobCreate, user=Depends(require_role("hr"))):
    """HR posts a new job. Triggers JD embedding for future matching."""

    # Extract skills from JD text if not provided
    if not body.required_skills:
        body.required_skills = extract_skills(body.description)

    # Generate JD embedding
    jd_embedding = embed_text(body.description)

    result = supabase.table("jobs").insert({
        "title": body.title,
        "company": body.company,
        "description": body.description,
        "required_skills": body.required_skills,
        "experience_required": body.experience_required,
        "location": body.location,
        "salary": body.salary,
        "posted_by": user["sub"],
        "jd_embedding": jd_embedding,
    }).execute()

    return result.data[0]


@router.get("/", response_model=List[JobResponse])
def list_jobs(user=Depends(get_current_user)):
    """All users can browse active jobs."""
    result = supabase.table("jobs").select(
        "id, title, company, description, required_skills, experience_required, location, salary, status, posted_by, created_at"
    ).eq("status", "active").order("created_at", desc=True).execute()
    return result.data


@router.get("/my", response_model=List[JobResponse])
def my_jobs(user=Depends(require_role("hr"))):
    """HR sees only their own posted jobs."""
    result = supabase.table("jobs").select("*").eq("posted_by", user["sub"]).order("created_at", desc=True).execute()
    return result.data


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: str, user=Depends(get_current_user)):
    result = supabase.table("jobs").select("*").eq("id", job_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Job not found")
    return result.data[0]


@router.patch("/{job_id}/close")
def close_job(job_id: str, user=Depends(require_role("hr"))):
    """HR closes a job posting."""
    supabase.table("jobs").update({"status": "closed"}).eq("id", job_id).eq("posted_by", user["sub"]).execute()
    return {"message": "Job closed"}