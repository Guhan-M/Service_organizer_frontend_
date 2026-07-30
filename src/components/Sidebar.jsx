import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiGrid, FiTool, FiCalendar, FiUsers, FiList, FiLogOut, FiUser, FiBriefcase } from 'react-icons/fi'

const adminLinks = [
  { to: '/admin', icon: <FiGrid />, label: 'Dashboard', end: true },
  { to: '/admin/services', icon: <FiTool />, label: 'Services' },
  { to: '/admin/technicians', icon: <FiBriefcase />, label: 'Technicians' },
  { to: '/admin/bookings', icon: <FiCalendar />, label: 'Bookings' },
  { to: '/admin/users', icon: <FiUsers />, label: 'Users' },
]

const techLinks = [
  { to: '/tech/leads', icon: <FiList />, label: 'Available Leads' },
  { to: '/tech/bookings', icon: <FiCalendar />, label: 'My Bookings' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = user?.role === 'superadmin' ? adminLinks : techLinks

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside style={{
      width: '220px', minHeight: '100vh', background: 'var(--primary-dark)',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
      position: 'sticky', top: 0, height: '100vh',
    }}>
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
          Service<span style={{ color: 'var(--accent)' }}>Hub</span>
        </div>
        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {user?.role === 'superadmin' ? 'Admin Panel' : 'Technician'}
        </div>
      </div>

      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', borderRadius: 8,
              fontSize: '0.875rem', fontWeight: isActive ? 600 : 400,
              color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
              background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
              transition: 'all 0.2s',
            })}
          >
            {link.icon} {link.label}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <NavLink to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 8, color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', marginBottom: 4 }}>
          <FiUser size={15} /> Profile
        </NavLink>
        <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 8, color: 'rgba(255,100,100,0.9)', fontSize: '0.875rem', background: 'none', border: 'none', width: '100%', cursor: 'pointer' }}>
          <FiLogOut size={15} /> Logout
        </button>
      </div>
    </aside>
  )
}
