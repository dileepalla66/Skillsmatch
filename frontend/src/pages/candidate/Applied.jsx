import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/client'

const statusStyle = {
  shortlisted: { bg: 'rgba(34,197,94,0.15)', color: '#22C55E' },
  review: { bg: 'rgba(10,147,150,0.15)', color: '#0A9396' },
  pending: { bg: 'rgba(100,116,139,0.15)', color: '#94A3B8' },
  rejected: { bg: 'rgba(238,75,106,0.15)', color: '#EE4B6A' },
}

export default function CandidateApplied() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/applications/mine').then(r => {
      setApps(r.data)
      setLoading(false)
    })
  }, [])

  const scoreColor = (s) => s >= 75 ? '#22C55E' : s >= 50 ? '#0A9396' : '#E9C46A'

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>My Applications ✅</h1>
          <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Track your application status and match scores</p>
        </div>

        {loading && <p style={{ color: '#64748B' }}>Loading...</p>}
        {!loading && apps.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <div style={{ color: '#64748B' }}>No applications yet</div>
          </div>
        )}

        {apps.map(app => {
          const st = statusStyle[app.status] || statusStyle.pending
          return (
            <div key={app.id} className="card" style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 16 }}>{app.jobs?.title}</div>
                  <div style={{ color: '#64748B', fontSize: 13 }}>{app.jobs?.company} {app.jobs?.location && `• ${app.jobs.location}`}</div>
                  <div style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>Applied {new Date(app.applied_at).toLocaleDateString()}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: scoreColor(app.match_score) }}>{app.match_score}%</div>
                  <div style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: st.bg, color: st.color, textTransform: 'capitalize' }}>
                    {app.status}
                  </div>
                </div>
              </div>

              {/* Score bar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 12, color: '#64748B', minWidth: 80 }}>Match Score</span>
                <div className="score-bar-wrap">
                  <div className="score-bar-fill" style={{ width: `${app.match_score}%`, background: scoreColor(app.match_score) }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {app.matched_skills?.length > 0 && (
                  <div>
                    <span style={{ fontSize: 11, color: '#64748B', marginRight: 4 }}>✅ Matched:</span>
                    {app.matched_skills.map(s => <span key={s} className="tag tag-green" style={{ fontSize: 10 }}>{s}</span>)}
                  </div>
                )}
                {app.skill_gaps?.length > 0 && (
                  <div>
                    <span style={{ fontSize: 11, color: '#64748B', marginRight: 4 }}>⚠️ Missing:</span>
                    {app.skill_gaps.map(s => <span key={s} className="tag tag-red" style={{ fontSize: 10 }}>{s}</span>)}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </main>
    </div>
  )
}