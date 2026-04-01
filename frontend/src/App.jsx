import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import ManagementLayout from './layouts/ManagementLayout'
import PatientLayout from './layouts/PatientLayout'
import DoctorLayout from './layouts/DoctorLayout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Doctors from './pages/Doctors'
import Appointments from './pages/Appointments'
import Records from './pages/Records'
import Bills from './pages/Bills'
import PatientAppointments from './pages/portal/PatientAppointments'
import PatientRecords from './pages/portal/PatientRecords'
import PatientBills from './pages/portal/PatientBills'
import DoctorPatients from './pages/portal/DoctorPatients'
import DoctorAppointments from './pages/portal/DoctorAppointments'
import DoctorRecords from './pages/portal/DoctorRecords'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login/:role" element={<Login />} />

      <Route
        path="/manage"
        element={(
          <ProtectedRoute role="management">
            <ManagementLayout />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="patients" element={<Patients />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="records" element={<Records />} />
        <Route path="bills" element={<Bills />} />
      </Route>

      <Route
        path="/patient"
        element={(
          <ProtectedRoute role="patient">
            <PatientLayout />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Navigate to="appointments" replace />} />
        <Route path="appointments" element={<PatientAppointments />} />
        <Route path="records" element={<PatientRecords />} />
        <Route path="bills" element={<PatientBills />} />
      </Route>

      <Route
        path="/doctor"
        element={(
          <ProtectedRoute role="doctor">
            <DoctorLayout />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Navigate to="patients" replace />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="records" element={<DoctorRecords />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
