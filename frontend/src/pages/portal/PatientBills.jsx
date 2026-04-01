import { useEffect, useState } from 'react'
import { api } from '../../api'

export default function PatientBills() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.portal.patient.bills().then(setRows).finally(() => setLoading(false))
  }, [])

  const total = rows.reduce((s, b) => s + Number(b.TotalAmount), 0)
  const unpaid = rows.filter(b => b.PaymentStatus === 'Unpaid').reduce((s, b) => s + Number(b.TotalAmount), 0)

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">My care</div>
          <div className="page-title">Bills</div>
          <div className="page-summary-line">
            {rows.length} bill{rows.length !== 1 ? 's' : ''} · Total ₹{total.toLocaleString()} · Unpaid ₹{unpaid.toLocaleString()}
          </div>
        </div>
      </div>
      <div className="page-body">
        <div className="table-wrap table-scroll">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : rows.length === 0 ? (
            <div className="empty-state"><p>No bills yet</p></div>
          ) : (
            <table>
              <thead>
                <tr><th>Bill</th><th>Date</th><th>Doctor</th><th>Department</th><th>Diagnosis</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {rows.map(b => (
                  <tr key={b.Bill_ID}>
                    <td><span className="mono-accent">#{b.Bill_ID}</span></td>
                    <td><span className="mono">{new Date(b.BillDate).toLocaleDateString('en-IN')}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>Dr. {b.DoctorName}</td>
                    <td>{b.DepartmentName}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{b.Diagnosis || '—'}</td>
                    <td style={{ fontFamily: 'DM Mono', fontWeight: 600 }}>₹{Number(b.TotalAmount).toLocaleString()}</td>
                    <td>
                      <span className={`badge ${b.PaymentStatus === 'Paid' ? 'badge-paid' : 'badge-unpaid'}`}>
                        {b.PaymentStatus}
                      </span>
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
