import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiX, FiUserX, FiUserCheck } from 'react-icons/fi'

const EMPTY_FORM = { name: '', email: '', password: '', phone: '', address: '' }

export default function AdminTechnicians() {
  const [technicians, setTechnicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const fetchTechnicians = () => {
    api.get('/admin/users?role=technician')
      .then(res => setTechnicians(res.data.users))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchTechnicians() }, [])

  const openCreate = () => { setEditingId(null); setForm(EMPTY_FORM); setShowModal(true) }
  const openEdit = (tech) => {
    setEditingId(tech._id)
    setForm({ name: tech.name, email: tech.email, password: '', phone: tech.phone || '', address: tech.address || '' })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingId) {
        const payload = { name: form.name, phone: form.phone, address: form.address }
        const res = await api.put(`/admin/users/${editingId}`, payload)
        setTechnicians(prev => prev.map(t => t._id === editingId ? res.data.user : t))
        toast.success('Technician updated!')
      } else {
        if (!form.password) { toast.error('Password required'); setSaving(false); return }
        const res = await api.post('/admin/technicians', form)
        setTechnicians(prev => [res.data.user, ...prev])
        toast.success('Technician created!')
      }
      setShowModal(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally { setSaving(false) }
  }

  const toggleStatus = async (tech) => {
    try {
      const res = await api.put(`/admin/users/${tech._id}`, { isActive: !tech.isActive })
      setTechnicians(prev => prev.map(t => t._id === tech._id ? res.data.user : t))
      toast.success(`Technician ${tech.isActive ? 'deactivated' : 'activated'}`)
    } catch { toast.error('Update failed') }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Technicians</h1>
        <button className="btn btn-primary" onClick={openCreate}><FiPlus /> Add Technician</button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {technicians.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>No technicians yet. Add your first one!</td></tr>
              ) : technicians.map(tech => (
                <tr key={tech._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>
                        {tech.name[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 500 }}>{tech.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{tech.email}</td>
                  <td style={{ fontSize: '0.875rem' }}>{tech.phone || '—'}</td>
                  <td>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, background: tech.isActive ? '#dcfce7' : '#fee2e2', color: tech.isActive ? '#166534' : '#991b1b' }}>
                      {tech.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(tech.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(tech)}><FiEdit2 /></button>
                      <button
                        className="btn btn-sm"
                        style={{ background: tech.isActive ? '#fee2e2' : '#dcfce7', color: tech.isActive ? 'var(--danger)' : 'var(--success)', border: 'none' }}
                        onClick={() => toggleStatus(tech)}
                      >
                        {tech.isActive ? <FiUserX size={14} /> : <FiUserCheck size={14} />}
                      </button>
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
              <h3 className="modal-title">{editingId ? 'Edit Technician' : 'Add Technician'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required disabled={!!editingId} style={editingId ? { opacity: 0.6 } : {}} />
              </div>
              {!editingId && (
                <div className="form-group">
                  <label>Password *</label>
                  <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" required />
                </div>
              )}
              <div className="form-group">
                <label>Phone</label>
                <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 9876543210" />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={2} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1 }}>
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Create Technician'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
