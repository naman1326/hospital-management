import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'

const EMPTY = { Doctor_ID: '', FirstName: '', LastName: '', Specialization: '', Phone: '', Department_ID: '' }

export default function Doctors() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [depts, setDepts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.getDoctors(), api.getDepartments()]).then(([d, dp]) => {
      setRows(d); setDepts(dp); setLoading(false)
    }).catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSearch = (e) => {
    const q = e.target.value; setSearch(q)
    if (!q.trim()) { load(); return }
    api.searchDoctors(q).then(setRows)
  }

  const openAdd = () => { setForm({ ...EMPTY, Department_ID: depts[0]?.DepartmentID || '' }); setModal('add') }
  const openEdit = (r) => {
    setEditId(r.Doctor_ID)
    setForm({ Doctor_ID: r.Doctor_ID, FirstName: r.FirstName, LastName: r.LastName, Specialization: r.Specialization, Phone: r.Phone, Department_ID: r.DepartmentID })
    setModal('edit')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (modal === 'add') await api.addDoctor(form)
      else await api.updateDoctor(editId, form)
      toast(modal === 'add' ? 'Doctor added!' : 'Doctor updated!')
      setModal(null); load()
    } catch (e) { toast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this doctor?')) return
    try { await api.deleteDoctor(id); toast('Doctor deleted'); load() }
    catch (e) { toast(e.message, 'error') }
  }

  const f = (k) => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const DEPT_COLORS = { 1: 'cyan', 2: 'violet', 3: 'amber', 4: 'emerald' }

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-eyebrow">Management</div>
          <div className="page-title">Doctors</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openAdd}><PlusIcon /> Add Doctor</button>
        </div>
      </div>

      <div className="page-body">
        <div className="search-row">
          <div className="search-wrap">
            <SearchIcon />
            <input className="search-input" placeholder="Search by name, specialization or ID…" value={search} onChange={handleSearch} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-dim)', fontFamily: 'DM Mono' }}>{rows.length} records</span>
        </div>

        <div className="table-wrap table-scroll">
          {loading ? <div className="loading">Loading doctors…</div> : rows.length === 0
            ? <div className="empty-state"><DocIcon /><p>No doctors found</p></div>
            : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Name</th><th>Specialization</th><th>Department</th><th>Location</th><th>Phone</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.Doctor_ID}>
                      <td><span className="mono-accent">#{r.Doctor_ID}</span></td>
                      <td><span style={{ fontWeight: 600 }}>Dr. {r.FirstName} {r.LastName}</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{r.Specialization}</td>
                      <td><span className={`badge badge-${DEPT_COLORS[r.DepartmentID] || 'cyan'}`}>{r.DepartmentName}</span></td>
                      <td><span className="mono">{r.Location}</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{r.Phone}</td>
                      <td>
                        <div className="row-actions">
                          <button className="btn btn-ghost btn-xs" onClick={() => openEdit(r)}>Edit</button>
                          <button className="btn btn-danger btn-xs" onClick={() => handleDelete(r.Doctor_ID)}>Del</button>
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
        <Modal title={modal === 'add' ? 'Add Doctor' : 'Edit Doctor'} onClose={() => setModal(null)} onSubmit={handleSave} loading={saving}>
          <div className="form-row">
            {modal === 'add' && (
              <div className="form-group">
                <label className="form-label">Doctor ID</label>
                <input className="form-input" type="number" placeholder="e.g. 205" value={form.Doctor_ID} onChange={f('Doctor_ID')} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" placeholder="First name" value={form.FirstName} onChange={f('FirstName')} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" placeholder="Last name" value={form.LastName} onChange={f('LastName')} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Specialization</label>
            <input className="form-input" placeholder="e.g. Cardiologist" value={form.Specialization} onChange={f('Specialization')} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" placeholder="10-digit number" value={form.Phone} onChange={f('Phone')} />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-select" value={form.Department_ID} onChange={f('Department_ID')}>
                <option value="">Select…</option>
                {depts.map(d => <option key={d.DepartmentID} value={d.DepartmentID}>{d.DepartmentName}</option>)}
              </select>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}

function SearchIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> }
function PlusIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> }
function DocIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg> }
