import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../api/nexusApi'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm]       = useState({ name:'', email:'', phone:'', password:'', confirm:'' })
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)

  const ch = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const submit = async e => {
    e.preventDefault()
    if (!form.name||!form.email||!form.phone||!form.password) return setError('All fields are required')
    if (form.password !== form.confirm) return setError('Passwords do not match')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    setLoading(true)
    try {
      const { data } = await registerUser({ name:form.name, email:form.email, phone:form.phone, password:form.password })
      setSuccess(data)
    } catch (err) { setError(err.response?.data?.error || 'Registration failed') }
    finally { setLoading(false) }
  }

  if (success) return (
    <div className="min-h-screen bg-nx-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Success card */}
        <div className="nx-card text-center space-y-6">
          <div className="w-16 h-16 bg-nx-green/10 border border-nx-green/30 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-nx-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-nx-text">Account Created!</h2>
            <p className="text-nx-muted text-sm mt-1 font-body">Your NexID has been generated</p>
          </div>

          {/* NexID card */}
          <div className="bg-gradient-to-br from-nx-accent/10 to-nx-accent2/10 border border-nx-accent/30 rounded-2xl p-6">
            <p className="text-nx-muted text-xs font-body uppercase tracking-widest mb-3">Your NexID</p>
            <p className="font-mono text-3xl font-bold text-nx-accent tracking-widest">{success.nexid}</p>
            <p className="text-nx-muted text-xs mt-3 font-body">
              This is your permanent digital identity. Keep it safe.
            </p>
          </div>

          <button onClick={() => navigate('/login')} className="nx-btn">Continue to Login</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-nx-bg flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-nx-accent2/8 rounded-full blur-3xl"/>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-nx-accent/8 rounded-full blur-3xl"/>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-nx-accent/15 border border-nx-accent/30 rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="font-mono text-nx-accent font-bold text-xl">N</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-nx-text">Create Account</h1>
          <p className="text-nx-muted font-body text-sm mt-1">Get your unique NexID</p>
        </div>

        <div className="nx-card space-y-5">
          {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm">{error}</div>}

          <form onSubmit={submit} className="space-y-4">
            {[
              { name:'name',     label:'Full Name',    type:'text',     ph:'Ayush Kumar' },
              { name:'email',    label:'Email',         type:'email',    ph:'ayush@email.com' },
              { name:'phone',    label:'Phone',         type:'tel',      ph:'+91 98765 43210' },
              { name:'password', label:'Password',      type:'password', ph:'Min 6 characters' },
              { name:'confirm',  label:'Confirm Password', type:'password', ph:'Repeat password' },
            ].map(f => (
              <div key={f.name}>
                <label className="nx-label">{f.label}</label>
                <input type={f.type} name={f.name} value={form[f.name]}
                  onChange={ch} placeholder={f.ph} className="nx-input"/>
              </div>
            ))}
            <button type="submit" disabled={loading} className="nx-btn mt-2">
              {loading ? 'Creating account...' : 'Register & Get NexID'}
            </button>
          </form>

          <p className="text-center text-nx-muted text-sm font-body">
            Already have an account?{' '}
            <Link to="/login" className="text-nx-accent hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
