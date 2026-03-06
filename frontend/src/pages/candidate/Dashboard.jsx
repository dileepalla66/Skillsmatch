import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'

export default function CandidateDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])

  useEffect(() => {
    api.get('/jobs').then(r => setJobs(r.data.slice(0, 4)))
    api.get('/applications/mine').then(r => setApplications(r.data))
  }, [])

  const avgScore = applications.length
    ? Math.round(applications.reduce((s, a) => s + a.match_score, 0) / applications.length)
    : 0

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>
            Welcome back, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Here's your job search overview</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { icon: '💼', num: jobs.length, label: 'Open Jobs' },
            { icon: '✅', num: applications.length, label: 'Applied' },
            { icon: '⭐', num: `${avgScore}%`, label: 'Avg Match Score' },
            { icon: '🏆', num: applications.filter(a => a.status === 'shortlisted').length, label: 'Shortlisted' },
          ].map(s => (
            <div key={s.label} className="card">
              <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#0A9396' }}>{s.num}</div>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Jobs */}
        <div className="card" style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: '#fff' }}>Recent Openings</span>
            <button onClick={() => navigate('/candidate/jobs')} style={{ fontSize: 12, color: '#0A9396', background: 'none', border: 'none', cursor: 'pointer' }}>View All →</button>
          </div>
          {jobs.length === 0 ? (
            <p style={{ color: '#64748B', fontSize: 13 }}>No jobs available yet.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              {jobs.map(job => (
                <div key={job.id} className="card" style={{ padding: 16, cursor: 'pointer' }} onClick={() => navigate('/candidate/jobs')}>
                  <div style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>{job.company}</div>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 15, marginBottom: 8 }}>{job.title}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {job.required_skills.slice(0, 3).map(s => <span key={s} className="tag tag-teal">{s}</span>)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="card">
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 16 }}>Recent Applications</div>
          {applications.length === 0 ? (
            <p style={{ color: '#64748B', fontSize: 13 }}>No applications yet. <span style={{ color: '#0A9396', cursor: 'pointer' }} onClick={() => navigate('/candidate/jobs')}>Browse jobs →</span></p>
          ) : (
            applications.slice(0, 3).map(app => (
              <div key={app.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(10,147,150,0.08)' }}>
                <div>
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{app.jobs?.title || 'Job'}</div>
                  <div style={{ color: '#64748B', fontSize: 12 }}>{app.jobs?.company}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800, color: '#0A9396' }}>{app.match_score}%</div>
                  <div style={{ fontSize: 11, color: '#64748B', textTransform: 'capitalize' }}>{app.status}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}