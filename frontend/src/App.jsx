import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import CandidateDashboard from './pages/candidate/Dashboard'
import CandidateJobs from './pages/candidate/Jobs'
import CandidateProfile from './pages/candidate/Profile'
import CandidateApplied from './pages/candidate/Applied'
import HRDashboard from './pages/hr/Dashboard'
import HRPostJob from './pages/hr/PostJob'
import HRCandidates from './pages/hr/Candidates'
import HRJobDetail from './pages/hr/JobDetail'

function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-mint">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (requiredRole && user.role !== requiredRole) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* Candidate routes */}
          <Route path="/candidate" element={<ProtectedRoute requiredRole="candidate"><CandidateDashboard /></ProtectedRoute>} />
          <Route path="/candidate/jobs" element={<ProtectedRoute requiredRole="candidate"><CandidateJobs /></ProtectedRoute>} />
          <Route path="/candidate/profile" element={<ProtectedRoute requiredRole="candidate"><CandidateProfile /></ProtectedRoute>} />
          <Route path="/candidate/applied" element={<ProtectedRoute requiredRole="candidate"><CandidateApplied /></ProtectedRoute>} />

          {/* HR routes */}
          <Route path="/hr" element={<ProtectedRoute requiredRole="hr"><HRDashboard /></ProtectedRoute>} />
          <Route path="/hr/post-job" element={<ProtectedRoute requiredRole="hr"><HRPostJob /></ProtectedRoute>} />
          <Route path="/hr/candidates" element={<ProtectedRoute requiredRole="hr"><HRCandidates /></ProtectedRoute>} />
          <Route path="/hr/job/:jobId" element={<ProtectedRoute requiredRole="hr"><HRJobDetail /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}