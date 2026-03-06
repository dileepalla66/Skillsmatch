import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/client'

export default function CandidateProfile() {
  const [profile, setProfile] = useState(null)
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null)
  const [error, setError] = useState('')

  const load = () => api.get('/candidates/profile').then(r => setProfile(r.data))

  useEffect(() => { load() }, [])

  const upload = async () => {
    if (!file) return
    setUploading(true)
    setError('')
    setUploadResult(null)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await api.post('/candidates/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setUploadResult(res.data)
      load()
    } catch (e) {
      setError(e.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const resume = profile?.resume

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D1B2A' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>My Profile 📋</h1>
          <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Manage your resume and extracted information</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Upload Section */}
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 15, marginBottom: 16 }}>
                {resume ? '🔄 Update Resume' : '📤 Upload Resume'}
              </div>
              <div style={{
                border: '2px dashed rgba(10,147,150,0.3)', borderRadius: 12, padding: 24,
                textAlign: 'center', cursor: 'pointer', marginBottom: 14,
                background: file ? 'rgba(10,147,150,0.05)' : 'transparent',
              }}
                onClick={() => document.getElementById('resume-file').click()}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
                <div style={{ color: '#94D2BD', fontSize: 14, fontWeight: 600 }}>
                  {file ? file.name : 'Click to select PDF or DOCX'}
                </div>
                <div style={{ color: '#64748B', fontSize: 12, marginTop: 4 }}>Max 10MB</div>
                <input id="resume-file" type="file" accept=".pdf,.docx" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
              </div>

              {error && <div style={{ color: '#EE4B6A', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: 'rgba(238,75,106,0.08)', borderRadius: 8 }}>{error}</div>}

              <button className="btn-primary" style={{ width: '100%' }} onClick={upload} disabled={!file || uploading}>
                {uploading ? '⏳ Parsing & embedding...' : 'Upload & Analyze'}
              </button>
            </div>

            {/* Upload result */}
            {uploadResult && (
              <div className="card" style={{ borderColor: 'rgba(34,197,94,0.3)' }}>
                <div style={{ color: '#22C55E', fontWeight: 700, marginBottom: 12 }}>✅ {uploadResult.message}</div>
                <div style={{ fontSize: 13, color: '#94D2BD', marginBottom: 8 }}>Skills Extracted ({uploadResult.extracted_skills?.length}):</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {uploadResult.extracted_skills?.map(s => <span key={s} className="tag tag-teal">{s}</span>)}
                </div>
              </div>
            )}
          </div>

          {/* Extracted Resume Info */}
          <div>
            {resume ? (
              <>
                <div className="card" style={{ marginBottom: 16 }}>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 15, marginBottom: 14 }}>📎 {resume.filename}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginBottom: 14 }}>Last updated: {new Date(resume.uploaded_at).toLocaleDateString()}</div>

                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Extracted Skills</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                      {resume.extracted_skills?.map(s => <span key={s} className="tag tag-teal">{s}</span>)}
                    </div>
                  </div>
                </div>

                {resume.experience_text && (
                  <div className="card" style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>Experience</div>
                    <p style={{ color: '#94A3B8', fontSize: 13, lineHeight: 1.6 }}>{resume.experience_text.slice(0, 300)}...</p>
                  </div>
                )}

                {resume.education_text && (
                  <div className="card">
                    <div style={{ fontSize: 12, color: '#94D2BD', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>Education</div>
                    <p style={{ color: '#94A3B8', fontSize: 13, lineHeight: 1.6 }}>{resume.education_text.slice(0, 200)}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                <div style={{ color: '#64748B', fontSize: 14 }}>No resume uploaded yet.<br />Upload one to start applying!</div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}