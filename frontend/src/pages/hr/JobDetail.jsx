import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import api from '../../api/client'

export default function HRJobDetail() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [rankings, setRankings] = useState(null)

  useEffect(() => {
    api.get(`/jobs/${jobId}`).then(r => setJob(r.data))
    api.get(`/applications/rankings/${jobId}`).then(r => setRankings(r.data))
  }, [jobId])

  if (!job) return <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}><Sidebar /><main style={{ flex: 1, padding: 28, color: '#64748B' }}>Loading...</main></div>

  const total = rankings?.total || 0
  const ranked = rankings?.rankings || []

  // Score distribution buckets
  const dist = [
    { label: '90–100%', count: ranked.filter(r => r.match_score >= 90).length, color: '#22C55E' },
    { label: '75–89%', count: ranked.filter(r => r.match_score >= 75 && r.match_score < 90).length, color: '#0A9396' },
    { label: '60–74%', count: ranked.filter(r => r.match_score >= 60 && r.match_score < 75).length, color: '#E9C46A' },
    { label: 'Below 60%', count: ranked.filter(r => r.match_score < 60).length, color: '#EE4B6A' },
  ]

  // Most common skill gaps
  const gapCounts = {}
  ranked.forEach(r => r.skill_gaps.forEach(g => { gapCounts[g] = (gapCounts[g] || 0) + 1 }))
  const topGaps = Object.entries(gapCounts).sort((a, b) => b[1] - a[1]).slice(0, 5)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>{job.title} 🔍</div>
          <div style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>{job.company} · Job analysis & applicant insights</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 15, marginBottom: 14 }}>Job Overview</div>
              {[
                ['Location', job.location || '—'],
                ['Salary', job.salary || '—'],
                ['Experience', job.experience_required || '—'],
                ['Status', job.status],
                ['Applicants', `${total} total`],
                ['Posted', new Date(job.created_at).toLocaleDateString()],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid rgba(10,147,150,0.08)', fontSize: 13 }}>
                  <span style={{ color: '#64748B' }}>{k}</span>
                  <span style={{ color: '#fff', fontWeight: 600, textTransform: 'capitalize' }}>{v}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 15, marginBottom: 14 }}>Required Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                {job.required_skills.map(s => <span key={s} className="tag tag-teal">{s}</span>)}
              </div>
            </div>
          </div>

          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 15, marginBottom: 14 }}>Score Distribution</div>
              {dist.map(d => (
                <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 12, color: '#94D2BD', minWidth: 80 }}>{d.label}</span>
                  <div className="score-bar-wrap">
                    <div className="score-bar-fill" style={{ width: total ? `${(d.count / total) * 100}%` : '0%', background: d.color }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: d.color, minWidth: 20 }}>{d.count}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 15, marginBottom: 14 }}>Top Missing Skills (Across All Applicants)</div>
              {topGaps.length === 0 ? (
                <p style={{ color: '#64748B', fontSize: 13 }}>No gap data yet.</p>
              ) : topGaps.map(([skill, count]) => (
                <div key={skill} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid rgba(10,147,150,0.08)' }}>
                  <span style={{ color: '#94D2BD', fontSize: 13 }}>{skill}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 80, background: 'rgba(238,75,106,0.1)', borderRadius: 4, height: 6 }}>
                      <div style={{ width: total ? `${(count / total) * 100}%` : '0%', height: 6, background: '#EE4B6A', borderRadius: 4 }} />
                    </div>
                    <span className="tag tag-red" style={{ fontSize: 10 }}>{count}/{total}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 15, marginBottom: 14 }}>Quick Actions</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn-primary" style={{ padding: '10px 20px' }} onClick={() => navigate('/hr/candidates')}>🏆 View Rankings</button>
            <button className="btn-outline" style={{ padding: '10px 20px' }} onClick={async () => {
              await api.patch(`/jobs/${jobId}/close`)
              setJob(p => ({ ...p, status: 'closed' }))
            }}>✅ Close Job</button>
          </div>
        </div>
      </main>
    </div>
  )
}