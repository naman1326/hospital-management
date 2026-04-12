import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Dashboard() {
  const nav = useNavigate()
  const [stats, setStats] = useState(null)
  const [recentAppts, setRecentAppts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.getBillStats(),
      api.getPatients(),
      api.getDoctors(),
      api.getAppointments(),
    ]).then(([billStats, patients, doctors, appts]) => {
      setStats({ billStats, patients: patients.length, doctors: doctors.length, appointments: appts.length })
      setRecentAppts(appts.slice(0, 6))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="page-body">
      <div className="stats-grid">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="stat-card skeleton-card">
            <div className="skeleton skeleton-title" style={{ height: '44px', marginBottom: '16px' }} />
            <div className="skeleton skeleton-text" />
            <div className="skeleton skeleton-text" style={{ width: '60%' }} />
          </div>
        ))}
      </div>
      <div className="dash-grid">
        <div className="card skeleton-card">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-text" />
          <div className="skeleton skeleton-text" />
          <div className="skeleton skeleton-text" />
        </div>
        <div className="card skeleton-card">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-text" />
          <div className="skeleton skeleton-text" />
        </div>
      </div>
    </div>
  )

  const { billStats, patients, doctors, appointments } = stats || {}

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">Overview</div>
          <div className="page-title">Dashboard</div>
        </div>
      </div>

      <div className="page-body">
        <div className="stats-grid">
          <StatCard color="cyan"    value={patients}     label="Total Patients"     icon={<PersonIcon />}  onClick={() => nav('/manage/patients')} />
          <StatCard color="violet"  value={doctors}      label="Doctors"            icon={<DocIcon />}     onClick={() => nav('/manage/doctors')} />
          <StatCard color="amber"   value={appointments} label="Appointments"       icon={<CalIcon />}     onClick={() => nav('/manage/appointments')} />
          <StatCard color="emerald" value={`₹${(billStats?.totals?.PaidAmount || 0).toLocaleString()}`} label="Revenue Collected" icon={<MoneyIcon />} onClick={() => nav('/manage/bills')} />
          <StatCard color="rose"    value={`₹${(billStats?.totals?.UnpaidAmount || 0).toLocaleString()}`} label="Pending Amount" icon={<WarnIcon />} onClick={() => nav('/manage/bills')} />
        </div>

        <div className="dash-grid">
          {/* Recent Appointments */}
          <div className="card">
            <div className="section-title">Recent Appointments</div>
            {recentAppts.length === 0
              ? <div className="empty-state"><p>No appointments yet</p></div>
              : recentAppts.map(a => (
                <div key={a.Appointment_ID} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{a.PatientName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>with {a.DoctorName} · {a.DepartmentName}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="mono-accent">{a.ApptDate?.slice(0, 10)}</div>
                    <div className="mono" style={{ fontSize: 11 }}>{a.DayOfWeek}</div>
                  </div>
                </div>
              ))
            }
          </div>

          {/* Revenue by Dept */}
          <div className="card">
            <div className="section-title">Revenue by Department</div>
            {(billStats?.byDept || []).map(d => {
              const pct = billStats?.totals?.TotalRevenue
                ? Math.round((d.Revenue / billStats.totals.TotalRevenue) * 100)
                : 0
              return (
                <div key={d.DepartmentName} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{d.DepartmentName}</span>
                    <span className="mono-accent">₹{Number(d.Revenue).toLocaleString()}</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--border)', borderRadius: 99 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: 'var(--cyan)', borderRadius: 99, boxShadow: '0 0 6px var(--cyan-glow)' }} />
                  </div>
                </div>
              )
            })}

            <div style={{ marginTop: 20, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 2 }}>Total Billed</div>
                <div style={{ fontFamily: 'DM Mono', fontSize: 18, fontWeight: 500 }}>
                  ₹{Number(billStats?.totals?.TotalRevenue || 0).toLocaleString()}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 2 }}>Bills</div>
                <div style={{ fontFamily: 'DM Mono', fontSize: 18, fontWeight: 500 }}>
                  {billStats?.totals?.PaidCount || 0} paid · {billStats?.totals?.UnpaidCount || 0} pending
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function StatCard({ color, value, label, icon, onClick }) {
  return (
    <div className={`stat-card ${color}`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

function PersonIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> }
function DocIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg> }
function CalIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> }
function MoneyIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> }
function WarnIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> }
