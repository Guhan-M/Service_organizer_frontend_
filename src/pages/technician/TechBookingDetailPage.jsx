import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiArrowLeft, FiMapPin, FiCalendar, FiClock, FiUser, FiCheckCircle } from 'react-icons/fi'

const statusColors = { pending: 'badge-pending', confirmed: 'badge-confirmed', assigned: 'badge-assigned', in_progress: 'badge-in_progress', completed: 'badge-completed', cancelled: 'badge-cancelled' }

const nextActions = {
  assigned: { label: 'Start Job', nextStatus: 'in_progress', color: 'var(--warning)' },
  in_progress: { label: 'Mark Complete', nextStatus: 'completed', color: 'var(--success)' },
}

export default function TechBookingDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [solution, setSolution] = useState('')
  const [updating, setUpdating] = useState(false)
  const [showSolutionBox, setShowSolutionBox] = useState(false)

  useEffect(() => {
    api.get(`/bookings/${id}`)
      .then(res => {
        setBooking(res.data.booking)
        setSolution(res.data.booking.solution || '')
      })
      .catch(() => toast.error('Failed to load booking'))
      .finally(() => setLoading(false))
  }, [id])

  const handleStatusUpdate = async () => {
    const action = nextActions[booking.status]
    if (!action) return
    if (action.nextStatus === 'completed' && !solution.trim()) {
      toast.error('Please add solution notes before marking as complete')
      setShowSolutionBox(true)
      return
    }
    setUpdating(true)
    try {
      const res = await api.put(`/bookings/${id}/status`, {
        status: action.nextStatus,
        solution: solution.trim(),
      })
      setBooking(res.data.booking)
      toast.success(`Status updated to ${action.nextStatus.replace('_', ' ')}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally { setUpdating(false) }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>
  if (!booking) return <div className="empty-state"><p>Booking not found</p></div>

  const action = nextActions[booking.status]

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <button className="btn btn-sm btn-outline" onClick={() => navigate('/tech/bookings')} style={{ marginBottom: 20 }}>
        <FiArrowLeft /> Back to Bookings
      </button>

      {/* Status Card */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>Booking #{id.slice(-6).toUpperCase()}</h2>
          <span className={`badge ${statusColors[booking.status]}`} style={{ fontSize: '0.8rem', padding: '5px 14px' }}>
            {booking.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        {/* Progress Bar */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            {['assigned', 'in_progress', 'completed'].map((s, i) => (
              <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: booking.status === s ? 'var(--primary)' :
                    ['in_progress', 'completed'].includes(booking.status) && s === 'assigned' ? 'var(--success)' :
                    booking.status === 'completed' && s === 'in_progress' ? 'var(--success)' :
                    'var(--border)',
                  color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.75rem', fontWeight: 700,
                }}>
                  {i + 1}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{s.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Customer & Schedule Info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <FiUser color="var(--primary)" style={{ marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>Customer</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{booking.user?.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.user?.phone}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <FiCalendar color="var(--primary)" style={{ marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>Schedule</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                {new Date(booking.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.scheduledTime}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, gridColumn: '1 / -1' }}>
            <FiMapPin color="var(--primary)" style={{ marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>Service Address</div>
              <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{booking.address}</div>
            </div>
          </div>
        </div>

        {booking.notes && (
          <div style={{ background: '#fefce8', borderRadius: 8, padding: '12px 14px', marginBottom: 16, borderLeft: '3px solid var(--warning)' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#92400e', marginBottom: 4 }}>CUSTOMER NOTES</div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>{booking.notes}</p>
          </div>
        )}
      </div>

      {/* Services */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>Services to Complete</h3>
        {booking.services.map((item, idx) => (
          <div key={idx} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 0',
            borderBottom: idx < booking.services.length - 1 ? '1px solid var(--border)' : 'none'
          }}>
            <div>
              <div style={{ fontWeight: 600 }}>{item.service?.name || 'Service'}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {item.service?.category} • Qty: {item.quantity}
              </div>
            </div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>₹{item.price * item.quantity}</div>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, paddingTop: 14, borderTop: '2px solid var(--border)', fontWeight: 800, fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>
          <span>Total Earning</span>
          <span style={{ color: 'var(--primary)' }}>₹{booking.totalAmount}</span>
        </div>
      </div>

      {/* Solution Notes */}
      {(booking.status === 'in_progress' || booking.status === 'completed' || showSolutionBox) && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>
            {booking.status === 'completed' ? '✅ Completion Notes' : '📝 Solution / Work Notes'}
          </h3>
          {booking.status === 'completed' ? (
            <div style={{ background: '#f0fdf4', borderRadius: 8, padding: '14px', borderLeft: '3px solid var(--success)' }}>
              <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{booking.solution || 'No notes added.'}</p>
            </div>
          ) : (
            <>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                Describe the work done, issues found, and solution applied. This will be visible to the customer.
              </p>
              <textarea
                value={solution}
                onChange={e => setSolution(e.target.value)}
                placeholder="e.g. Replaced faulty pipe joint, checked all connections, tested for leaks. All working fine now."
                rows={4}
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: '0.875rem', resize: 'vertical', fontFamily: 'var(--font-body)' }}
              />
            </>
          )}
        </div>
      )}

      {/* Action Button */}
      {action && (
        <button
          className="btn btn-block btn-lg"
          style={{ background: action.color, color: '#fff', border: 'none' }}
          onClick={handleStatusUpdate}
          disabled={updating}
        >
          <FiCheckCircle />
          {updating ? 'Updating...' : action.label}
        </button>
      )}

      {booking.status === 'completed' && (
        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--success)', fontWeight: 600 }}>
          <FiCheckCircle size={24} style={{ marginBottom: 8, display: 'block', margin: '0 auto 8px' }} />
          This booking is completed!
        </div>
      )}
    </div>
  )
}
