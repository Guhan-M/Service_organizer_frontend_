import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiCalendar, FiClock, FiMapPin, FiEye, FiDownload } from 'react-icons/fi'

const statusColors = {
  pending:    'badge-pending',
  confirmed:  'badge-confirmed',
  assigned:   'badge-assigned',
  in_progress:'badge-in_progress',
  completed:  'badge-completed',
  cancelled:  'badge-cancelled',
}

export default function MyBookingsPage() {
  const [bookings,    setBookings]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [downloading, setDownloading] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/bookings/my')
      .then(res => setBookings(res.data.bookings))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false))
  }, [])

  const handleDownload = async (e, bookingId) => {
    e.stopPropagation()
    setDownloading(bookingId)
    try {
      const res = await api.get(`/bookings/${bookingId}/invoice`, { responseType: 'blob' })
      const url  = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href  = url
      link.setAttribute('download', `ServiceHub_Invoice_${bookingId.slice(-8).toUpperCase()}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Invoice downloaded!')
    } catch {
      toast.error('Failed to download invoice')
    } finally { setDownloading(null) }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '28px 20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: '0.875rem' }}>
            {bookings.length} booking{bookings.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📋</div>
          <p style={{ marginBottom: 16 }}>No bookings yet</p>
          <button className="btn btn-primary" onClick={() => navigate('/services')}>Browse Services</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {bookings.map(booking => {
            const canDownload = ['confirmed','assigned','in_progress','completed'].includes(booking.status)
            return (
              <div key={booking._id} className="card fade-in" style={{ padding: '18px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                      <span className={`badge ${statusColors[booking.status]}`}>{booking.status.replace('_', ' ').toUpperCase()}</span>
                      {booking.paymentStatus === 'paid' && <span className="badge badge-paid">PAID</span>}
                      {booking.paymentStatus === 'refunded' && <span className="badge badge-cancelled">REFUNDED</span>}
                    </div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 6, fontSize: '0.95rem' }}>
                      {booking.services.map(s => s.service?.name).filter(Boolean).join(', ')}
                    </div>
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <FiCalendar size={12} />
                        {new Date(booking.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <FiClock size={12} /> {booking.scheduledTime}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <FiMapPin size={12} /> {booking.address.substring(0, 38)}{booking.address.length > 38 ? '…' : ''}
                      </span>
                    </div>
                    {booking.technician && (
                      <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        👨‍🔧 <strong>{booking.technician.name}</strong> • {booking.technician.phone}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem', fontFamily: 'var(--font-display)', color: 'var(--primary)', marginBottom: 10 }}>
                      ₹{(booking.totalAmount || 0).toLocaleString('en-IN')}
                    </div>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                      <button className="btn btn-outline btn-sm" onClick={() => navigate(`/bookings/${booking._id}`)}>
                        <FiEye size={13} /> Details
                      </button>
                      {canDownload && (
                        <button
                          className="btn btn-sm"
                          style={{ background: '#eff6ff', color: 'var(--primary)', border: 'none' }}
                          onClick={e => handleDownload(e, booking._id)}
                          disabled={downloading === booking._id}
                        >
                          <FiDownload size={13} />
                          {downloading === booking._id ? '...' : 'Bill'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
