import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { 
  LayoutDashboard, 
  QrCode, 
  Users, 
  ClipboardList,
  Settings,
  Utensils,
  Megaphone,
  MessageSquare,
  Star
} from 'lucide-react'

const Sidebar = () => {
  const { user } = useAuth()
  
  const adminNavigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'QR Scanner', href: '/scanner', icon: QrCode },
    { name: 'Attendance', href: '/attendance', icon: ClipboardList },
    { name: 'Users', href: '/users', icon: Users },
    { name: 'Menu Management', href: '/menu', icon: Utensils },
    { name: 'Announcements', href: '/announcements', icon: Megaphone },
    { name: 'Feedback Management', href: '/feedback-management', icon: MessageSquare },
  ]

  const studentNavigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'QR Code', href: '/scanner', icon: QrCode },
    { name: 'Attendance', href: '/attendance', icon: ClipboardList },
    { name: 'Menu', href: '/menu-view', icon: Utensils },
    { name: 'Announcements', href: '/announcements', icon: Megaphone },
    { name: 'Feedback', href: '/feedback', icon: Star },
  ]

  const navigation = user?.role === 'student' ? studentNavigation : adminNavigation

  return (
    <div className="w-64 bg-white shadow-lg">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>
      </div>
      
      <nav className="mt-6">
        <div className="px-3 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.name}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

export default Sidebar

