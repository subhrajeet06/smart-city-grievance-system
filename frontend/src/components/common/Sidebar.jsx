import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV_ITEMS = {
  CITIZEN: [
    { to: '/citizen/dashboard',      label: 'Dashboard',       icon: '🏠' },
    { to: '/citizen/complaints/new', label: 'New Complaint',   icon: '➕' },
    { to: '/citizen/complaints',     label: 'My Complaints',   icon: '📋' },
  ],
  OFFICER: [
    { to: '/officer/dashboard',   label: 'Dashboard',          icon: '🏠' },
    { to: '/officer/complaints',  label: 'Assigned Complaints', icon: '📋' },
  ],
  ADMIN: [
    { to: '/admin/dashboard',    label: 'Dashboard',           icon: '🏠' },
    { to: '/admin/complaints',   label: 'Complaints',          icon: '📋' },
    { to: '/admin/analytics',    label: 'Analytics',           icon: '📊' },
    { to: '/admin/departments',  label: 'Departments',         icon: '🏢' },
    { to: '/admin/users',        label: 'Users',               icon: '👥' },
  ],
}

export default function Sidebar() {
  const { user } = useAuth()
  if (!user) return null
  const items = NAV_ITEMS[user.role] || []

  return (
    <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white md:block">
      <nav className="flex flex-col gap-1 p-4">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        {/* Public dashboard link */}
        <div className="mt-4 border-t border-slate-100 pt-4">
          <a href="/public/dashboard" target="_blank" rel="noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700">
            <span className="text-base">🌐</span>
            Public Dashboard
          </a>
        </div>
      </nav>
    </aside>
  )
}
