from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from database import supabase
from auth import get_current_user, require_role
from ai.parser import parse_resume
from ai.extractor import analyze_resume
from ai.embedder import embed_text

router = APIRouter(prefix="/candidates", tags=["Candidates"])


@router.post("/resume")
async def upload_resume(
    file: UploadFile = File(...),
    user=Depends(require_role("candidate"))
):
    """
    Candidate uploads their resume (PDF or DOCX).
    Triggers: parse → NLP extraction → embedding → store in DB.
    """
    if not file.filename.endswith((".pdf", ".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")

    file_bytes = await file.read()

    # Step 1: Parse raw text
    raw_text = parse_resume(file_bytes, file.filename)

    if not raw_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from resume. Ensure it's not a scanned image.")

    # Step 2: NLP extraction
    extracted = analyze_resume(raw_text)

    # Step 3: Generate embedding
    resume_embedding = embed_text(raw_text)

    # Step 4: Upsert into DB (update if resume already exists for this candidate)
    existing = supabase.table("resumes").select("id").eq("candidate_id", user["sub"]).execute()

    resume_data = {
        "candidate_id": user["sub"],
        "filename": file.filename,
        "raw_text": raw_text,
        "extracted_skills": extracted["skills"],
        "experience_text": extracted["experience"],
        "education_text": extracted["education"],
        "resume_embedding": resume_embedding,
    }

    if existing.data:
        supabase.table("resumes").update(resume_data).eq("candidate_id", user["sub"]).execute()
        message = "Resume updated successfully"
    else:
        supabase.table("resumes").insert(resume_data).execute()
        message = "Resume uploaded successfully"

    return {
        "message": message,
        "extracted_skills": extracted["skills"],
        "experience_preview": extracted["experience"][:200] if extracted["experience"] else "",
        "education_preview": extracted["education"][:200] if extracted["education"] else "",
    }


@router.get("/profile")
def get_profile(user=Depends(require_role("candidate"))):
    """Get candidate's profile including extracted resume data."""
    user_data = supabase.table("users").select("id, email, full_name, role, created_at").eq("id", user["sub"]).execute()
    resume_data = supabase.table("resumes").select(
        "filename, extracted_skills, experience_text, education_text, uploaded_at"
    ).eq("candidate_id", user["sub"]).execute()

    return {
        "user": user_data.data[0] if user_data.data else None,
        "resume": resume_data.data[0] if resume_data.data else None,
    }