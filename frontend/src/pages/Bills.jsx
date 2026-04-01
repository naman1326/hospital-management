import { useEffect, useState, useCallback } from 'react'
import { api } from '../api'
import Modal from '../components/Modal'

const EMPTY = { Bill_ID: '', Record_ID: '', BillDate: '', TotalAmount: '', PaymentStatus: 'Unpaid' }

export default function Bills() {
  const [bills, setBills]     = useState([])
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery]     = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modal, setModal]     = useState(null)
  const [form, setForm]       = useState(EMPTY)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  const load = useCallback(async (q = '', s = '') => {
    setLoading(true)
    try {
      const [data, r] = await Promise.all([
        (q.trim() || s) ? api.bills.search(q, s) : api.bills.getAll(),
        api.records.getAll(),
      ])
      setBills(data); setRecords(r)
    } catch { setBills([]) }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    const t = setTimeout(() => load(query, statusFilter), 350)
    return () => clearTimeout(t)
  }, [query, statusFilter, load])

  const openAdd  = () => { setForm(EMPTY); setError(''); setModal('add') }
  const openEdit = (b) => {
    setForm({ ...b, BillDate: b.BillDate ? b.BillDate.split('T')[0] : '' })
    setError(''); setModal('edit')
  }
  const closeModal = () => setModal(null)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    setSaving(true); setError('')
    try {
      if (modal === 'add') await api.bills.create(form)
      else await api.bills.update(form.Bill_ID, form)
      closeModal(); load(query, statusFilter)
    } catch (e) { setError(e.message) }
    setSaving(false)
  }

  const toggleStatus = async (b) => {
    const next = b.PaymentStatus === 'Paid' ? 'Unpaid' : 'Paid'
    try { await api.bills.updateStatus(b.Bill_ID, next); load(query, statusFilter) }
    catch (e) { alert(e.message) }
  }

  const del = async (id) => {
    if (!confirm(`Delete Bill #${id}?`)) return
    try { await api.bills.delete(id); load(query, statusFilter) }
    catch (e) { alert(e.message) }
  }

  const total = bills.reduce((s, b) => s + Number(b.TotalAmount), 0)
  const paid  = bills.filter(b => b.PaymentStatus === 'Paid').reduce((s, b) => s + Number(b.TotalAmount), 0)

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">Finance</div>
          <div className="page-title">Billing</div>
          <div className="page-summary-line">
            {bills.length} bill{bills.length !== 1 ? 's' : ''} — Total ₹{total.toLocaleString()} · Paid ₹{paid.toLocaleString()}
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openAdd}>+ Create Bill</button>
        </div>
      </div>

      <div className="page-body">
        <div className="search-row">
          <div className="search-wrap">
            <SearchIcon />
            <input
              className="search-input"
              placeholder="Search by patient name or bill ID…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          <select
            className="form-select bills-filter"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
          </select>
          <span className="search-meta">{bills.length} records</span>
        </div>

        <div className="table-wrap table-scroll">
          {loading ? (
            <div className="loading">Loading bills…</div>
          ) : bills.length === 0 ? (
            <div className="empty-state">
              <BillEmptyIcon />
              <p>No bills found</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr><th>Bill ID</th><th>Patient</th><th>Department</th><th>Diagnosis</th><th>Bill Date</th><th>Amount</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {bills.map(b => (
                  <tr key={b.Bill_ID}>
                    <td><span className="badge badge-cyan">#{b.Bill_ID}</span></td>
                    <td><span style={{ fontWeight: 600 }}>{b.PatientName}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{b.DepartmentName}</td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: 140 }}>{b.Diagnosis || '—'}</td>
                    <td><span className="mono">{new Date(b.BillDate).toLocaleDateString('en-IN')}</span></td>
                    <td style={{ fontFamily: 'DM Mono', fontWeight: 600, color: 'var(--text-primary)' }}>
                      ₹{Number(b.TotalAmount).toLocaleString()}
                    </td>
                    <td>
                      <span
                        className={`badge ${b.PaymentStatus === 'Paid' ? 'badge-paid' : 'badge-unpaid'}`}
                        style={{ cursor: 'pointer', userSelect: 'none' }}
                        title="Click to toggle"
                        onClick={() => toggleStatus(b)}
                      >
                        {b.PaymentStatus}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-ghost btn-xs" onClick={() => openEdit(b)}>Edit</button>
                        <button className="btn btn-danger btn-xs" onClick={() => del(b.Bill_ID)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <Modal
          title={modal === 'add' ? 'Create Bill' : 'Edit Bill'}
          onClose={closeModal}
          onSubmit={save}
          loading={saving}
          submitLabel={modal === 'add' ? 'Create Bill' : 'Save Changes'}
        >
          {modal === 'add' && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Bill ID</label>
                <input className="form-input" type="number" placeholder="e.g. 505" value={form.Bill_ID} onChange={e => set('Bill_ID', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Medical Record</label>
                <select className="form-select" value={form.Record_ID} onChange={e => set('Record_ID', e.target.value)}>
                  <option value="">Select record…</option>
                  {records.map(r => <option key={r.Record_ID} value={r.Record_ID}>#{r.Record_ID} — {r.PatientName} ({r.Diagnosis})</option>)}
                </select>
              </div>
            </div>
          )}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Bill Date</label>
              <input className="form-input" type="date" value={form.BillDate} onChange={e => set('BillDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Total Amount (₹)</label>
              <input className="form-input" type="number" placeholder="e.g. 2500" value={form.TotalAmount} onChange={e => set('TotalAmount', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Payment Status</label>
            <select className="form-select" value={form.PaymentStatus} onChange={e => set('PaymentStatus', e.target.value)}>
              <option value="Unpaid">Unpaid</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
          {error && <p className="form-error">{error}</p>}
        </Modal>
      )}
    </>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  )
}

function BillEmptyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  )
}
