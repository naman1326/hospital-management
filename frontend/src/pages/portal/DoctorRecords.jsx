import { useEffect, useState, useCallback } from 'react'
import { api } from '../../api'
import Modal from '../../components/Modal'
import { useToast } from '../../components/Toast'

const EMPTY = { Record_ID: '', Appointment_ID: '', Diagnosis: '', Treatment: '', Prescription: '' }

export default function DoctorRecords() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [appts, setAppts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([api.portal.doctor.records(), api.portal.doctor.appointments()])
      .then(([r, a]) => { setRows(r); setAppts(a) })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const openAdd = () => { setForm(EMPTY); setModal('add') }
  const openEdit = (r) => {
    setEditId(r.Record_ID)
    setForm({
      Record_ID: r.Record_ID,
      Appointment_ID: r.Appointment_ID,
      Diagnosis: r.Diagnosis,
      Treatment: r.Treatment || '',
      Prescription: r.Prescription || '',
    })
    setModal('edit')
  }

  const save = async () => {
    setSaving(true)
    try {
      if (modal === 'add') await api.portal.doctor.createRecord(form)
      else await api.portal.doctor.updateRecord(editId, { Diagnosis: form.Diagnosis, Treatment: form.Treatment, Prescription: form.Prescription })
      toast(modal === 'add' ? 'Record created' : 'Record updated')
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
          <div className="page-title">Medical records</div>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openAdd}>+ New record</button>
        </div>
      </div>
      <div className="page-body">
        <div className="table-wrap table-scroll">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : rows.length === 0 ? (
            <div className="empty-state"><p>No records for your patients yet</p></div>
          ) : (
            <table>
              <thead>
                <tr><th>Record</th><th>Patient</th><th>Visit date</th><th>Diagnosis</th><th>Treatment</th><th>Prescription</th><th></th></tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.Record_ID}>
                    <td><span className="mono-accent">#{r.Record_ID}</span></td>
                    <td><span style={{ fontWeight: 600 }}>{r.PatientName}</span></td>
                    <td><span className="mono">{r.ApptDate?.slice(0, 10)}</span></td>
                    <td><span className="badge badge-rose">{r.Diagnosis}</span></td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: 140 }}>{r.Treatment || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: 140 }}>{r.Prescription || '—'}</td>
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
          title={modal === 'add' ? 'New medical record' : 'Edit medical record'}
          onClose={() => setModal(null)}
          onSubmit={save}
          loading={saving}
          submitLabel={modal === 'add' ? 'Create' : 'Save'}
        >
          {modal === 'add' && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Record ID</label>
                <input className="form-input" type="number" value={form.Record_ID} onChange={f('Record_ID')} />
              </div>
              <div className="form-group">
                <label className="form-label">Appointment</label>
                <select className="form-select" value={form.Appointment_ID} onChange={f('Appointment_ID')}>
                  <option value="">Select…</option>
                  {appts.map(a => (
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
            <input className="form-input" value={form.Diagnosis} onChange={f('Diagnosis')} />
          </div>
          <div className="form-group">
            <label className="form-label">Treatment</label>
            <input className="form-input" value={form.Treatment} onChange={f('Treatment')} />
          </div>
          <div className="form-group">
            <label className="form-label">Prescription</label>
            <input className="form-input" value={form.Prescription} onChange={f('Prescription')} />
          </div>
        </Modal>
      )}
    </>
  )
}
