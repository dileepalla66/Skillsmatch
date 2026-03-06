import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import api from '../../api/client'

export default function HRCandidates() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [selectedJob, setSelectedJob] = useState(null)
  const [rankings, setRankings] = useState(null)
  const [loading, setLoading] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    api.get('/jobs/my').then(r => setJobs(r.data))
  }, [])

  const loadRankings = async (jobId) => {
    setLoading(true)
    setSelectedJob(jobId)
    const res = await api.get(`/applications/rankings/${jobId}`)
    setRankings(res.data)
    setLoading(false)
  }

  const updateStatus = async (appId, status) => {
    setUpdatingId(appId)
    await api.patch(`/applications/${appId}/status?status=${status}`)
    loadRankings(selectedJob)
    setUpdatingId(null)
  }

  const scoreColor = (s) => s >= 75 ? '#22C55E' : s >= 50 ? '#0A9396' : '#E9C46A'
  const rankBg = (r) => r === 1 ? 'rgba(233,196,106,0.15)' : r === 2 ? 'rgba(148,210,189,0.08)' : r === 3 ? 'rgba(205,127,50,0.08)' : 'transparent'

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>Candidate Rankings 🏆</h1>
          <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Select a job to view AI-ranked applicants</p>
        </div>

        {/* Job selector */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
          {jobs.map(j => (
            <button key={j.id} onClick={() => loadRankings(j.id)} style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
              background: selectedJob === j.id ? '#0A9396' : 'rgba(255,255,255,0.04)',
              color: selectedJob === j.id ? '#fff' : '#94D2BD',
              border: `1px solid ${selectedJob === j.id ? '#0A9396' : 'rgba(10,147,150,0.2)'}`,
              fontWeight: selectedJob === j.id ? 600 : 400,
            }}>
              {j.title}
            </button>
          ))}
        </div>

        {loading && <p style={{ color: '#64748B' }}>⏳ Loading rankings...</p>}

        {!selectedJob && !loading && (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>👆</div>
            <div style={{ color: '#64748B' }}>Select a job above to view ranked candidates</div>
          </div>
        )}

        {rankings && !loading && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: '#fff' }}>
                {rankings.total} Applicants — Ranked by AI Match Score
              </span>
              <button onClick={() => navigate(`/hr/job/${selectedJob}`)} style={{ fontSize: 12, color: '#0A9396', background: 'none', border: 'none', cursor: 'pointer' }}>
                View Full Analysis →
              </button>
            </div>

            {rankings.rankings.length === 0 ? (
              <p style={{ color: '#64748B', textAlign: 'center', padding: 24 }}>No applicants yet for this job.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(10,147,150,0.15)' }}>
                    {['Rank', 'Candidate', 'Match Score', 'Matched Skills', 'Skill Gaps', 'Status', 'Action'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontSize: 11, color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rankings.rankings.map(c => (
                    <tr key={c.application_id} style={{ borderBottom: '1px solid rgba(10,147,150,0.08)', background: rankBg(c.rank) }}>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 18, color: c.rank <= 3 ? '#E9C46A' : '#64748B' }}>#{c.rank}</span>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>{c.candidate_name}</div>
                        <div style={{ color: '#64748B', fontSize: 11 }}>{c.candidate_email}</div>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, color: scoreColor(c.match_score) }}>{c.match_score}%</div>
                        <div className="score-bar-wrap" style={{ marginTop: 4 }}>
                          <div className="score-bar-fill" style={{ width: `${c.match_score}%`, background: scoreColor(c.match_score) }} />
                        </div>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', maxWidth: 160 }}>
                          {c.matched_skills.slice(0, 4).map(s => <span key={s} className="tag tag-green" style={{ fontSize: 9 }}>{s}</span>)}
                        </div>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        {c.skill_gaps.length === 0
                          ? <span style={{ color: '#22C55E', fontSize: 12 }}>✅ None</span>
                          : <div style={{ display: 'flex', flexWrap: 'wrap', maxWidth: 140 }}>
                              {c.skill_gaps.slice(0, 3).map(s => <span key={s} className="tag tag-red" style={{ fontSize: 9 }}>{s}</span>)}
                            </div>
                        }
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ fontSize: 12, textTransform: 'capitalize', color: c.status === 'shortlisted' ? '#22C55E' : c.status === 'review' ? '#0A9396' : c.status === 'rejected' ? '#EE4B6A' : '#94A3B8' }}>
                          {c.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <select
                          onChange={(e) => updateStatus(c.application_id, e.target.value)}
                          defaultValue={c.status}
                          disabled={updatingId === c.application_id}
                          style={{ background: '#080F18', color: '#94D2BD', border: '1px solid rgba(10,147,150,0.3)', borderRadius: 6, padding: '4px 8px', fontSize: 11, cursor: 'pointer' }}
                        >
                          <option value="pending">Pending</option>
                          <option value="review">Review</option>
                          <option value="shortlisted">Shortlist</option>
                          <option value="rejected">Reject</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  )
}