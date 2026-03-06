"""
scorer.py — Compute match score between a resume and a job description.

Scoring Formula:
  Final Score = (skills_score × 0.55) + (semantic_score × 0.30) + (education_score × 0.15)

⚠️ MODIFY: Adjust WEIGHTS below if you want to prioritize different sections.
"""
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from .extractor import extract_skills, analyze_job_description

# ─── MODIFY: Tune these weights (must sum to 1.0) ───
WEIGHTS = {
    "skills": 0.55,       # Exact skill keyword overlap
    "semantic": 0.30,     # MiniLM full-text similarity
    "education": 0.15,    # Education section similarity
}


def cosine_score(vec_a: list[float], vec_b: list[float]) -> float:
    """Compute cosine similarity between two vectors. Returns 0.0–1.0."""
    if not vec_a or not vec_b:
        return 0.0
    a = np.array(vec_a).reshape(1, -1)
    b = np.array(vec_b).reshape(1, -1)
    sim = cosine_similarity(a, b)[0][0]
    return float(np.clip(sim, 0.0, 1.0))


def skill_overlap_score(candidate_skills: list[str], job_skills: list[str]) -> float:
    """
    Jaccard-style overlap between candidate skills and job required skills.
    Returns 0.0–1.0.
    """
    if not job_skills:
        return 0.5  # No JD skills listed → neutral score

    c_set = set(s.lower() for s in candidate_skills)
    j_set = set(s.lower() for s in job_skills)

    matched = c_set & j_set
    score = len(matched) / len(j_set)
    return min(score, 1.0)


def compute_match(
    resume_text: str,
    resume_skills: list[str],
    resume_edu: str,
    resume_embedding: list[float],
    jd_text: str,
    jd_skills: list[str],
    jd_embedding: list[float],
) -> dict:
    """
    Full matching computation.
    Returns: { final_score, matched_skills, skill_gaps, breakdown }
    """
    from .embedder import embed_text

    # 1. Skill keyword overlap
    s_score = skill_overlap_score(resume_skills, jd_skills)

    # 2. Semantic full-text similarity (resume vs JD)
    sem_score = cosine_score(resume_embedding, jd_embedding)

    # 3. Education section vs JD (if embeddings differ significantly)
    if resume_edu:
        edu_embedding = embed_text(resume_edu)
        edu_score = cosine_score(edu_embedding, jd_embedding)
    else:
        edu_score = 0.2  # Default low score if no education section found

    # Weighted final score (0–100)
    final = (
        s_score * WEIGHTS["skills"] +
        sem_score * WEIGHTS["semantic"] +
        edu_score * WEIGHTS["education"]
    ) * 100

    final = round(min(final, 100.0), 1)

    # Skill analysis
    c_set = set(s.lower() for s in resume_skills)
    j_set = set(s.lower() for s in jd_skills)
    matched = sorted(list(c_set & j_set))
    gaps = sorted(list(j_set - c_set))

    return {
        "final_score": final,
        "matched_skills": matched,
        "skill_gaps": gaps,
        "breakdown": {
            "skills_score": round(s_score * 100, 1),
            "semantic_score": round(sem_score * 100, 1),
            "education_score": round(edu_score * 100, 1),
        }
    }