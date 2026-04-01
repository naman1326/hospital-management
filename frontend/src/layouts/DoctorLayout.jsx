import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

export default function DoctorLayout() {
  return (
    <div className="app-shell">
      <Sidebar variant="doctor" />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
