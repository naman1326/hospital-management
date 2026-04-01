import { useState } from 'react'
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'

const ROLES = ['patient', 'doctor', 'management']

export default function Login() {
  const { role } = useParams()
  const { login } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const [username, setUsername] = useState(role === 'management' ? 'system' : '')
  const [password, setPassword] = useState(role === 'management' ? 'system' : '')
  const [busy, setBusy] = useState(false)

  if (!ROLES.includes(role)) {
    return <Navigate to="/" />
  }

  const title =
    role === 'patient' ? 'Patient sign in'
      : role === 'doctor' ? 'Doctor sign in'
      : 'Hospital management'

  const hint =
    role === 'patient'
      ? 'Use your first name and your patient ID as the password.'
      : role === 'doctor'
        ? 'Use your first name and your doctor ID as the password.'
        : 'Username: system · Password: system'

  const userLabel = role === 'management' ? 'Username' : 'First name'
  const passLabel = role === 'management' ? 'Password' : `${role === 'patient' ? 'Patient' : 'Doctor'} ID`

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await login(role, username, password)
      toast('Signed in successfully')
      if (role === 'management') nav('/manage/dashboard', { replace: true })
      else if (role === 'patient') nav('/patient/appointments', { replace: true })
      else nav('/doctor/patients', { replace: true })
    } catch (err) {
      toast(err.message || 'Sign in failed', 'error')
    }
    setBusy(false)
  }

  return (
    <div className="landing">
      <div className="login-panel">
        <Link className="login-back" to="/">← Back</Link>
        <h1 className="login-title">{title}</h1>
        <p className="login-hint">{hint}</p>
        <form className="login-form" onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">{userLabel}</label>
            <input
              className="form-input"
              autoComplete="username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              disabled={busy}
            />
          </div>
          <div className="form-group">
            <label className="form-label">{passLabel}</label>
            <input
              className="form-input"
              type={role === 'management' ? 'password' : 'text'}
              autoComplete={role === 'management' ? 'current-password' : 'off'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={busy}
            />
          </div>
          <button type="submit" className="btn btn-primary login-submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
