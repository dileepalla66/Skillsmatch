from fastapi import APIRouter, Depends, HTTPException
from database import supabase
from auth import get_current_user, require_role
from ai.scorer import compute_match
from typing import List

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.post("/apply/{job_id}")
def apply_to_job(job_id: str, user=Depends(require_role("candidate"))):
    """
    Candidate applies to a job.
    Full AI pipeline runs here:
    resume → embed → cosine similarity with JD → score → store
    """
    candidate_id = user["sub"]

    # Check if already applied
    existing = supabase.table("applications").select("id").eq("candidate_id", candidate_id).eq("job_id", job_id).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Already applied to this job")

    # Fetch candidate's resume
    resume = supabase.table("resumes").select("*").eq("candidate_id", candidate_id).execute()
    if not resume.data:
        raise HTTPException(status_code=400, detail="Please upload your resume before applying")

    resume_data = resume.data[0]

    # Fetch job
    job = supabase.table("jobs").select("*").eq("id", job_id).execute()
    if not job.data:
        raise HTTPException(status_code=404, detail="Job not found")

    job_data = job.data[0]

    if job_data["status"] != "active":
        raise HTTPException(status_code=400, detail="This job is no longer accepting applications")

    # Run AI scoring pipeline
    result = compute_match(
        resume_text=resume_data["raw_text"],
        resume_skills=resume_data["extracted_skills"],
        resume_edu=resume_data["education_text"],
        resume_embedding=resume_data["resume_embedding"],
        jd_text=job_data["description"],
        jd_skills=job_data["required_skills"],
        jd_embedding=job_data["jd_embedding"],
    )

    # Determine auto-status based on score
    score = result["final_score"]
    if score >= 80:
        auto_status = "shortlisted"
    elif score >= 55:
        auto_status = "review"
    else:
        auto_status = "pending"

    # Store application
    app_result = supabase.table("applications").insert({
        "candidate_id": candidate_id,
        "job_id": job_id,
        "match_score": score,
        "skill_gaps": result["skill_gaps"],
        "matched_skills": result["matched_skills"],
        "status": auto_status,
    }).execute()

    return {
        "message": "Application submitted!",
        "match_score": score,
        "matched_skills": result["matched_skills"],
        "skill_gaps": result["skill_gaps"],
        "status": auto_status,
        "breakdown": result["breakdown"],
    }


@router.get("/mine")
def my_applications(user=Depends(require_role("candidate"))):
    """Candidate sees all their applications with scores."""
    result = supabase.table("applications").select(
        "*, jobs(title, company, location)"
    ).eq("candidate_id", user["sub"]).order("applied_at", desc=True).execute()
    return result.data


@router.get("/rankings/{job_id}")
def get_rankings(job_id: str, user=Depends(require_role("hr"))):
    """
    HR sees ranked candidates for a specific job.
    Returns candidates sorted by match_score descending.
    """
    result = supabase.table("applications").select(
        "*, users(full_name, email)"
    ).eq("job_id", job_id).order("match_score", desc=True).execute()

    ranked = []
    for i, app in enumerate(result.data):
        ranked.append({
            "rank": i + 1,
            "application_id": app["id"],
            "candidate_id": app["candidate_id"],
            "candidate_name": app["users"]["full_name"] if app.get("users") else "Unknown",
            "candidate_email": app["users"]["email"] if app.get("users") else "",
            "match_score": app["match_score"],
            "matched_skills": app["matched_skills"],
            "skill_gaps": app["skill_gaps"],
            "status": app["status"],
            "applied_at": app["applied_at"],
        })

    return {"job_id": job_id, "total": len(ranked), "rankings": ranked}


@router.patch("/{application_id}/status")
def update_status(application_id: str, status: str, user=Depends(require_role("hr"))):
    """HR manually updates candidate application status."""
    valid_statuses = ["pending", "review", "shortlisted", "rejected"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Status must be one of: {valid_statuses}")

    supabase.table("applications").update({"status": status}).eq("id", application_id).execute()
    return {"message": f"Status updated to {status}"}