import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import api from '../../api/client'

export default function HRPostJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', company: '', description: '',
    required_skills: '', experience_required: '',
    location: '', salary: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const submit = async () => {
    if (!form.title || !form.company || !form.description) {
      setError('Title, company and description are required')
      return
    }
    setLoading(true)
    setError('')
    try {
      const skills = form.required_skills
        ? form.required_skills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
        : []
      await api.post('/jobs', { ...form, required_skills: skills })
      navigate('/hr')
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to post job')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>Post a Job 📝</h1>
          <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Fill in job details. AI will auto-extract skills from description if you don't list them.</p>
        </div>

        <div style={{ maxWidth: 700 }}>
          <div className="card">
            {[
              { label: 'Job Title *', name: 'title', placeholder: 'e.g. Senior Frontend Developer' },
              { label: 'Company *', name: 'company', placeholder: 'e.g. TechCorp Inc.' },
              { label: 'Location', name: 'location', placeholder: 'e.g. Remote / Chennai' },
              { label: 'Salary Range', name: 'salary', placeholder: 'e.g. ₹15–25 LPA' },
              { label: 'Experience Required', name: 'experience_required', placeholder: 'e.g. 3+ years' },
            ].map(f => (
              <div key={f.name} style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{f.label}</label>
                <input className="form-input" name={f.name} placeholder={f.placeholder} value={form[f.name]} onChange={handle} />
              </div>
            ))}

            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Required Skills (comma-separated, or leave blank to auto-extract)
              </label>
              <input
                className="form-input" name="required_skills"
                placeholder="e.g. python, react, docker, sql"
                value={form.required_skills} onChange={handle}
              />
              <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>💡 If left blank, AI will extract skills from the job description</div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Job Description *</label>
              <textarea
                className="form-input"
                name="description"
                placeholder="Describe the role, responsibilities, requirements..."
                value={form.description}
                onChange={handle}
                rows={8}
                style={{ resize: 'vertical' }}
              />
            </div>

            {error && <div style={{ color: '#EE4B6A', fontSize: 13, marginBottom: 16, padding: '8px 12px', background: 'rgba(238,75,106,0.08)', borderRadius: 8 }}>{error}</div>}

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={submit} disabled={loading}>
                {loading ? '⏳ Embedding JD...' : '🚀 Post Job'}
              </button>
              <button className="btn-outline" onClick={() => navigate('/hr')}>Cancel</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}