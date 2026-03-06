-- SkillMatch AI — Supabase Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (both HR and Candidates)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('hr', 'candidate')),
  full_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Jobs table (posted by HR)
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  description TEXT NOT NULL,
  required_skills TEXT[] DEFAULT '{}',
  experience_required TEXT,
  location TEXT,
  salary TEXT,
  posted_by UUID REFERENCES users(id),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  jd_embedding FLOAT[] DEFAULT NULL,  -- MiniLM vector stored here
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Resumes table (one per candidate, updated on re-upload)
CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  candidate_id UUID UNIQUE REFERENCES users(id),
  filename TEXT,
  raw_text TEXT,
  extracted_skills TEXT[] DEFAULT '{}',
  experience_text TEXT,
  education_text TEXT,
  resume_embedding FLOAT[] DEFAULT NULL,  -- MiniLM vector stored here
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Applications table (candidate applies to job → triggers AI pipeline)
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  candidate_id UUID REFERENCES users(id),
  job_id UUID REFERENCES jobs(id),
  match_score FLOAT DEFAULT 0,
  skill_gaps TEXT[] DEFAULT '{}',
  matched_skills TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'review', 'shortlisted', 'rejected')),
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(candidate_id, job_id)  -- prevent duplicate applications
);

-- Indexes for performance
CREATE INDEX idx_applications_job_id ON applications(job_id);
CREATE INDEX idx_applications_candidate_id ON applications(candidate_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_posted_by ON jobs(posted_by);