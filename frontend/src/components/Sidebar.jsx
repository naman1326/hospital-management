import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const MGMT_NAV = [
  {
    label: 'Overview',
    items: [
      { to: '/manage/dashboard', label: 'Dashboard', icon: <GridIcon />, end: true },
    ],
  },
  {
    label: 'Management',
    items: [
      { to: '/manage/patients', label: 'Patients', icon: <PersonIcon /> },
      { to: '/manage/doctors', label: 'Doctors', icon: <StethIcon /> },
      { to: '/manage/appointments', label: 'Appointments', icon: <CalIcon /> },
    ],
  },
  {
    label: 'Clinical',
    items: [{ to: '/manage/records', label: 'Medical Records', icon: <RecordIcon /> }],
  },
  {
    label: 'Finance',
    items: [{ to: '/manage/bills', label: 'Billing', icon: <BillIcon /> }],
  },
]

const PATIENT_NAV = [
  {
    label: 'My care',
    items: [
      { to: '/patient/appointments', label: 'Appointments', icon: <CalIcon />, end: true },
      { to: '/patient/records', label: 'Medical records', icon: <RecordIcon /> },
      { to: '/patient/bills', label: 'Bills', icon: <BillIcon /> },
    ],
  },
]

const DOCTOR_NAV = [
  {
    label: 'Practice',
    items: [
      { to: '/doctor/patients', label: 'My patients', icon: <PersonIcon />, end: true },
      { to: '/doctor/appointments', label: 'Appointments', icon: <CalIcon /> },
      { to: '/doctor/records', label: 'Medical records', icon: <RecordIcon /> },
    ],
  },
]

export default function Sidebar({ variant = 'management' }) {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const navConfig =
    variant === 'patient' ? PATIENT_NAV : variant === 'doctor' ? DOCTOR_NAV : MGMT_NAV

  const subtitle =
    variant === 'management' ? 'HMS v1.0'
      : variant === 'patient' ? 'Patient portal'
      : 'Doctor portal'

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <div className="brand-name">MediCore</div>
        <div className="brand-sub">{subtitle}</div>
        {user?.name && (
          <div className="sidebar-user-name">{user.name}</div>
        )}
      </div>

      <nav className="sidebar-nav">
        {navConfig.map(section => (
          <div key={section.label}>
            <div className="nav-section-label">{section.label}</div>
            {section.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end === true}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer sidebar-footer-stack">
        <button
          type="button"
          className="btn btn-outline btn-sm sidebar-logout"
          onClick={() => { logout(); navigate('/') }}
        >
          Sign out
        </button>
        <div className="db-status">
          <div className="db-dot" />
          <span className="db-label">MySQL · localhost:3306</span>
        </div>
      </div>
    </aside>
  )
}

function GridIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
}
function PersonIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}
function StethIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>
}
function CalIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
}
function RecordIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
}
function BillIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
}
