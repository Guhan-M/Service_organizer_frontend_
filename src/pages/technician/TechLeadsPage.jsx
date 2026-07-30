import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiMapPin, FiCalendar, FiUser, FiCheck } from 'react-icons/fi'

export default function TechLeadsPage() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState(null)
  const navigate = useNavigate()

  const fetchLeads = async () => {
    try {
      const res = await api.get('/bookings/leads')
      setLeads(res.data.bookings)
    } catch { toast.error('Failed to load leads') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchLeads() }, [])

  const handleAccept = async (id) => {
    setAccepting(id)
    try {
      await api.put(`/bookings/${id}/accept`)
      toast.success('Booking accepted! Check your bookings.')
      setLeads(prev => prev.filter(l => l._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept')
    } finally { setAccepting(null) }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Available Leads</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>{leads.length} booking{leads.length !== 1 ? 's' : ''} available</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={fetchLeads}>Refresh</button>
      </div>

      {leads.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🎉</div>
          <p>No available leads right now. Check back soon!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {leads.map(lead => (
            <div key={lead._id} className="card fade-in" style={{ padding: '18px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                    {lead.services.map((s, i) => (
                      <span key={i} style={{ background: '#eff6ff', color: 'var(--primary)', padding: '3px 10px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600 }}>
                        {s.service?.name}
                      </span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.875rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                      <FiUser size={13} /> {lead.user?.name} • {lead.user?.phone}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                      <FiMapPin size={13} /> {lead.address}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                      <FiCalendar size={13} />
                      {new Date(lead.scheduledDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} at {lead.scheduledTime}
                    </span>
                  </div>
                  {lead.notes && (
                    <div style={{ marginTop: 10, padding: '8px 12px', background: 'var(--bg)', borderRadius: 6, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      💬 {lead.notes}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '1.15rem', fontFamily: 'var(--font-display)', color: 'var(--primary)', marginBottom: 12 }}>
                    ₹{lead.totalAmount}
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleAccept(lead._id)}
                    disabled={accepting === lead._id}
                  >
                    <FiCheck />
                    {accepting === lead._id ? 'Accepting...' : 'Accept Lead'}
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
