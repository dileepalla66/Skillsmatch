"""
extractor.py — Extract skills, education, experience from resume text using spaCy.

⚠️ MODIFY: Expand SKILLS_LIST below with more domain-specific skills
   to improve extraction accuracy for your target job roles.
"""
import re
import spacy

nlp = spacy.load("en_core_web_sm")

# ─── MODIFY THIS LIST — Add more skills relevant to your domain ───
SKILLS_LIST = [
    # Programming Languages
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
    "kotlin", "swift", "r", "scala", "php", "ruby", "matlab",
    # Web Frontend
    "react", "react.js", "vue", "vue.js", "angular", "html", "css",
    "tailwind", "bootstrap", "next.js", "nuxt",
    # Web Backend
    "node.js", "fastapi", "flask", "django", "spring boot", "express",
    "rest api", "graphql", "websocket",
    # Databases
    "sql", "mysql", "postgresql", "mongodb", "redis", "sqlite",
    "supabase", "firebase", "elasticsearch",
    # Cloud & DevOps
    "aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "jenkins",
    "github actions", "terraform", "linux", "git",
    # AI / ML / Data
    "machine learning", "deep learning", "nlp", "computer vision",
    "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy",
    "transformers", "hugging face", "openai", "langchain",
    "data analysis", "data visualization", "power bi", "tableau",
    # Soft Skills
    "leadership", "teamwork", "communication", "problem solving",
    "project management", "agile", "scrum",
]

SKILLS_SET = set(s.lower() for s in SKILLS_LIST)


def extract_skills(text: str) -> list[str]:
    """Match skills from text using keyword matching (case-insensitive)."""
    text_lower = text.lower()
    found = []
    for skill in SKILLS_LIST:
        # Word boundary match to avoid partial matches
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            found.append(skill)
    return list(set(found))


def extract_experience_section(text: str) -> str:
    """
    Extract the experience/work history section from resume text.
    Uses heuristic section header detection.
    """
    lines = text.split('\n')
    experience_lines = []
    in_section = False

    experience_headers = ['experience', 'work experience', 'employment', 'work history', 'professional experience']
    stop_headers = ['education', 'skills', 'projects', 'certifications', 'awards', 'publications', 'references']

    for line in lines:
        line_lower = line.strip().lower()
        if any(h in line_lower for h in experience_headers):
            in_section = True
            continue
        if in_section and any(h in line_lower for h in stop_headers):
            break
        if in_section and line.strip():
            experience_lines.append(line.strip())

    return " ".join(experience_lines[:20])  # limit to first 20 lines of section


def extract_education_section(text: str) -> str:
    """Extract the education section from resume text."""
    lines = text.split('\n')
    education_lines = []
    in_section = False

    edu_headers = ['education', 'academic background', 'qualifications', 'academic qualifications']
    stop_headers = ['experience', 'skills', 'projects', 'certifications', 'work history']

    for line in lines:
        line_lower = line.strip().lower()
        if any(h in line_lower for h in edu_headers):
            in_section = True
            continue
        if in_section and any(h in line_lower for h in stop_headers):
            break
        if in_section and line.strip():
            education_lines.append(line.strip())

    return " ".join(education_lines[:10])


def extract_name_and_contact(text: str) -> dict:
    """
    Extract candidate name and contact info using spaCy NER + regex.
    """
    doc = nlp(text[:500])  # Only parse top of resume
    name = None
    for ent in doc.ents:
        if ent.label_ == "PERSON":
            name = ent.text
            break

    email = None
    email_match = re.search(r'[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}', text)
    if email_match:
        email = email_match.group()

    phone = None
    phone_match = re.search(r'(\+?\d[\d\s\-().]{7,}\d)', text)
    if phone_match:
        phone = phone_match.group().strip()

    return {"name": name, "email": email, "phone": phone}


def analyze_resume(text: str) -> dict:
    """Full resume analysis — returns structured extraction result."""
    return {
        "skills": extract_skills(text),
        "experience": extract_experience_section(text),
        "education": extract_education_section(text),
        "contact": extract_name_and_contact(text),
    }


def analyze_job_description(jd_text: str) -> dict:
    """Extract required skills and context from a job description."""
    return {
        "required_skills": extract_skills(jd_text),
        "full_text": jd_text,
    }