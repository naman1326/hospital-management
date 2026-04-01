import { useEffect, useState } from 'react'
import { api } from '../../api'

export default function PatientAppointments() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.portal.patient.appointments().then(setRows).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">My care</div>
          <div className="page-title">Appointments</div>
        </div>
      </div>
      <div className="page-body">
        <div className="table-wrap table-scroll">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : rows.length === 0 ? (
            <div className="empty-state"><p>No appointments yet</p></div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Date</th><th>Time</th><th>Doctor</th><th>Department</th><th>Symptoms</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.Appointment_ID}>
                    <td><span className="mono-accent">#{r.Appointment_ID}</span></td>
                    <td>
                      <span className="mono">{r.ApptDate?.slice(0, 10)}</span>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{r.DayOfWeek}</div>
                    </td>
                    <td><span className="mono">{r.ApptTime}</span></td>
                    <td>Dr. {r.DoctorName}</td>
                    <td><span className="badge badge-violet">{r.DepartmentName}</span></td>
                    <td>
                      <div className="tag-list">
                        {(r.Symptoms || '').split(',').filter(Boolean).map(s => (
                          <span key={s} className="tag">{s}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}
