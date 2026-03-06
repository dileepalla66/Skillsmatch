import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Restore session from localStorage
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('role')
    const user_id = localStorage.getItem('user_id')
    const full_name = localStorage.getItem('full_name')
    if (token && role) setUser({ token, role, user_id, full_name })
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { access_token, role, user_id, full_name } = res.data
    localStorage.setItem('token', access_token)
    localStorage.setItem('role', role)
    localStorage.setItem('user_id', user_id)
    localStorage.setItem('full_name', full_name)
    setUser({ token: access_token, role, user_id, full_name })
    return role
  }

  const register = async (email, password, full_name, role) => {
    const res = await api.post('/auth/register', { email, password, full_name, role })
    const data = res.data
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('role', data.role)
    localStorage.setItem('user_id', data.user_id)
    localStorage.setItem('full_name', data.full_name)
    setUser({ token: data.access_token, role: data.role, user_id: data.user_id, full_name: data.full_name })
    return data.role
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)