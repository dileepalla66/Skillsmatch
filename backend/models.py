from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ─── AUTH ───
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str  # 'hr' or 'candidate'

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: str
    full_name: str


# ─── JOBS ───
class JobCreate(BaseModel):
    title: str
    company: str
    description: str
    required_skills: List[str] = []
    experience_required: Optional[str] = None
    location: Optional[str] = None
    salary: Optional[str] = None

class JobResponse(BaseModel):
    id: str
    title: str
    company: str
    description: str
    required_skills: List[str]
    experience_required: Optional[str]
    location: Optional[str]
    salary: Optional[str]
    status: str
    posted_by: str
    created_at: str


# ─── APPLICATIONS ───
class ApplicationResponse(BaseModel):
    id: str
    candidate_id: str
    job_id: str
    match_score: float
    skill_gaps: List[str]
    matched_skills: List[str]
    status: str
    applied_at: str
    candidate_name: Optional[str] = None


# ─── RANKINGS ───
class RankedCandidate(BaseModel):
    rank: int
    candidate_id: str
    candidate_name: str
    match_score: float
    matched_skills: List[str]
    skill_gaps: List[str]
    status: str


# ─── RESUME ───
class ResumeData(BaseModel):
    candidate_id: str
    filename: str
    extracted_skills: List[str]
    experience_text: str
    education_text: str