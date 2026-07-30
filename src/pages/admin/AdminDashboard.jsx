import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiUsers, FiTool, FiCalendar, FiDollarSign, FiList } from 'react-icons/fi'

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
    <div style={{ width: 52, height: 52, borderRadius: 12, background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', color, flexShrink: 0 }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'var(--font-display)', color }}>{value}</div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</div>
      {sub && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  </div>
)

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/stats').then(res => setStats(res.data.stats)).catch(() => toast.error('Failed to load stats')).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>

  const bookingStatuses = stats?.bookingsByStatus || {}

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <StatCard icon={<FiUsers />} label="Total Users" value={stats?.totalUsers || 0} color="var(--primary)" />
        <StatCard icon={<FiTool />} label="Technicians" value={stats?.totalTechnicians || 0} color="#7c3aed" />
        <StatCard icon={<FiCalendar />} label="Total Bookings" value={stats?.totalBookings || 0} color="var(--accent)" />
        <StatCard icon={<FiDollarSign />} label="Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`} color="var(--success)" sub="Paid bookings" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Booking Status Breakdown */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20 }}>Bookings by Status</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { status: 'pending', label: 'Pending', color: '#f59e0b' },
              { status: 'confirmed', label: 'Confirmed', color: '#3b82f6' },
              { status: 'assigned', label: 'Assigned', color: '#8b5cf6' },
              { status: 'in_progress', label: 'In Progress', color: '#f97316' },
              { status: 'completed', label: 'Completed', color: '#22c55e' },
              { status: 'cancelled', label: 'Cancelled', color: '#ef4444' },
            ].map(({ status, label, color }) => {
              const count = bookingStatuses[status] || 0
              const total = stats?.totalBookings || 1
              const pct = Math.round((count / total) * 100)
              return (
                <div key={status}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                    <span style={{ fontWeight: 700 }}>{count}</span>
                  </div>
                  <div style={{ background: 'var(--bg)', borderRadius: 4, height: 6 }}>
                    <div style={{ width: `${pct}%`, background: color, height: '100%', borderRadius: 4, transition: 'width 0.5s ease' }}></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: '➕ Add New Service', href: '/admin/services', color: 'var(--primary)' },
              { label: '👨‍🔧 Add Technician', href: '/admin/technicians', color: '#7c3aed' },
              { label: '📋 View All Bookings', href: '/admin/bookings', color: 'var(--accent)' },
              { label: '👥 Manage Users', href: '/admin/users', color: 'var(--success)' },
            ].map(({ label, href, color }) => (
              <a
                key={href}
                href={href}
                style={{
                  display: 'flex', alignItems: 'center', padding: '12px 16px',
                  borderRadius: 8, border: `1.5px solid ${color}20`,
                  background: `${color}08`, color,
                  fontWeight: 500, fontSize: '0.875rem', transition: 'all 0.2s'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = `${color}15` }}
                onMouseLeave={e => { e.currentTarget.style.background = `${color}08` }}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
