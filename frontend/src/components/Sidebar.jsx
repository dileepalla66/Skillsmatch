import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV = {
  candidate: [
    { icon: '🏠', label: 'Dashboard', path: '/candidate' },
    { icon: '💼', label: 'Job Market', path: '/candidate/jobs' },
    { icon: '✅', label: 'My Applications', path: '/candidate/applied' },
    { icon: '📋', label: 'My Profile', path: '/candidate/profile' },
  ],
  hr: [
    { icon: '🏢', label: 'Dashboard', path: '/hr' },
    { icon: '📝', label: 'Post a Job', path: '/hr/post-job' },
    { icon: '🏆', label: 'Rankings', path: '/hr/candidates' },
  ],
}

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const role = user?.role || 'candidate'
  const items = NAV[role] || []

  return (
    <aside style={{
      width: 220, minWidth: 220, background: '#080F18',
      borderRight: '1px solid rgba(10,147,150,0.12)',
      padding: '20px 0', display: 'flex', flexDirection: 'column',
      minHeight: 'calc(100vh - 58px)'
    }}>
      <div style={{ padding: '0 16px', marginBottom: 8 }}>
        <div style={{ fontSize: 10, color: '#334155', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', padding: '10px 10px 8px' }}>
          {role === 'hr' ? 'HR Panel' : 'Candidate'}
        </div>
        {items.map(item => (
          <div
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px', borderRadius: 8, cursor: 'pointer',
              color: location.pathname === item.path ? '#0A9396' : '#64748B',
              background: location.pathname === item.path ? 'rgba(10,147,150,0.18)' : 'transparent',
              fontWeight: location.pathname === item.path ? 600 : 400,
              fontSize: 13, marginBottom: 1, transition: 'all 0.15s',
            }}
          >
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>

      {/* User info + logout at bottom */}
      <div style={{ marginTop: 'auto', padding: '14px 16px', borderTop: '1px solid rgba(10,147,150,0.12)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'linear-gradient(135deg, #0A9396, #005F73)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 13,
          }}>
            {user?.full_name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <div style={{ fontSize: 13, color: '#fff', fontWeight: 600 }}>{user?.full_name || 'User'}</div>
            <div style={{ fontSize: 11, color: '#64748B', textTransform: 'capitalize' }}>{role}</div>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate('/') }}
          style={{
            width: '100%', padding: '8px', background: 'rgba(238,75,106,0.1)',
            border: '1px solid rgba(238,75,106,0.2)', borderRadius: 8,
            color: '#EE4B6A', fontSize: 12, cursor: 'pointer', fontWeight: 600,
          }}
        >
          Logout
        </button>
      </div>
    </aside>
  )
}