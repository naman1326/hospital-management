import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

export default function ManagementLayout() {
  return (
    <div className="app-shell">
      <Sidebar variant="management" />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
