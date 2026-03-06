import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/client'

export default function CandidateJobs() {
  const [jobs, setJobs] = useState([])
  const [applying, setApplying] = useState(null)
  const [results, setResults] = useState({})  // { jobId: { score, gaps, matched } }
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/jobs').then(r => setJobs(r.data))
  }, [])

  const apply = async (jobId) => {
    setApplying(jobId)
    try {
      const res = await api.post(`/applications/apply/${jobId}`)
      setResults(p => ({ ...p, [jobId]: res.data }))
    } catch (e) {
      const msg = e.response?.data?.detail || 'Error applying'
      setResults(p => ({ ...p, [jobId]: { error: msg } }))
    } finally {
      setApplying(null)
    }
  }

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.company.toLowerCase().includes(search.toLowerCase()) ||
    j.required_skills.some(s => s.toLowerCase().includes(search.toLowerCase()))
  )

  const scoreColor = (s) => s >= 75 ? '#22C55E' : s >= 50 ? '#0A9396' : '#E9C46A'

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>Job Market 💼</h1>
          <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Browse open positions and apply</p>
        </div>

        <input
          className="form-input"
          placeholder="🔍 Search by title, company, or skill..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ marginBottom: 20, maxWidth: 400 }}
        />

        {filtered.length === 0 && <p style={{ color: '#64748B' }}>No jobs found.</p>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {filtered.map(job => {
            const result = results[job.id]
            return (
              <div key={job.id} className="card">
                <div style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>{job.company}</div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 17, marginBottom: 6 }}>{job.title}</div>
                <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#64748B', marginBottom: 12 }}>
                  {job.location && <span>📍 {job.location}</span>}
                  {job.salary && <span>💰 {job.salary}</span>}
                  {job.experience_required && <span>🕐 {job.experience_required}</span>}
                </div>
                <div style={{ marginBottom: 12, display: 'flex', flexWrap: 'wrap' }}>
                  {job.required_skills.map(s => <span key={s} className="tag tag-teal">{s}</span>)}
                </div>

                {/* Result card after applying */}
                {result && !result.error && (
                  <div style={{ background: 'rgba(10,147,150,0.08)', border: '1px solid rgba(10,147,150,0.2)', borderRadius: 10, padding: 14, marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, color: '#94D2BD' }}>Match Score</span>
                      <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 22, color: scoreColor(result.match_score) }}>{result.match_score}%</span>
                    </div>
                    {result.matched_skills?.length > 0 && (
                      <div style={{ marginBottom: 6 }}>
                        <span style={{ fontSize: 11, color: '#64748B' }}>✅ Matched: </span>
                        {result.matched_skills.map(s => <span key={s} className="tag tag-green" style={{ fontSize: 10 }}>{s}</span>)}
                      </div>
                    )}
                    {result.skill_gaps?.length > 0 && (
                      <div>
                        <span style={{ fontSize: 11, color: '#64748B' }}>⚠️ Gaps: </span>
                        {result.skill_gaps.map(s => <span key={s} className="tag tag-red" style={{ fontSize: 10 }}>{s}</span>)}
                      </div>
                    )}
                  </div>
                )}

                {result?.error && (
                  <div style={{ color: '#EE4B6A', fontSize: 12, marginBottom: 10, padding: '8px 12px', background: 'rgba(238,75,106,0.08)', borderRadius: 8 }}>{result.error}</div>
                )}

                <button
                  className="btn-primary"
                  style={{ width: '100%', padding: '10px', fontSize: 14 }}
                  onClick={() => apply(job.id)}
                  disabled={applying === job.id || !!result}
                >
                  {applying === job.id ? '⏳ Analyzing resume...' : result ? '✅ Applied' : 'Apply Now'}
                </button>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}