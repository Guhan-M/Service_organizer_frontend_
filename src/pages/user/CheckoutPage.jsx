import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import {
  FiArrowLeft, FiCheckCircle, FiMapPin, FiCalendar,
  FiClock, FiCreditCard, FiSmartphone, FiDollarSign,
  FiGlobe, FiShield, FiChevronRight,
} from 'react-icons/fi'

const GST_RATE = 0.18
const today    = new Date().toISOString().split('T')[0]

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return }
    const s   = document.createElement('script')
    s.src     = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload  = () => resolve(true)
    s.onerror = () => resolve(false)
    document.body.appendChild(s)
  })

const PAY_METHODS = [
  { group: 'online', label: '⚡ Online Payment (Instant)', methods: [
    { id: 'razorpay_upi',        icon: '📱', label: 'UPI',                  sub: 'GPay • PhonePe • BHIM • Paytm' },
    { id: 'razorpay_card',       icon: '💳', label: 'Credit / Debit Card',  sub: 'Visa • Mastercard • RuPay • Amex' },
    { id: 'razorpay_netbanking', icon: '🏦', label: 'Net Banking',           sub: 'SBI • HDFC • ICICI • Axis & more' },
    { id: 'razorpay_wallet',     icon: '👛', label: 'Wallet',                sub: 'Paytm • Mobikwik • Amazon Pay' },
  ]},
  { group: 'offline', label: '💵 Pay Later', methods: [
    { id: 'cash', icon: '💵', label: 'Cash on Service', sub: 'Pay the technician when the job is done' },
  ]},
]

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const { user }                    = useAuth()
  const navigate                    = useNavigate()

  const [form, setForm] = useState({
    address:       user?.address || '',
    scheduledDate: '',
    scheduledTime: '',
    paymentMethod: 'razorpay_upi',
    notes:         '',
  })
  const [step,     setStep]     = useState(1)
  const [loading,  setLoading]  = useState(false)
  const [done,     setDone]     = useState(false)
  const [doneMeta, setDoneMeta] = useState({})

  const gst        = Math.round(total * GST_RATE)
  const grandTotal = total + gst

  useEffect(() => { loadRazorpay() }, [])

  if (items.length === 0 && !done) { navigate('/cart'); return null }

  const validateStep1 = () => {
    if (!form.address.trim())  { toast.error('Please enter your service address'); return false }
    if (!form.scheduledDate)   { toast.error('Please select a date');              return false }
    if (!form.scheduledTime)   { toast.error('Please select a time slot');         return false }
    return true
  }

  const handleCash = async () => {
    setLoading(true)
    try {
      const res = await api.post('/payments/cash', {
        services:      items.map(i => ({ serviceId: i._id, quantity: i.quantity })),
        address:       form.address,
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime,
        notes:         form.notes,
      })
      clearCart()
      setDoneMeta({ bookingId: res.data.booking._id, method: 'cash' })
      setDone(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
    } finally { setLoading(false) }
  }

  const handleRazorpay = async () => {
    setLoading(true)
    try {
      const orderRes = await api.post('/payments/create-order', {
        services:      items.map(i => ({ serviceId: i._id, quantity: i.quantity })),
        address:       form.address,
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime,
        paymentMethod: form.paymentMethod,
        notes:         form.notes,
      })

      const { orderId, amount, currency, keyId, bookingId, prefill } = orderRes.data

      const loaded = await loadRazorpay()
      if (!loaded) { toast.error('Razorpay SDK failed to load'); setLoading(false); return }

      const options = {
        key:         keyId,
        amount,
        currency,
        name:        'ServiceHub',
        description: items.map(i => i.name).join(', '),
        order_id:    orderId,
        prefill,
        theme:       { color: '#0f4c81' },
        modal: {
          ondismiss: () => { toast.error('Payment cancelled'); setLoading(false) },
        },
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              bookingId,
            })
            clearCart()
            setDoneMeta({ bookingId, paymentId: response.razorpay_payment_id, method: form.paymentMethod })
            setDone(true)
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment verification failed')
            setLoading(false)
          }
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp) => {
        toast.error(`Payment failed: ${resp.error.description}`)
        setLoading(false)
      })
      rzp.open()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not initiate payment')
      setLoading(false)
    }
  }

  const handlePay = () => {
    if (form.paymentMethod === 'cash') handleCash()
    else handleRazorpay()
  }

  /* ── Success screen ─────────────────────────────────────────────────── */
  if (done) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="card" style={{ maxWidth: 480, width: '100%', textAlign: 'center', padding: 40 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <FiCheckCircle size={34} color="#16a34a" />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', marginBottom: 8 }}>
            {doneMeta.method === 'cash' ? 'Booking Confirmed!' : 'Payment Successful!'}
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: '0.9rem', lineHeight: 1.6 }}>
            {doneMeta.method === 'cash'
              ? 'Your booking is confirmed. A technician will be assigned shortly. Keep cash ready at the time of service.'
              : 'Your payment was successful and booking is confirmed. A technician will be assigned shortly.'}
          </p>
          <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '14px 18px', marginBottom: 24, textAlign: 'left' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>BOOKING DETAILS</div>
            <div style={{ fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div><span style={{ color: 'var(--text-muted)' }}>Booking ID: </span><strong style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{doneMeta.bookingId}</strong></div>
              {doneMeta.paymentId && <div><span style={{ color: 'var(--text-muted)' }}>Payment ID: </span><strong style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{doneMeta.paymentId}</strong></div>}
              <div><span style={{ color: 'var(--text-muted)' }}>Method: </span><strong style={{ textTransform: 'capitalize' }}>{doneMeta.method?.replace('razorpay_', '')}</strong></div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => navigate('/my-bookings')}>View My Bookings</button>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => navigate('/services')}>Book More</button>
          </div>
        </div>
      </div>
    )
  }

  /* ── Main form ──────────────────────────────────────────────────────── */
  return (
    <div style={{ maxWidth: 1020, margin: '0 auto', padding: '32px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
        <button onClick={() => navigate('/cart')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 6, color: 'var(--text-muted)' }}>
          <FiArrowLeft size={20} />
        </button>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 900, color: 'var(--primary-dark)' }}>Checkout</h1>
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32 }}>
        {[{ n: 1, label: 'Service Details' }, { n: 2, label: 'Payment' }].map((s, idx) => (
          <div key={s.n} style={{ display: 'flex', alignItems: 'center', flex: idx === 0 ? 'auto' : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                background: step >= s.n ? 'var(--primary)' : 'var(--border)',
                color: step >= s.n ? '#fff' : 'var(--text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.3s',
              }}>
                {step > s.n ? '✓' : s.n}
              </div>
              <span style={{ fontSize: '0.875rem', fontWeight: step === s.n ? 700 : 400, color: step >= s.n ? 'var(--primary-dark)' : 'var(--text-muted)' }}>
                {s.label}
              </span>
            </div>
            {idx === 0 && (
              <div style={{ flex: 1, height: 2, background: step > 1 ? 'var(--primary)' : 'var(--border)', margin: '0 16px', minWidth: 40, transition: 'background 0.3s' }} />
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>

        {/* LEFT */}
        <div>
          {/* STEP 1 */}
          {step === 1 && (
            <div className="card fade-in">
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 22, display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.1rem' }}>
                <FiMapPin color="var(--primary)" /> Service Details
              </h3>
              <div className="form-group">
                <label>Service Address *</label>
                <textarea
                  placeholder="Full address where the service is needed (with landmark if any)"
                  value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  rows={3}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label><FiCalendar size={12} style={{ marginRight: 4 }} />Preferred Date *</label>
                  <input type="date" min={today} value={form.scheduledDate} onChange={e => setForm({ ...form, scheduledDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label><FiClock size={12} style={{ marginRight: 4 }} />Preferred Time *</label>
                  <select value={form.scheduledTime} onChange={e => setForm({ ...form, scheduledTime: e.target.value })}>
                    <option value="">Select slot</option>
                    {['08:00 AM','09:00 AM','10:00 AM','11:00 AM','12:00 PM','01:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM','06:00 PM'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Special Instructions <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                <textarea placeholder="Access code, materials preference, etc." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} />
              </div>
              <button className="btn btn-primary btn-lg" style={{ marginTop: 4 }} onClick={() => validateStep1() && setStep(2)}>
                Continue to Payment <FiChevronRight />
              </button>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="card fade-in">
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.1rem' }}>
                <FiCreditCard color="var(--primary)" /> Payment Method
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 22 }}>
                All online payments are processed securely by <strong>Razorpay</strong>.
              </p>

              {PAY_METHODS.map(group => (
                <div key={group.group} style={{ marginBottom: 22 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.09em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>
                    {group.label}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {group.methods.map(m => (
                      <label
                        key={m.id}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12,
                          padding: '14px 16px', borderRadius: 10, cursor: 'pointer',
                          border: `2px solid ${form.paymentMethod === m.id ? 'var(--primary)' : 'var(--border)'}`,
                          background: form.paymentMethod === m.id ? '#eff6ff' : '#fff',
                          transition: 'all 0.15s',
                        }}
                      >
                        <input
                          type="radio" name="pm" value={m.id}
                          checked={form.paymentMethod === m.id}
                          onChange={() => setForm({ ...form, paymentMethod: m.id })}
                          style={{ accentColor: 'var(--primary)', width: 16, height: 16, flexShrink: 0 }}
                        />
                        <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>{m.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{m.label}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 1 }}>{m.sub}</div>
                        </div>
                        {m.id !== 'cash' && (
                          <div style={{ fontSize: '0.68rem', background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: 20, fontWeight: 700, flexShrink: 0 }}>
                            SECURE
                          </div>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              {form.paymentMethod !== 'cash' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#f8fafc', borderRadius: 8, marginBottom: 20, border: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <FiShield size={14} color="var(--success)" />
                  256-bit SSL encryption • PCI-DSS compliant • Powered by Razorpay
                </div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-outline" onClick={() => setStep(1)}>
                  <FiArrowLeft /> Back
                </button>
                <button
                  className="btn btn-accent btn-lg"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={handlePay}
                  disabled={loading}
                >
                  {loading
                    ? 'Processing…'
                    : form.paymentMethod === 'cash'
                    ? `Confirm Booking • ₹${grandTotal.toLocaleString('en-IN')}`
                    : `Pay ₹${grandTotal.toLocaleString('en-IN')}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT – Summary */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 80 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: 16 }}>Order Summary</h3>
            {items.map(item => (
              <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 9, fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)', flex: 1, paddingRight: 8 }}>
                  {item.name}{item.quantity > 1 ? ` ×${item.quantity}` : ''}
                </span>
                <span style={{ fontWeight: 500 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
            <div style={{ borderTop: '1.5px dashed var(--border)', paddingTop: 14, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>GST (18%)</span>
                <span>₹{gst.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', paddingTop: 10, borderTop: '2px solid var(--border)' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
            {form.scheduledDate && (
              <div style={{ marginTop: 14, padding: '10px 12px', background: 'var(--bg)', borderRadius: 8, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4, fontSize: '0.8rem' }}>Scheduled visit</div>
                <div>{new Date(form.scheduledDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
                {form.scheduledTime && <div>{form.scheduledTime}</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
