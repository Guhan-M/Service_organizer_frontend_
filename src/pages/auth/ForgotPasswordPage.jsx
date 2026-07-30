import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { FiMail, FiLock, FiArrowLeft, FiCheckCircle, FiShield, FiEye, FiEyeOff } from 'react-icons/fi'

const STEPS = ['Email', 'Verify OTP', 'New Password']

export default function ForgotPasswordPage() {
  const navigate   = useNavigate()
  const [step,     setStep]     = useState(1)
  const [email,    setEmail]    = useState('')
  const [otp,      setOtp]      = useState(['', '', '', '', '', ''])
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [success,  setSuccess]  = useState(false)

  // OTP box refs
  const otpRefs = Array.from({ length: 6 }, () => null)

  const handleOtpChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]
    next[idx] = val.slice(-1)
    setOtp(next)
    if (val && idx < 5) otpRefs[idx + 1]?.focus()
  }

  const handleOtpKey = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) otpRefs[idx - 1]?.focus()
  }

  const handleOtpPaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('')
    const next = [...otp]
    pasted.forEach((d, i) => { next[i] = d })
    setOtp(next)
    otpRefs[Math.min(pasted.length, 5)]?.focus()
  }

  // STEP 1 – Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault()
    if (!email) { toast.error('Please enter your email'); return }
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      toast.success('OTP sent to your email!')
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    } finally { setLoading(false) }
  }

  // STEP 2 – Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    const otpStr = otp.join('')
    if (otpStr.length !== 6) { toast.error('Please enter the complete 6-digit OTP'); return }
    setLoading(true)
    try {
      await api.post('/auth/verify-otp', { email, otp: otpStr })
      toast.success('OTP verified!')
      setStep(3)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP')
    } finally { setLoading(false) }
  }

  // STEP 3 – Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (password.length < 6)  { toast.error('Password must be at least 6 characters'); return }
    if (password !== confirm)  { toast.error('Passwords do not match'); return }
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { email, otp: otp.join(''), newPassword: password })
      setSuccess(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed')
    } finally { setLoading(false) }
  }

  const resendOtp = async () => {
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      toast.success('New OTP sent!')
      setOtp(['', '', '', '', '', ''])
    } catch { toast.error('Failed to resend') }
    finally { setLoading(false) }
  }

  // ── Success Screen ────────────────────────────────────────────────────────
  if (success) return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a3460 0%, #0f4c81 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '48px 40px', maxWidth: 420, width: '100%', textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <FiCheckCircle size={36} color="#16a34a" />
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', marginBottom: 10 }}>Password Reset!</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 28, lineHeight: 1.6 }}>
          Your password has been reset successfully. You can now log in with your new password.
        </p>
        <button className="btn btn-primary btn-block btn-lg" onClick={() => navigate('/login')}>
          Go to Login
        </button>
      </div>
    </div>
  )

  // ── Main Card ─────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a3460 0%, #0f4c81 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '40px', maxWidth: 440, width: '100%' }}>

        {/* Back to login */}
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 24 }}>
          <FiArrowLeft size={14} /> Back to Login
        </Link>

        {/* Brand */}
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)', marginBottom: 6 }}>
          Service<span style={{ color: 'var(--accent)' }}>Hub</span>
        </div>

        {/* Step title */}
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 4 }}>
          {step === 1 ? 'Forgot Password?' : step === 2 ? 'Enter OTP' : 'Set New Password'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 24 }}>
          {step === 1 && "Enter your registered email and we'll send you a 6-digit OTP."}
          {step === 2 && `Check your inbox at ${email} for the 6-digit OTP.`}
          {step === 3 && 'Choose a strong new password for your account.'}
        </p>

        {/* Step progress dots */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                background: step > i + 1 ? 'var(--success)' : step === i + 1 ? 'var(--primary)' : 'var(--border)',
                color: step >= i + 1 ? '#fff' : 'var(--text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 700, transition: 'all 0.3s',
              }}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: '0.72rem', color: step === i + 1 ? 'var(--primary)' : 'var(--text-muted)', fontWeight: step === i + 1 ? 700 : 400 }}>
                {s}
              </span>
              {i < 2 && <div style={{ flex: 1, height: 2, background: step > i + 1 ? 'var(--success)' : 'var(--border)', transition: 'background 0.3s' }} />}
            </div>
          ))}
        </div>

        {/* ── STEP 1: Email ── */}
        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label>Registered Email Address</label>
              <div style={{ position: 'relative' }}>
                <FiMail style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{ paddingLeft: 38 }}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? 'Sending OTP…' : 'Send OTP →'}
            </button>
          </form>
        )}

        {/* ── STEP 2: OTP ── */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: 12 }}>
                Enter 6-digit OTP
              </label>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={el => otpRefs[idx] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(e.target.value, idx)}
                    onKeyDown={e => handleOtpKey(e, idx)}
                    onPaste={idx === 0 ? handleOtpPaste : undefined}
                    style={{
                      width: 46, height: 54, textAlign: 'center',
                      fontSize: '1.4rem', fontWeight: 800, fontFamily: 'monospace',
                      border: `2px solid ${digit ? 'var(--primary)' : 'var(--border)'}`,
                      borderRadius: 10, outline: 'none', background: digit ? '#eff6ff' : '#fff',
                      transition: 'all 0.15s', color: 'var(--primary-dark)',
                    }}
                  />
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: 12, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Didn't receive it?{' '}
                <button type="button" onClick={resendOtp} disabled={loading} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
                  Resend OTP
                </button>
              </div>
            </div>

            <div style={{ background: '#fef3c7', borderRadius: 8, padding: '10px 14px', marginBottom: 18, fontSize: '0.8rem', color: '#92400e', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiShield size={14} /> OTP is valid for <strong>10 minutes</strong>
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading || otp.join('').length !== 6}>
              {loading ? 'Verifying…' : 'Verify OTP →'}
            </button>
          </form>
        )}

        {/* ── STEP 3: New Password ── */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label>New Password</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  style={{ paddingLeft: 38, paddingRight: 38 }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  {showPw ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Re-enter your new password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  required
                  style={{ paddingLeft: 38 }}
                />
              </div>
            </div>

            {/* Strength indicators */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 18 }}>
              {[password.length >= 6, /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].map((met, i) => (
                <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: met ? (i < 2 ? 'var(--warning)' : 'var(--success)') : 'var(--border)', transition: 'background 0.3s' }} />
              ))}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 18 }}>
              {['At least 6 chars', 'Uppercase letter', 'Number', 'Special character'].map((hint, i) => {
                const met = [password.length >= 6, /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)][i]
                return <span key={hint} style={{ marginRight: 10, color: met ? 'var(--success)' : 'var(--text-muted)' }}>{met ? '✓' : '○'} {hint}</span>
              })}
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? 'Resetting Password…' : 'Reset Password ✓'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
