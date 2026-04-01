import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modal'
import TagInput from '../components/TagInput'
import { useToast } from '../components/Toast'

const EMPTY = { Appointment_ID: '', Patient_ID: '', Doctor_ID: '', ApptDate: '', ApptTime: '', Symptoms: [] }

export default function Appointments() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.getAppointments(), api.getPatients(), api.getDoctors()])
      .then(([a, p, d]) => { setRows(a); setPatients(p); setDoctors(d); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSearch = (e) => {
    const q = e.target.value; setSearch(q)
    if (!q.trim()) { load(); return }
    api.searchAppointments(q).then(setRows)
  }

  const openAdd = () => { setForm(EMPTY); setModal('add') }
  const openEdit = (r) => {
    setEditId(r.Appointment_ID)
    setForm({
      Appointment_ID: r.Appointment_ID,
      Patient_ID: r.Patient_ID,
      Doctor_ID: r.Doctor_ID,
      ApptDate: r.ApptDate?.slice(0, 10) || '',
      ApptTime: r.ApptTime || '',
      Symptoms: r.Symptoms ? r.Symptoms.split(',').filter(Boolean) : [],
    })
    setModal('edit')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, Symptoms: form.Symptoms.filter(Boolean) }
      if (modal === 'add') await api.addAppointment(payload)
      else await api.updateAppointment(editId, payload)
      toast(modal === 'add' ? 'Appointment booked!' : 'Appointment updated!')
      setModal(null); load()
    } catch (e) { toast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this appointment?')) return
    try { await api.deleteAppointment(id); toast('Appointment deleted'); load() }
    catch (e) { toast(e.message, 'error') }
  }

  const f = (k) => e => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">Management</div>
          <div className="page-title">Appointments</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openAdd}><PlusIcon /> Book Appointment</button>
        </div>
      </div>

      <div className="page-body">
        <div className="search-row">
          <div className="search-wrap">
            <SearchIcon />
            <input className="search-input" placeholder="Search by patient, doctor or ID…" value={search} onChange={handleSearch} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-dim)', fontFamily: 'DM Mono' }}>{rows.length} records</span>
        </div>

        <div className="table-wrap table-scroll">
          {loading ? <div className="loading">Loading appointments…</div> : rows.length === 0
            ? <div className="empty-state"><CalIcon /><p>No appointments found</p></div>
            : (
              <table>
                <thead>
                  <tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Department</th><th>Date</th><th>Time</th><th>Symptoms</th><th></th></tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.Appointment_ID}>
                      <td><span className="mono-accent">#{r.Appointment_ID}</span></td>
                      <td><span style={{ fontWeight: 600 }}>{r.PatientName}</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>Dr. {r.DoctorName}</td>
                      <td><span className="badge badge-violet">{r.DepartmentName}</span></td>
                      <td>
                        <div><span className="mono">{r.ApptDate?.slice(0, 10)}</span></div>
                        <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{r.DayOfWeek}</div>
                      </td>
                      <td><span className="mono">{r.ApptTime}</span></td>
                      <td>
                        <div className="tag-list">
                          {(r.Symptoms || '').split(',').filter(Boolean).map(s => (
                            <span key={s} className="tag">{s}</span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="btn btn-ghost btn-xs" onClick={() => openEdit(r)}>Edit</button>
                          <button className="btn btn-danger btn-xs" onClick={() => handleDelete(r.Appointment_ID)}>Del</button>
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
        <Modal title={modal === 'add' ? 'Book Appointment' : 'Edit Appointment'} onClose={() => setModal(null)} onSubmit={handleSave} loading={saving}>
          {modal === 'add' && (
            <div className="form-group">
              <label className="form-label">Appointment ID</label>
              <input className="form-input" type="number" placeholder="e.g. 305" value={form.Appointment_ID} onChange={f('Appointment_ID')} />
            </div>
          )}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Patient</label>
              <select className="form-select" value={form.Patient_ID} onChange={f('Patient_ID')}>
                <option value="">Select patient…</option>
                {patients.map(p => <option key={p.Patient_ID} value={p.Patient_ID}>{p.FirstName} {p.LastName}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Doctor</label>
              <select className="form-select" value={form.Doctor_ID} onChange={f('Doctor_ID')}>
                <option value="">Select doctor…</option>
                {doctors.map(d => <option key={d.Doctor_ID} value={d.Doctor_ID}>Dr. {d.FirstName} {d.LastName}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" value={form.ApptDate} onChange={f('ApptDate')} />
            </div>
            <div className="form-group">
              <label className="form-label">Time</label>
              <input className="form-input" type="time" value={form.ApptTime} onChange={f('ApptTime')} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Symptoms</label>
            <TagInput
              value={form.Symptoms}
              onChange={(Symptoms) => setForm(f => ({ ...f, Symptoms }))}
            />
          </div>
        </Modal>
      )}
    </>
  )
}

function SearchIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> }
function PlusIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> }
function CalIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> }
