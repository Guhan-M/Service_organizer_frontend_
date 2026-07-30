import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiEye, FiCalendar, FiMapPin } from 'react-icons/fi'

const statusColors = { pending: 'badge-pending', confirmed: 'badge-confirmed', assigned: 'badge-assigned', in_progress: 'badge-in_progress', completed: 'badge-completed', cancelled: 'badge-cancelled' }

export default function TechBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/bookings/technician').then(res => setBookings(res.data.bookings)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Bookings</h1>
      </div>

      {bookings.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📋</div>
          <p>No bookings assigned yet. Accept some leads!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {bookings.map(booking => (
            <div key={booking._id} className="card fade-in" style={{ padding: '18px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span className={`badge ${statusColors[booking.status]}`}>{booking.status.replace('_', ' ').toUpperCase()}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 6 }}>
                    {booking.services.map(s => s.service?.name).filter(Boolean).join(', ')}
                  </div>
                  <div style={{ display: 'flex', gap: 14, fontSize: '0.82rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                    <span>👤 {booking.user?.name}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiCalendar size={12} /> {new Date(booking.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} at {booking.scheduledTime}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiMapPin size={12} /> {booking.address.substring(0, 50)}{booking.address.length > 50 ? '...' : ''}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--primary)', marginBottom: 10 }}>₹{booking.totalAmount}</div>
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/tech/bookings/${booking._id}`)}>
                    <FiEye /> View
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
