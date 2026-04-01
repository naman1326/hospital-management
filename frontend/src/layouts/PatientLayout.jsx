import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

export default function PatientLayout() {
  return (
    <div className="app-shell">
      <Sidebar variant="patient" />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
