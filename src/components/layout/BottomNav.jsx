import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  Home, 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  Users,
  AlertCircle,
  FileText
} from 'lucide-react'
import { useApp } from '../../contexts/AppContext'

const BottomNav = () => {
  const { unreadAlertsCount } = useApp()
  
  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/inventory', icon: Package, label: 'Stock' },
    { to: '/sales', icon: ShoppingCart, label: 'Sales' },
    { to: '/reports', icon: FileText, label: 'Reports' },
    { to: '/alerts', icon: AlertCircle, label: 'Alerts', badge: unreadAlertsCount },
  ]
  
  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around max-w-screen-sm mx-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `bottom-nav-item ${isActive ? 'active' : ''}`
            }
          >
            <div className="relative">
              <item.icon className="w-6 h-6" />
              {item.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </div>
            <span className="text-xs mt-1">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default BottomNav
