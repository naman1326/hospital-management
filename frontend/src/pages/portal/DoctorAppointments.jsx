import { useEffect, useState, useCallback } from 'react'
import { api } from '../../api'
import Modal from '../../components/Modal'
import TagInput from '../../components/TagInput'
import { useToast } from '../../components/Toast'

const EMPTY = { Appointment_ID: '', Patient_ID: '', ApptDate: '', ApptTime: '', Symptoms: [] }

export default function DoctorAppointments() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([api.portal.doctor.appointments(), api.portal.doctor.patients()])
      .then(([a, p]) => { setRows(a); setPatients(p) })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const openAdd = () => { setForm(EMPTY); setModal('add') }
  const openEdit = (r) => {
    setEditId(r.Appointment_ID)
    setForm({
      Appointment_ID: r.Appointment_ID,
      Patient_ID: r.Patient_ID,
      ApptDate: r.ApptDate?.slice(0, 10) || '',
      ApptTime: r.ApptTime || '',
      Symptoms: r.Symptoms ? r.Symptoms.split(',').filter(Boolean) : [],
    })
    setModal('edit')
  }

  const save = async () => {
    setSaving(true)
    try {
      const payload = { ...form, Symptoms: form.Symptoms.filter(Boolean) }
      if (modal === 'add') await api.portal.doctor.createAppointment(payload)
      else await api.portal.doctor.updateAppointment(editId, payload)
      toast(modal === 'add' ? 'Appointment created' : 'Appointment updated')
      setModal(null)
      load()
    } catch (e) {
      toast(e.message, 'error')
    }
    setSaving(false)
  }

  const f = (k) => e => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">Practice</div>
          <div className="page-title">Appointments</div>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openAdd}>+ New appointment</button>
        </div>
      </div>
      <div className="page-body">
        <div className="table-wrap table-scroll">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : rows.length === 0 ? (
            <div className="empty-state"><p>No appointments</p></div>
          ) : (
            <table>
              <thead>
                <tr><th>ID</th><th>Patient</th><th>Date</th><th>Time</th><th>Department</th><th>Symptoms</th><th></th></tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.Appointment_ID}>
                    <td><span className="mono-accent">#{r.Appointment_ID}</span></td>
                    <td><span style={{ fontWeight: 600 }}>{r.PatientName}</span></td>
                    <td><span className="mono">{r.ApptDate?.slice(0, 10)}</span></td>
                    <td><span className="mono">{r.ApptTime}</span></td>
                    <td><span className="badge badge-violet">{r.DepartmentName}</span></td>
                    <td>
                      <div className="tag-list">
                        {(r.Symptoms || '').split(',').filter(Boolean).map(s => (
                          <span key={s} className="tag">{s}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <button type="button" className="btn btn-ghost btn-xs" onClick={() => openEdit(r)}>Edit</button>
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
          title={modal === 'add' ? 'New appointment' : 'Edit appointment'}
          onClose={() => setModal(null)}
          onSubmit={save}
          loading={saving}
          submitLabel={modal === 'add' ? 'Create' : 'Save'}
        >
          {modal === 'add' && (
            <div className="form-group">
              <label className="form-label">Appointment ID</label>
              <input className="form-input" type="number" value={form.Appointment_ID} onChange={f('Appointment_ID')} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Patient</label>
            <select className="form-select" value={form.Patient_ID} onChange={f('Patient_ID')}>
              <option value="">Select…</option>
              {patients.map(p => (
                <option key={p.Patient_ID} value={p.Patient_ID}>{p.FirstName} {p.LastName}</option>
              ))}
            </select>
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
            <TagInput value={form.Symptoms} onChange={Symptoms => setForm(x => ({ ...x, Symptoms }))} />
          </div>
        </Modal>
      )}
    </>
  )
}
