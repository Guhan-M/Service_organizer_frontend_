import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import {
  FiArrowLeft, FiMapPin, FiCalendar, FiClock,
  FiUser, FiDownload, FiLoader,
} from 'react-icons/fi'

const statusColors = {
  pending:    'badge-pending',
  confirmed:  'badge-confirmed',
  assigned:   'badge-assigned',
  in_progress:'badge-in_progress',
  completed:  'badge-completed',
  cancelled:  'badge-cancelled',
}

export default function BookingDetailPage() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const [booking,  setBooking]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    api.get(`/bookings/${id}`)
      .then(res => setBooking(res.data.booking))
      .catch(() => toast.error('Failed to load booking'))
      .finally(() => setLoading(false))
  }, [id])

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this booking?')) return
    setCancelling(true)
    try {
      await api.put(`/bookings/${id}/cancel`)
      toast.success('Booking cancelled')
      navigate('/my-bookings')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel')
    } finally { setCancelling(false) }
  }

  const handleDownloadInvoice = async () => {
    setDownloading(true)
    try {
      const res = await api.get(`/bookings/${id}/invoice`, { responseType: 'blob' })
      const url  = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href  = url
      link.setAttribute('download', `ServiceHub_Invoice_${id.slice(-8).toUpperCase()}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Invoice downloaded!')
    } catch {
      toast.error('Failed to download invoice')
    } finally { setDownloading(false) }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>
  if (!booking) return <div className="empty-state"><p>Booking not found</p></div>

  const canCancel = !['completed', 'cancelled'].includes(booking.status)
  const canDownload = ['confirmed', 'assigned', 'in_progress', 'completed'].includes(booking.status)

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '28px 20px' }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <button className="btn btn-sm btn-outline" onClick={() => navigate('/my-bookings')}>
          <FiArrowLeft /> Back
        </button>
        {canDownload && (
          <button
            className="btn btn-sm"
            style={{ background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}
            onClick={handleDownloadInvoice}
            disabled={downloading}
          >
            {downloading ? <FiLoader size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <FiDownload size={14} />}
            {downloading ? 'Generating...' : 'Download Invoice'}
          </button>
        )}
      </div>

      {/* Status & Detail */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>Booking Details</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <span className={`badge ${statusColors[booking.status]}`}>{booking.status.replace('_', ' ').toUpperCase()}</span>
            {booking.paymentStatus === 'paid' && <span className="badge badge-paid">PAID</span>}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <FiCalendar color="var(--primary)" style={{ marginTop: 2 }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>Date</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                {new Date(booking.scheduledDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <FiClock color="var(--primary)" style={{ marginTop: 2 }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>Time</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{booking.scheduledTime}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, gridColumn: '1 / -1' }}>
            <FiMapPin color="var(--primary)" style={{ marginTop: 2 }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>Service Address</div>
              <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{booking.address}</div>
            </div>
          </div>
        </div>

        {booking.technician && (
          <div style={{ background: 'var(--bg)', borderRadius: 8, padding: '14px', marginBottom: 16, display: 'flex', gap: 10 }}>
            <FiUser color="var(--primary)" size={18} style={{ marginTop: 2 }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>Assigned Technician</div>
              <div style={{ fontWeight: 600 }}>{booking.technician.name}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {booking.technician.phone} • {booking.technician.email}
              </div>
            </div>
          </div>
        )}

        {booking.solution && (
          <div style={{ background: '#f0fdf4', borderRadius: 8, padding: '14px', marginBottom: 16, borderLeft: '3px solid var(--success)' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--success)', fontWeight: 700, marginBottom: 6 }}>
              ✅ WORK COMPLETED — TECHNICIAN NOTES
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{booking.solution}</p>
          </div>
        )}

        {booking.notes && (
          <div style={{ background: '#fefce8', borderRadius: 8, padding: '12px 14px', borderLeft: '3px solid var(--warning)' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#92400e', marginBottom: 4 }}>YOUR NOTES</div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>{booking.notes}</p>
          </div>
        )}
      </div>

      {/* Services & Pricing */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>Services & Pricing</h3>
        {booking.services.map((item, idx) => (
          <div key={idx} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 0',
            borderBottom: idx < booking.services.length - 1 ? '1px solid var(--border)' : 'none',
          }}>
            <div>
              <div style={{ fontWeight: 600 }}>{item.service?.name || 'Service'}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {item.service?.category} • Qty: {item.quantity} × ₹{item.price}
              </div>
            </div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
            </div>
          </div>
        ))}

        {/* Totals */}
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1.5px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: 8 }}>
            <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
            <span>₹{(booking.subtotal || 0).toLocaleString('en-IN')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: 12 }}>
            <span style={{ color: 'var(--text-muted)' }}>GST (18%)</span>
            <span>₹{(booking.gstAmount || 0).toLocaleString('en-IN')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem', fontFamily: 'var(--font-display)', padding: '12px 14px', background: '#eff6ff', borderRadius: 8 }}>
            <span>Total Paid</span>
            <span style={{ color: 'var(--primary)' }}>₹{(booking.totalAmount || 0).toLocaleString('en-IN')}</span>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 8 }}>
            Payment: {booking.paymentMethod?.replace('razorpay_', '').toUpperCase() || 'CASH'}
          </div>
        </div>
      </div>

      {canCancel && (
        <button className="btn btn-danger btn-block" onClick={handleCancel} disabled={cancelling}>
          {cancelling ? 'Cancelling...' : 'Cancel Booking'}
        </button>
      )}
    </div>
  )
}
