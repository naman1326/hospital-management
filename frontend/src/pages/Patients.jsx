import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modal'
import TagInput from '../components/TagInput'
import { useToast } from '../components/Toast'

const EMPTY = { Patient_ID: '', FirstName: '', LastName: '', DOB: '', Gender: 'M', Address: '', PhoneNumbers: [] }

export default function Patients() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null) // null | 'add' | 'edit'
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = () => {
    setLoading(true)
    api.getPatients().then(d => { setRows(d); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSearch = (e) => {
    const q = e.target.value
    setSearch(q)
    if (q.trim() === '') { load(); return }
    api.searchPatients(q).then(setRows)
  }

  const openAdd = () => { setForm(EMPTY); setModal('add') }
  const openEdit = (row) => {
    setEditId(row.Patient_ID)
    setForm({
      Patient_ID: row.Patient_ID,
      FirstName: row.FirstName,
      LastName: row.LastName,
      DOB: row.DOB?.slice(0, 10) || '',
      Gender: row.Gender,
      Address: row.Address || '',
      PhoneNumbers: row.PhoneNumbers ? row.PhoneNumbers.split(',').filter(Boolean) : [],
    })
    setModal('edit')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, PhoneNumbers: form.PhoneNumbers.filter(Boolean) }
      if (modal === 'add') await api.addPatient(payload)
      else await api.updatePatient(editId, payload)
      toast(modal === 'add' ? 'Patient added!' : 'Patient updated!')
      setModal(null); load()
    } catch (e) { toast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this patient?')) return
    try { await api.deletePatient(id); toast('Patient deleted'); load() }
    catch (e) { toast(e.message, 'error') }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">Management</div>
          <div className="page-title">Patients</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openAdd}>
            <PlusIcon /> Add Patient
          </button>
        </div>
      </div>

      <div className="page-body">
        <div className="search-row">
          <div className="search-wrap">
            <SearchIcon />
            <input className="search-input" placeholder="Search by name or ID…" value={search} onChange={handleSearch} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-dim)', fontFamily: 'DM Mono' }}>{rows.length} records</span>
        </div>

        <div className="table-wrap table-scroll">
          {loading ? <div className="loading">Loading patients…</div> : rows.length === 0
            ? <div className="empty-state"><PersonIcon /><p>No patients found</p></div>
            : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Address</th>
                    <th>Phone(s)</th>
                    <th></th>
                  </tr>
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
                      <td style={{ color: 'var(--text-secondary)' }}>{r.Address || '—'}</td>
                      <td>
                        <div className="tag-list">
                          {(r.PhoneNumbers || '').split(',').filter(Boolean).map(p => (
                            <span key={p} className="tag">{p}</span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="btn btn-ghost btn-xs" onClick={() => openEdit(r)}>Edit</button>
                          <button className="btn btn-danger btn-xs" onClick={() => handleDelete(r.Patient_ID)}>Del</button>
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
          title={modal === 'add' ? 'Add Patient' : 'Edit Patient'}
          onClose={() => setModal(null)}
          onSubmit={handleSave}
          loading={saving}
        >
          <div className="form-row">
            {modal === 'add' && (
              <div className="form-group">
                <label className="form-label">Patient ID</label>
                <input className="form-input" type="number" placeholder="e.g. 105" value={form.Patient_ID} onChange={e => setForm(f => ({ ...f, Patient_ID: e.target.value }))} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" placeholder="First name" value={form.FirstName} onChange={e => setForm(f => ({ ...f, FirstName: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" placeholder="Last name" value={form.LastName} onChange={e => setForm(f => ({ ...f, LastName: e.target.value }))} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date of Birth</label>
              <input className="form-input" type="date" value={form.DOB} onChange={e => setForm(f => ({ ...f, DOB: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-select" value={form.Gender} onChange={e => setForm(f => ({ ...f, Gender: e.target.value }))}>
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" placeholder="City / Address" value={form.Address} onChange={e => setForm(f => ({ ...f, Address: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Numbers</label>
            <TagInput
              variant="phone"
              value={form.PhoneNumbers}
              onChange={(PhoneNumbers) => setForm(f => ({ ...f, PhoneNumbers }))}
            />
          </div>
        </Modal>
      )}
    </>
  )
}

function SearchIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> }
function PlusIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> }
function PersonIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> }
