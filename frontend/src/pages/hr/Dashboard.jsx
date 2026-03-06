import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'

export default function HRDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])

  useEffect(() => {
    api.get('/jobs/my').then(r => setJobs(r.data))
  }, [])

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>HR Dashboard 🏢</h1>
          <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Welcome back, {user?.full_name}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { icon: '📋', num: jobs.length, label: 'Total Jobs Posted' },
            { icon: '✅', num: jobs.filter(j => j.status === 'active').length, label: 'Active Jobs' },
            { icon: '📭', num: jobs.filter(j => j.status === 'closed').length, label: 'Closed Jobs' },
            { icon: '🚀', num: '', label: 'Post New Job' },
          ].map((s, i) => (
            <div key={s.label} className="card" style={{ cursor: i === 3 ? 'pointer' : 'default' }}
              onClick={i === 3 ? () => navigate('/hr/post-job') : undefined}
            >
              <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
              {s.num !== '' && <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#0A9396' }}>{s.num}</div>}
              <div style={{ fontSize: 12, color: i === 3 ? '#0A9396' : '#64748B', marginTop: 4, fontWeight: i === 3 ? 600 : 400 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Job listings */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: '#fff' }}>Your Job Postings</span>
            <button className="btn-primary" style={{ padding: '8px 18px', fontSize: 13 }} onClick={() => navigate('/hr/post-job')}>+ Post Job</button>
          </div>

          {jobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 32 }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>📭</div>
              <div style={{ color: '#64748B' }}>No jobs posted yet</div>
              <button className="btn-primary" style={{ marginTop: 14 }} onClick={() => navigate('/hr/post-job')}>Post Your First Job</button>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(10,147,150,0.15)' }}>
                  {['Job Title', 'Company', 'Location', 'Status', 'Posted', 'Actions'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11, color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {jobs.map(job => (
                  <tr key={job.id} style={{ borderBottom: '1px solid rgba(10,147,150,0.08)' }}>
                    <td style={{ padding: '12px', color: '#fff', fontWeight: 600, fontSize: 14 }}>{job.title}</td>
                    <td style={{ padding: '12px', color: '#94A3B8', fontSize: 13 }}>{job.company}</td>
                    <td style={{ padding: '12px', color: '#94A3B8', fontSize: 13 }}>{job.location || '—'}</td>
                    <td style={{ padding: '12px' }}>
                      <span className={`tag ${job.status === 'active' ? 'tag-green' : 'tag-amber'}`}>{job.status}</span>
                    </td>
                    <td style={{ padding: '12px', color: '#64748B', fontSize: 12 }}>{new Date(job.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => navigate(`/hr/job/${job.id}`)}
                        style={{ fontSize: 12, color: '#0A9396', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                      >
                        View Rankings →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  )
}