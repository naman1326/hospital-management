import { useEffect, useState } from 'react'
import { api } from '../../api'

export default function DoctorPatients() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.portal.doctor.patients().then(setRows).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">Practice</div>
          <div className="page-title">My patients</div>
          <div className="page-summary-line">Patients you have seen or have scheduled visits with</div>
        </div>
      </div>
      <div className="page-body">
        <div className="table-wrap table-scroll">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : rows.length === 0 ? (
            <div className="empty-state"><p>No patients yet — book an appointment to add someone here</p></div>
          ) : (
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>Age</th><th>Gender</th><th>Phone(s)</th></tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.Patient_ID}>
                    <td><span className="mono-accent">#{r.Patient_ID}</span></td>
                    <td><span style={{ fontWeight: 600 }}>{r.FirstName} {r.LastName}</span></td>
                    <td><span className="mono">{r.Age} yrs</span></td>
                    <td>
                      <span className={r.Gender === 'M' ? 'badge badge-cyan' : 'badge badge-violet'}>
                        {r.Gender === 'M' ? 'Male' : 'Female'}
                      </span>
                    </td>
                    <td>
                      <div className="tag-list">
                        {(r.PhoneNumbers || '').split(',').filter(Boolean).map(p => (
                          <span key={p} className="tag">{p}</span>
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
