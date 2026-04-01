import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'

const EMPTY = { Record_ID: '', Appointment_ID: '', Diagnosis: '', Treatment: '', Prescription: '' }

export default function Records() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.getRecords(), api.getAppointments()])
      .then(([r, a]) => { setRows(r); setAppointments(a); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSearch = (e) => {
    const q = e.target.value; setSearch(q)
    if (!q.trim()) { load(); return }
    api.searchRecords(q).then(setRows)
  }

  const openAdd = () => { setForm(EMPTY); setModal('add') }
  const openEdit = (r) => {
    setEditId(r.Record_ID)
    setForm({ Record_ID: r.Record_ID, Appointment_ID: r.Appointment_ID, Diagnosis: r.Diagnosis, Treatment: r.Treatment || '', Prescription: r.Prescription || '' })
    setModal('edit')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (modal === 'add') await api.addRecord(form)
      else await api.updateRecord(editId, form)
      toast(modal === 'add' ? 'Record created!' : 'Record updated!')
      setModal(null); load()
    } catch (e) { toast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return
    try { await api.deleteRecord(id); toast('Record deleted'); load() }
    catch (e) { toast(e.message, 'error') }
  }

  const f = (k) => e => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">Clinical</div>
          <div className="page-title">Medical Records</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openAdd}><PlusIcon /> New Record</button>
        </div>
      </div>

      <div className="page-body">
        <div className="search-row">
          <div className="search-wrap">
            <SearchIcon />
            <input className="search-input" placeholder="Search by patient, diagnosis or ID…" value={search} onChange={handleSearch} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-dim)', fontFamily: 'DM Mono' }}>{rows.length} records</span>
        </div>

        <div className="table-wrap table-scroll">
          {loading ? <div className="loading">Loading records…</div> : rows.length === 0
            ? <div className="empty-state"><RecordIcon /><p>No records found</p></div>
            : (
              <table>
                <thead>
                  <tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Date</th><th>Diagnosis</th><th>Treatment</th><th>Prescription</th><th></th></tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.Record_ID}>
                      <td><span className="mono-accent">#{r.Record_ID}</span></td>
                      <td><span style={{ fontWeight: 600 }}>{r.PatientName}</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>Dr. {r.DoctorName}</td>
                      <td><span className="mono">{r.ApptDate?.slice(0, 10)}</span></td>
                      <td><span className="badge badge-rose">{r.Diagnosis}</span></td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: 160 }}>{r.Treatment || '—'}</td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: 160 }}>{r.Prescription || '—'}</td>
                      <td>
                        <div className="row-actions">
                          <button className="btn btn-ghost btn-xs" onClick={() => openEdit(r)}>Edit</button>
                          <button className="btn btn-danger btn-xs" onClick={() => handleDelete(r.Record_ID)}>Del</button>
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
        <Modal title={modal === 'add' ? 'New Medical Record' : 'Edit Medical Record'} onClose={() => setModal(null)} onSubmit={handleSave} loading={saving}>
          {modal === 'add' && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Record ID</label>
                <input className="form-input" type="number" placeholder="e.g. 405" value={form.Record_ID} onChange={f('Record_ID')} />
              </div>
              <div className="form-group">
                <label className="form-label">Appointment</label>
                <select className="form-select" value={form.Appointment_ID} onChange={f('Appointment_ID')}>
                  <option value="">Select appointment…</option>
                  {appointments.map(a => (
                    <option key={a.Appointment_ID} value={a.Appointment_ID}>
                      #{a.Appointment_ID} · {a.PatientName} ({a.ApptDate?.slice(0, 10)})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Diagnosis</label>
            <input className="form-input" placeholder="e.g. Viral Fever" value={form.Diagnosis} onChange={f('Diagnosis')} />
          </div>
          <div className="form-group">
            <label className="form-label">Treatment</label>
            <input className="form-input" placeholder="e.g. Rest and fluids" value={form.Treatment} onChange={f('Treatment')} />
          </div>
          <div className="form-group">
            <label className="form-label">Prescription</label>
            <input className="form-input" placeholder="e.g. Paracetamol 500mg" value={form.Prescription} onChange={f('Prescription')} />
          </div>
        </Modal>
      )}
    </>
  )
}

function SearchIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> }
function PlusIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> }
function RecordIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg> }
