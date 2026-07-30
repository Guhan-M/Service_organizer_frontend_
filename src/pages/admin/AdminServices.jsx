import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi'

const CATEGORIES = ['Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Painting', 'AC & Appliances', 'Pest Control', 'Shifting', 'Security', 'Other']
const EMPTY_FORM = { name: '', description: '', price: '', category: '', duration: '1 hour', image: '' }

export default function AdminServices() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const fetchServices = async () => {
    try {
      const res = await api.get('/services')
      setServices(res.data.services)
    } catch { toast.error('Failed to load services') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchServices() }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true) }
  const openEdit = (svc) => { setEditing(svc); setForm({ name: svc.name, description: svc.description, price: svc.price, category: svc.category, duration: svc.duration || '1 hour', image: svc.image || '' }); setShowModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.description || !form.price || !form.category) {
      toast.error('Please fill all required fields'); return
    }
    setSaving(true)
    try {
      if (editing) {
        const res = await api.put(`/services/${editing._id}`, { ...form, price: Number(form.price) })
        setServices(prev => prev.map(s => s._id === editing._id ? res.data.service : s))
        toast.success('Service updated!')
      } else {
        const res = await api.post('/services', { ...form, price: Number(form.price) })
        setServices(prev => [res.data.service, ...prev])
        toast.success('Service created!')
      }
      setShowModal(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this service?')) return
    try {
      await api.delete(`/services/${id}`)
      setServices(prev => prev.filter(s => s._id !== id))
      toast.success('Service deleted')
    } catch { toast.error('Delete failed') }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Manage Services</h1>
        <button className="btn btn-primary" onClick={openCreate}><FiPlus /> Add Service</button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Service Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>No services found. Add your first service!</td></tr>
              ) : services.map(svc => (
                <tr key={svc._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{svc.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{svc.description.substring(0, 60)}...</div>
                  </td>
                  <td><span style={{ background: '#eff6ff', color: 'var(--primary)', padding: '3px 10px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600 }}>{svc.category}</span></td>
                  <td style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>₹{svc.price}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{svc.duration}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(svc)}><FiEdit2 /></button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(svc._id)}><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Service' : 'Add New Service'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Service Name *</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Pipe Leak Repair" required />
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the service..." rows={3} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="499" required />
                </div>
                <div className="form-group">
                  <label>Duration</label>
                  <select value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })}>
                    {['30 mins', '1 hour', '2 hours', '3 hours', '4 hours', 'Half day', 'Full day'].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1 }}>
                  {saving ? 'Saving...' : editing ? 'Update Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
