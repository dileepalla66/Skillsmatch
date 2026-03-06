import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [isRegister, setIsRegister] = useState(false)
  const [role, setRole] = useState('candidate')
  const [form, setForm] = useState({ email: '', password: '', full_name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const submit = async () => {
    setError('')
    setLoading(true)
    try {
      let userRole
      if (isRegister) {
        userRole = await register(form.email, form.password, form.full_name, role)
      } else {
        userRole = await login(form.email, form.password)
      }
      navigate(userRole === 'hr' ? '/hr' : '/candidate')
    } catch (e) {
      setError(e.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0D1B2A, #0A2A35)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(10,147,150,0.2)', borderRadius: 20, padding: 40, width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 22, color: '#fff', marginBottom: 6 }}>
            Skill<span style={{ color: '#0A9396' }}>Match</span> AI
          </div>
          <div style={{ color: '#64748B', fontSize: 13 }}>{isRegister ? 'Create your account' : 'Welcome back'}</div>
        </div>

        {/* Role toggle — only for register */}
        {isRegister && (
          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: 4, gap: 4, marginBottom: 24 }}>
            {['candidate', 'hr'].map(r => (
              <button key={r} onClick={() => setRole(r)} style={{
                flex: 1, padding: 10, borderRadius: 8, border: 'none', cursor: 'pointer',
                background: role === r ? '#0A9396' : 'transparent',
                color: role === r ? '#fff' : '#64748B',
                fontWeight: 600, fontSize: 13, fontFamily: 'DM Sans, sans-serif', textTransform: 'capitalize',
              }}>
                {r === 'hr' ? '🏢 HR / Recruiter' : '👤 Candidate'}
              </button>
            ))}
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          {isRegister && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
              <input className="form-input" name="full_name" placeholder="John Doe" value={form.full_name} onChange={handle} />
            </div>
          )}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email</label>
            <input className="form-input" name="email" type="email" placeholder="you@email.com" value={form.email} onChange={handle} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Password</label>
            <input className="form-input" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handle} onKeyDown={e => e.key === 'Enter' && submit()} />
          </div>
        </div>

        {error && <div style={{ background: 'rgba(238,75,106,0.12)', border: '1px solid rgba(238,75,106,0.3)', borderRadius: 8, padding: '10px 14px', color: '#EE4B6A', fontSize: 13, marginBottom: 16 }}>{error}</div>}

        <button className="btn-primary" style={{ width: '100%', padding: 13, fontSize: 15, marginBottom: 16 }} onClick={submit} disabled={loading}>
          {loading ? '⏳ Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
        </button>

        <div style={{ textAlign: 'center', fontSize: 13, color: '#64748B' }}>
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <span style={{ color: '#0A9396', cursor: 'pointer', fontWeight: 600 }} onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Sign In' : 'Register'}
          </span>
        </div>
      </div>
    </div>
  )
}