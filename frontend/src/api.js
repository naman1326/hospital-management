const BASE = '/api'
const TOKEN_KEY = 'hms_token'

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

function apiUrl(path) {
  if (path == null || String(path).trim() === '') {
    throw new Error('API path is missing')
  }
  const p = String(path).startsWith('/') ? path : `/${path}`
  // In dev/proxy setups BASE is relative. As a safety net, allow absolute API base via env.
  const abs = import.meta?.env?.VITE_API_BASE
  if (abs) return `${String(abs).replace(/\/$/, '')}${p}`
  return `${BASE}${p}`
}

async function request(path, options = {}) {
  const skipAuth = options.skipAuth === true
  const { skipAuth: _s, ...fetchOpts } = options
  const headers = { 'Content-Type': 'application/json', ...fetchOpts.headers }
  if (!skipAuth) {
    const t = getStoredToken()
    if (t) headers.Authorization = `Bearer ${t}`
  }
  const res = await fetch(apiUrl(path), { ...fetchOpts, headers })
  const text = await res.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error(text.slice(0, 120) || res.statusText)
    }
  }
  if (!res.ok) {
    const msg = data?.error || data?.message || res.statusText || 'Request failed'
    throw new Error(msg)
  }
  return data
}

const get = (path) => request(path, { method: 'GET' })
const post = (path, body, opts = {}) => request(path, { method: 'POST', body: JSON.stringify(body), ...opts })
const put = (path, body, opts = {}) => request(path, { method: 'PUT', body: JSON.stringify(body), ...opts })
const patch = (path, body, opts = {}) => request(path, { method: 'PATCH', body: JSON.stringify(body), ...opts })
const del = (path, opts = {}) => request(path, { method: 'DELETE', ...opts })

export const api = {
  auth: {
    /** Explicit URL so login never hits POST /api by mistake */
    login: async (role, username, password) => {
      const res = await fetch(apiUrl('/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, username, password }),
      })
      const text = await res.text()
      let data = null
      if (text) {
        try {
          data = JSON.parse(text)
        } catch {
          throw new Error(text.slice(0, 120) || res.statusText)
        }
      }
      if (!res.ok) {
        const msg = data?.error || data?.message || res.statusText || 'Request failed'
        throw new Error(msg)
      }
      return data
    },
  },

  portal: {
    patient: {
      appointments: () => get('/portal/patient/appointments'),
      records: () => get('/portal/patient/records'),
      bills: () => get('/portal/patient/bills'),
    },
    doctor: {
      patients: () => get('/portal/doctor/patients'),
      appointments: () => get('/portal/doctor/appointments'),
      records: () => get('/portal/doctor/records'),
      createAppointment: (body) => post('/portal/doctor/appointments', body),
      updateAppointment: (id, body) => put(`/portal/doctor/appointments/${id}`, body),
      createRecord: (body) => post('/portal/doctor/records', body),
      updateRecord: (id, body) => put(`/portal/doctor/records/${id}`, body),
    },
  },

  getPatients: () => get('/patients'),
  searchPatients: (q) => get(`/patients/search?q=${encodeURIComponent(q)}`),
  addPatient: (body) => post('/patients', body),
  updatePatient: (id, body) => put(`/patients/${id}`, body),
  deletePatient: (id) => del(`/patients/${id}`),

  getDoctors: () => get('/doctors'),
  searchDoctors: (q) => get(`/doctors/search?q=${encodeURIComponent(q)}`),
  getDepartments: () => get('/doctors/departments/all'),
  addDoctor: (body) => post('/doctors', body),
  updateDoctor: (id, body) => put(`/doctors/${id}`, body),
  deleteDoctor: (id) => del(`/doctors/${id}`),

  getAppointments: () => get('/appointments'),
  searchAppointments: (q) => get(`/appointments/search?q=${encodeURIComponent(q)}`),
  addAppointment: (body) => post('/appointments', body),
  updateAppointment: (id, body) => put(`/appointments/${id}`, body),
  deleteAppointment: (id) => del(`/appointments/${id}`),

  getRecords: () => get('/records'),
  searchRecords: (q) => get(`/records/search?q=${encodeURIComponent(q)}`),
  addRecord: (body) => post('/records', body),
  updateRecord: (id, body) => put(`/records/${id}`, body),
  deleteRecord: (id) => del(`/records/${id}`),

  getBillStats: () => get('/bills/stats/summary'),

  bills: {
    getAll: () => get('/bills'),
    search: (q, status) => {
      const params = new URLSearchParams()
      if (q?.trim()) params.set('q', q.trim())
      if (status) params.set('status', status)
      const qs = params.toString()
      return get(qs ? `/bills/search?${qs}` : '/bills')
    },
    create: (body) => post('/bills', body),
    update: (id, body) => put(`/bills/${id}`, body),
    updateStatus: (id, PaymentStatus) => patch(`/bills/${id}/status`, { PaymentStatus }),
    delete: (id) => del(`/bills/${id}`),
  },

  records: {
    getAll: () => get('/records'),
  },
}
