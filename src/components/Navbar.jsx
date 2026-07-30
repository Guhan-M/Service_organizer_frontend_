import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { FiShoppingCart, FiUser, FiLogOut, FiMenu } from 'react-icons/fi'
import { useState } from 'react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navStyle = {
    background: '#fff',
    borderBottom: '1.5px solid var(--border)',
    padding: '0 24px',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 2px 12px rgba(15,76,129,0.06)',
  }

  return (
    <nav style={navStyle}>
      <Link to="/" style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)' }}>
        Service<span style={{ color: 'var(--accent)' }}>Hub</span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {user?.role === 'user' && (
          <>
            <Link to="/services" className="btn btn-sm" style={{ color: 'var(--text-muted)', background: 'none' }}>Services</Link>
            <Link to="/my-bookings" className="btn btn-sm" style={{ color: 'var(--text-muted)', background: 'none' }}>My Bookings</Link>
            <Link to="/cart" style={{ position: 'relative', padding: '8px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
              <FiShoppingCart size={20} color="var(--primary)" />
              {count > 0 && (
                <span style={{
                  position: 'absolute', top: 2, right: 2,
                  background: 'var(--accent)', color: '#fff',
                  width: '16px', height: '16px', borderRadius: '50%',
                  fontSize: '0.65rem', fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>{count}</span>
              )}
            </Link>
          </>
        )}

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg)', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer' }}
          >
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span style={{ fontSize: '0.875rem', fontWeight: 500, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</span>
          </button>
          {menuOpen && (
            <div style={{ position: 'absolute', right: 0, top: '110%', background: '#fff', borderRadius: '10px', boxShadow: 'var(--shadow-lg)', minWidth: '160px', overflow: 'hidden', zIndex: 200 }}>
              <Link to="/profile" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', fontSize: '0.875rem', color: 'var(--text)' }}>
                <FiUser size={15} /> Profile
              </Link>
              <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', fontSize: '0.875rem', color: 'var(--danger)', background: 'none', border: 'none', width: '100%', cursor: 'pointer', borderTop: '1px solid var(--border)' }}>
                <FiLogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
