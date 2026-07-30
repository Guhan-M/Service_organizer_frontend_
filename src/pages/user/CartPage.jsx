import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import {
  FiTrash2, FiPlus, FiMinus, FiShoppingCart,
  FiArrowLeft, FiArrowRight, FiTag, FiCheck
} from 'react-icons/fi'

const GST = 0.18

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 20 }}>
        <div style={{ width: 120, height: 120, borderRadius: '50%', background: 'linear-gradient(135deg,#eff6ff,#dbeafe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
          🛒
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--primary-dark)' }}>Your cart is empty</h2>
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', maxWidth: 320 }}>
          Browse our services and add them to your cart to get started.
        </p>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/services')}>
          <FiArrowLeft /> Browse Services
        </button>
      </div>
    )
  }

  const gst        = Math.round(total * GST)
  const grandTotal = total + gst

  return (
    <div style={{ maxWidth: 1060, margin: '0 auto', padding: '32px 20px' }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 900, color: 'var(--primary-dark)' }}>
            Your Cart
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: '0.9rem' }}>
            {items.length} service{items.length > 1 ? 's' : ''} selected
          </p>
        </div>
        <button
          onClick={clearCart}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: '#fff1f2', color: '#be123c', border: 'none', cursor: 'pointer', fontWeight: 500, fontSize: '0.85rem' }}
        >
          <FiTrash2 size={14} /> Clear all
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

        {/* ── Cart Items ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item, idx) => (
            <div
              key={item._id}
              className="card fade-in"
              style={{ padding: '18px 20px', animationDelay: `${idx * 0.05}s` }}
            >
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                {/* Icon */}
                <div style={{
                  width: 58, height: 58, borderRadius: 14,
                  background: 'linear-gradient(135deg,var(--primary-dark),var(--primary-light))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem', flexShrink: 0,
                }}>
                  🛠️
                </div>

                {/* Details */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>{item.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                    {item.category} &nbsp;•&nbsp; ₹{item.price.toLocaleString('en-IN')} per unit
                  </div>

                  {/* Qty controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg)', borderRadius: 8, overflow: 'hidden', border: '1.5px solid var(--border)' }}>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        style={{ width: 34, height: 34, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}
                      ><FiMinus size={13} /></button>
                      <span style={{ minWidth: 32, textAlign: 'center', fontWeight: 700, fontSize: '0.95rem' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        style={{ width: 34, height: 34, background: 'var(--primary)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}
                      ><FiPlus size={13} /></button>
                    </div>
                    <button
                      onClick={() => removeItem(item._id)}
                      style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#be123c', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500 }}
                    ><FiTrash2 size={13} /> Remove</button>
                  </div>
                </div>

                {/* Line total */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary-dark)' }}>
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </div>
                  {item.quantity > 1 && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {item.quantity} × ₹{item.price}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={() => navigate('/services')}
            style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: '1.5px solid var(--border)', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: 4 }}
          >
            <FiArrowLeft size={14} /> Add more services
          </button>
        </div>

        {/* ── Order Summary ── */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 80 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, marginBottom: 20 }}>
              Order Summary
            </h3>

            {/* Line items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 16, paddingBottom: 16, borderBottom: '1.5px dashed var(--border)' }}>
              {items.map(item => (
                <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)', flex: 1, paddingRight: 8 }}>
                    {item.name} {item.quantity > 1 ? `×${item.quantity}` : ''}
                  </span>
                  <span style={{ fontWeight: 500 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>GST (18%)</span>
                <span>₹{gst.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem', paddingTop: 12, borderTop: '2px solid var(--border)' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Inclusions */}
            <div style={{ background: '#f0fdf4', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>
              {['Professional service guarantee', 'GST invoice provided', '24/7 customer support'].map(t => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#15803d', marginBottom: 5 }}>
                  <FiCheck size={13} /> {t}
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn btn-accent btn-block btn-lg"
              style={{ justifyContent: 'center' }}
            >
              Proceed to Checkout <FiArrowRight />
            </button>

            <p style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 10 }}>
              🔒 100% Secure Checkout via Razorpay
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
