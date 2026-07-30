import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiFilter, FiUser, FiX, FiDownload } from 'react-icons/fi'

const statusColors = { pending: 'badge-pending', confirmed: 'badge-confirmed', assigned: 'badge-assigned', in_progress: 'badge-in_progress', completed: 'badge-completed', cancelled: 'badge-cancelled' }

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [technicians, setTechnicians] = useState([])
  const [assignModal, setAssignModal] = useState(null)
  const [selectedTech, setSelectedTech] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [downloading, setDownloading] = useState(null)

  const handleDownload = async (bookingId) => {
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
    } catch { toast.error('Failed to download') }
    finally { setDownloading(null) }
  }

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const url = `/bookings/all${statusFilter ? `?status=${statusFilter}` : ''}`
      const res = await api.get(url)
      setBookings(res.data.bookings)
    } catch { toast.error('Failed to load bookings') }
    finally { setLoading(false) }
  }

  const fetchTechnicians = async () => {
    try {
      const res = await api.get('/admin/users?role=technician')
      setTechnicians(res.data.users.filter(t => t.isActive))
    } catch { }
  }

  useEffect(() => { fetchBookings() }, [statusFilter])
  useEffect(() => { fetchTechnicians() }, [])

  const handleAssign = async () => {
    if (!selectedTech) { toast.error('Select a technician'); return }
    setAssigning(true)
    try {
      const res = await api.put(`/bookings/${assignModal._id}/assign`, { technicianId: selectedTech })
      setBookings(prev => prev.map(b => b._id === assignModal._id ? res.data.booking : b))
      toast.success('Technician assigned!')
      setAssignModal(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assign failed')
    } finally { setAssigning(false) }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">All Bookings</h1>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <FiFilter size={15} color="var(--text-muted)" />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: '0.875rem', background: '#fff' }}
          >
            <option value="">All Statuses</option>
            {['pending','confirmed','assigned','in_progress','completed','cancelled'].map(s => (
              <option key={s} value={s}>{s.replace('_',' ').toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-spinner"><div className="spinner"></div></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Services</th>
                  <th>Date & Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Technician</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>No bookings found</td></tr>
                ) : bookings.map(b => (
                  <tr key={b._id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{b.user?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.user?.phone}</div>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {b.services.map(s => s.service?.name).filter(Boolean).join(', ').substring(0, 40)}
                      {b.services.length > 1 ? ` (+${b.services.length - 1})` : ''}
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>
                      <div>{new Date(b.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                      <div style={{ color: 'var(--text-muted)' }}>{b.scheduledTime}</div>
                    </td>
                    <td style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>₹{b.totalAmount}</td>
                    <td><span className={`badge ${statusColors[b.status]}`}>{b.status.replace('_',' ').toUpperCase()}</span></td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {b.technician ? (
                        <span style={{ color: 'var(--success)', fontWeight: 500 }}>{b.technician.name}</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {!['completed','cancelled'].includes(b.status) && (
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => { setAssignModal(b); setSelectedTech(b.technician?._id || '') }}
                          >
                            <FiUser size={13} /> {b.technician ? 'Reassign' : 'Assign'}
                          </button>
                        )}
                        {['confirmed','assigned','in_progress','completed'].includes(b.status) && (
                          <button
                            className="btn btn-sm"
                            style={{ background: '#eff6ff', color: 'var(--primary)', border: 'none' }}
                            onClick={() => handleDownload(b._id)}
                            disabled={downloading === b._id}
                          >
                            <FiDownload size={12} /> {downloading === b._id ? '...' : 'Bill'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {assignModal && (
        <div className="modal-overlay" onClick={() => setAssignModal(null)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Assign Technician</h3>
              <button className="modal-close" onClick={() => setAssignModal(null)}><FiX /></button>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              Booking: {assignModal.services.map(s => s.service?.name).join(', ')}
            </p>
            <div className="form-group">
              <label>Select Technician</label>
              <select value={selectedTech} onChange={e => setSelectedTech(e.target.value)}>
                <option value="">Choose technician...</option>
                {technicians.map(t => (
                  <option key={t._id} value={t._id}>{t.name} — {t.phone || t.email}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-outline" onClick={() => setAssignModal(null)} style={{ flex: 1 }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAssign} disabled={assigning} style={{ flex: 1 }}>
                {assigning ? 'Assigning...' : 'Assign'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
