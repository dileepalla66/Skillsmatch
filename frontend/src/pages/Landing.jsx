import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const navigate = useNavigate()

  const features = [
    { icon: '🔍', title: 'AI Resume Parsing', desc: 'Automatically extract skills, experience, and education from PDF/DOCX resumes using spaCy NLP.' },
    { icon: '🧠', title: 'Smart Skill Matching', desc: 'MiniLM embeddings + cosine similarity compute a precise match score between candidate and job.' },
    { icon: '📊', title: 'Instant Rankings', desc: 'Candidates ranked by compatibility the moment they apply. HR sees ranked results immediately.' },
    { icon: '🎯', title: 'Skill Gap Analysis', desc: 'Identify exactly which skills are missing for each candidate vs the job requirements.' },
    { icon: '👤', title: 'Candidate Portal', desc: 'Candidates browse jobs, upload resumes, track application status — all in one place.' },
    { icon: '🏢', title: 'HR Dashboard', desc: 'Post jobs, review applicants, update statuses, and close positions with ease.' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0D1B2A 0%, #0A2A35 60%, #0A1520 100%)' }}>
      {/* Navbar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 58, borderBottom: '1px solid rgba(10,147,150,0.15)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 100, background: 'rgba(13,27,42,0.97)' }}>
        <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, color: '#fff' }}>
          Skill<span style={{ color: '#0A9396' }}>Match</span> AI
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-outline" style={{ padding: '8px 20px', fontSize: 14 }} onClick={() => navigate('/login')}>Sign In</button>
          <button className="btn-primary" style={{ padding: '8px 20px', fontSize: 14 }} onClick={() => navigate('/login')}>Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ padding: '80px 60px 60px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(10,147,150,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(10,147,150,0.07) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
        <div style={{ position: 'absolute', top: -100, right: -100, width: 500, height: 500, background: 'radial-gradient(circle, rgba(10,147,150,0.18) 0%, transparent 70%)', borderRadius: '50%' }} />

        <div style={{ position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(10,147,150,0.15)', border: '1px solid rgba(10,147,150,0.35)', borderRadius: 20, padding: '6px 16px', fontSize: 12, color: '#94D2BD', fontWeight: 600, marginBottom: 28 }}>
            ⚡ Powered by MiniLM + spaCy
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 58, fontWeight: 800, color: '#fff', lineHeight: 1.08, letterSpacing: -2, maxWidth: 700, marginBottom: 20 }}>
            Hire Smarter with<br /><span style={{ color: '#0A9396' }}>AI-Powered</span> Matching
          </h1>
          <p style={{ color: '#94D2BD', fontSize: 17, maxWidth: 520, lineHeight: 1.65, fontWeight: 300, marginBottom: 36 }}>
            Instantly rank candidates by skill compatibility. Eliminate resume-reading bias. Find the right hire in minutes, not days.
          </p>
          <div style={{ display: 'flex', gap: 14 }}>
            <button className="btn-primary" style={{ fontSize: 16, padding: '14px 36px' }} onClick={() => navigate('/login')}>
              Start Screening →
            </button>
            <button className="btn-outline" style={{ fontSize: 16, padding: '14px 36px' }} onClick={() => navigate('/login')}>
              Post a Job
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 48, marginTop: 56 }}>
          {[['100%', 'Local & Offline'], ['All-MiniLM', 'Embedding Model'], ['0ms', 'Setup Time']].map(([num, lbl]) => (
            <div key={lbl}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 32, fontWeight: 800, color: '#0A9396' }}>{num}</div>
              <div style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>{lbl}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, padding: '0 60px 80px' }}>
        {features.map(f => (
          <div key={f.title} className="card" style={{ transition: 'all 0.25s', cursor: 'default' }}>
            <div style={{ fontSize: 28, marginBottom: 14 }}>{f.icon}</div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 16, marginBottom: 8 }}>{f.title}</div>
            <div style={{ color: '#64748B', fontSize: 13, lineHeight: 1.6 }}>{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}