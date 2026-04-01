import { useEffect, useState } from 'react'
import { api } from '../../api'

export default function PatientRecords() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.portal.patient.records().then(setRows).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">My care</div>
          <div className="page-title">Medical records</div>
        </div>
      </div>
      <div className="page-body">
        <div className="table-wrap table-scroll">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : rows.length === 0 ? (
            <div className="empty-state"><p>No records yet</p></div>
          ) : (
            <table>
              <thead>
                <tr><th>Record</th><th>Date</th><th>Doctor</th><th>Diagnosis</th><th>Treatment</th><th>Prescription</th></tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.Record_ID}>
                    <td><span className="mono-accent">#{r.Record_ID}</span></td>
                    <td><span className="mono">{r.ApptDate?.slice(0, 10)}</span></td>
                    <td>Dr. {r.DoctorName}</td>
                    <td><span className="badge badge-rose">{r.Diagnosis}</span></td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: 160 }}>{r.Treatment || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: 160 }}>{r.Prescription || '—'}</td>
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
