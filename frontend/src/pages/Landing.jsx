import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="landing">
      <div className="landing-inner">
        <header className="landing-header">
          <div className="brand-icon landing-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="landing-kicker">Hospital Management System</div>
          <h1 className="landing-title">MediCore</h1>
          <p className="landing-tagline">Choose a portal to continue.</p>
          <div className="landing-badges" aria-label="Portals">
            <span className="landing-badge">Patient portal</span>
            <span className="landing-badge">Doctor portal</span>
            <span className="landing-badge">Management portal</span>
          </div>
        </header>

        <div className="landing-cards">
          <Link className="landing-card landing-card-patient" to="/login/patient">
            <span className="landing-card-icon"><PatientGlyph /></span>
            <span className="landing-card-label">Patients</span>
            <span className="landing-card-desc">View your appointments, medical records, and bills</span>
            <span className="landing-card-cta">Sign in <Arrow /></span>
          </Link>
          <Link className="landing-card landing-card-doctor" to="/login/doctor">
            <span className="landing-card-icon"><DoctorGlyph /></span>
            <span className="landing-card-label">Doctors</span>
            <span className="landing-card-desc">Manage your patients, visits, and records for your cases</span>
            <span className="landing-card-cta">Sign in <Arrow /></span>
          </Link>
          <Link className="landing-card landing-card-mgmt" to="/login/management">
            <span className="landing-card-icon"><MgmtGlyph /></span>
            <span className="landing-card-label">Hospital management</span>
            <span className="landing-card-desc">Full dashboard: staff, patients, billing, and reports</span>
            <span className="landing-card-cta">Sign in <Arrow /></span>
          </Link>
        </div>
      </div>
    </div>
  )
}

function PatientGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  )
}
function DoctorGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/>
      <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>
    </svg>
  )
}
function MgmtGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
    </svg>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}
