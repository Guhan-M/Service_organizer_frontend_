import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiShoppingCart, FiSearch, FiCheck, FiPlus, FiMinus, FiFilter } from 'react-icons/fi'

const categoryIcons = {
  'Plumbing': '🔧', 'Electrical': '⚡', 'Cleaning': '🧹', 'Carpentry': '🪚',
  'Painting': '🎨', 'AC & Appliances': '❄️', 'Pest Control': '🐛',
  'Shifting': '📦', 'Security': '🔒', default: '🛠️'
}

export default function ServicesPage() {
  const { items, addItem, removeItem, updateQuantity, isInCart, count, total } = useCart()
  const navigate = useNavigate()
  const [services, setServices] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [svcRes, catRes] = await Promise.all([
          api.get('/services'),
          api.get('/services/categories')
        ])
        setServices(svcRes.data.services)
        setCategories(catRes.data.categories)
      } catch { toast.error('Failed to load services') }
      finally { setLoading(false) }
    }
    fetchData()
  }, [])

  const filtered = services.filter(s => {
    const matchCat = !selectedCategory || s.category === selectedCategory
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const getCartItem = (id) => items.find(i => i._id === id)

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title">Our Services</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Select multiple services and book them together</p>
      </div>

      {/* Search + Filter Bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <FiSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search services..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '10px 14px 10px 38px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: '0.9rem' }}
          />
        </div>
        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          style={{ padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: '0.875rem', background: '#fff', cursor: 'pointer' }}
        >
          <option value="">All Categories</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>

      {/* Category pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        <button
          onClick={() => setSelectedCategory('')}
          style={{
            padding: '6px 14px', borderRadius: 20, fontSize: '0.825rem', fontWeight: 500, border: 'none', cursor: 'pointer',
            background: !selectedCategory ? 'var(--primary)' : 'var(--bg)', color: !selectedCategory ? '#fff' : 'var(--text-muted)'
          }}
        >All</button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat === selectedCategory ? '' : cat)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: '0.825rem', fontWeight: 500, border: 'none', cursor: 'pointer',
              background: selectedCategory === cat ? 'var(--primary)' : 'var(--bg)',
              color: selectedCategory === cat ? '#fff' : 'var(--text-muted)'
            }}
          >{categoryIcons[cat] || '🛠️'} {cat}</button>
        ))}
      </div>

      {/* Service Grid */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '2.5rem' }}>🔍</div>
          <p>No services found</p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map(service => {
            const cartItem = getCartItem(service._id)
            const inCart = !!cartItem

            return (
              <div
                key={service._id}
                className="card fade-in"
                style={{
                  padding: 0, overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s',
                  border: inCart ? '2px solid var(--primary)' : '2px solid transparent',
                  cursor: 'default',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'none'}
              >
                {/* Service image / icon */}
                <div style={{
                  height: 110, background: `linear-gradient(135deg, var(--primary-dark), var(--primary-light))`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.6rem', position: 'relative'
                }}>
                  {categoryIcons[service.category] || '🛠️'}
                  {inCart && (
                    <div style={{
                      position: 'absolute', top: 10, right: 10,
                      background: 'var(--primary)', color: '#fff', borderRadius: '50%',
                      width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem'
                    }}>
                      <FiCheck />
                    </div>
                  )}
                </div>

                <div style={{ padding: '16px' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                    {service.category}
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6, fontFamily: 'var(--font-display)' }}>{service.name}</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {service.description}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div>
                      <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>₹{service.price}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 4 }}>/ {service.duration || '1 hr'}</span>
                    </div>
                  </div>

                  {/* Add/Remove controls */}
                  {!inCart ? (
                    <button
                      onClick={() => { addItem(service); toast.success(`${service.name} added to cart`) }}
                      className="btn btn-primary btn-block btn-sm"
                    >
                      <FiPlus /> Add to Cart
                    </button>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => updateQuantity(service._id, cartItem.quantity - 1)}
                        style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--bg)', border: '1.5px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      ><FiMinus size={13} /></button>
                      <span style={{ flex: 1, textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>{cartItem.quantity}</span>
                      <button
                        onClick={() => updateQuantity(service._id, cartItem.quantity + 1)}
                        style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      ><FiPlus size={13} /></button>
                      <button
                        onClick={() => { removeItem(service._id); toast.success('Removed from cart') }}
                        className="btn btn-sm"
                        style={{ background: '#fee2e2', color: 'var(--danger)', padding: '6px 10px' }}
                      >Remove</button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Floating Cart Bar */}
      {count > 0 && (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--primary-dark)', color: '#fff',
          padding: '14px 28px', borderRadius: 50, boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', gap: 20, zIndex: 200,
          animation: 'fadeIn 0.3s ease',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiShoppingCart />
            <span style={{ fontWeight: 600 }}>{count} item{count > 1 ? 's' : ''}</span>
            <span style={{ opacity: 0.6 }}>•</span>
            <span style={{ fontWeight: 700, color: 'var(--accent)' }}>₹{total.toFixed(0)}</span>
          </div>
          <button
            onClick={() => navigate('/cart')}
            style={{ background: 'var(--accent)', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: 24, fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
          >
            View Cart →
          </button>
        </div>
      )}
    </div>
  )
}
