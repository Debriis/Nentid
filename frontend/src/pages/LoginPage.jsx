import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../api/nexusApi'

export default function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm]   = useState({ email:'', password:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const ch = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const submit = async e => {
    e.preventDefault()
    if (!form.email || !form.password) return setError('Both fields are required')
    setLoading(true)
    try {
      const { data } = await loginUser(form)
      localStorage.setItem('nx_token', data.token)
      localStorage.setItem('nx_user',  JSON.stringify(data.user))
      navigate('/dashboard')
    } catch (err) { setError(err.response?.data?.error || 'Login failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-nx-bg flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-nx-accent/8 via-transparent to-nx-accent2/8"/>
        <div className="absolute inset-0 opacity-[0.04]"
          style={{backgroundImage:'linear-gradient(#00C2FF 1px,transparent 1px),linear-gradient(90deg,#00C2FF 1px,transparent 1px)',backgroundSize:'48px 48px'}}/>

        <div className="relative z-10 text-center space-y-8 max-w-sm">
          {/* Animated ID card */}
          <div className="mx-auto w-72 bg-gradient-to-br from-nx-card to-nx-surface border border-nx-accent/30 rounded-3xl p-6 shadow-2xl shadow-nx-accent/10"
            style={{animation:'float 5s ease-in-out infinite'}}>
            <div className="flex items-center justify-between mb-6">
              <span className="font-display font-bold text-nx-accent text-xl">NEXUS</span>
              <span className="text-nx-muted text-xs font-body uppercase tracking-widest">Digital ID</span>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-nx-muted text-xs font-body uppercase tracking-widest">NexID</p>
                <p className="font-mono text-nx-accent font-bold text-xl mt-0.5">NX-2026-48392</p>
              </div>
              <div className="h-px bg-nx-border"/>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-nx-muted text-xs font-body">Name</p>
                  <p className="text-nx-text text-sm font-display font-semibold">Ayush Kumar</p>
                </div>
                <div>
                  <p className="text-nx-muted text-xs font-body">Docs</p>
                  <p className="text-nx-green text-sm font-display font-semibold">4 stored</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl font-bold text-nx-text leading-tight">
              Your Digital<br/>
              <span className="text-nx-accent">Identity Vault</span>
            </h2>
            <p className="text-nx-muted font-body text-sm mt-3 leading-relaxed">
              Store Aadhaar, PAN, Passport, Driving License and more — all linked to your unique NexID.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {['Aadhaar','PAN','Passport','Driving License','Voter ID'].map(doc => (
              <span key={doc} className="px-3 py-1 bg-nx-accent/8 border border-nx-accent/20 text-nx-accent text-xs font-body rounded-full">
                {doc}
              </span>
            ))}
          </div>
        </div>

        <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}`}</style>
      </div>

      {/* Right login form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-nx-accent/15 border border-nx-accent/30 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="font-mono text-nx-accent font-bold text-xl">N</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-nx-text">Welcome Back</h1>
            <p className="text-nx-muted font-body text-sm mt-1">Sign in to access your NexID</p>
          </div>

          <div className="nx-card space-y-5">
            {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm">{error}</div>}

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="nx-label">Email Address</label>
                <input type="email" name="email" value={form.email} onChange={ch}
                  placeholder="your@email.com" className="nx-input"/>
              </div>
              <div>
                <label className="nx-label">Password</label>
                <input type="password" name="password" value={form.password} onChange={ch}
                  placeholder="Your password" className="nx-input"/>
              </div>
              <button type="submit" disabled={loading} className="nx-btn mt-2">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-nx-muted text-sm font-body">
              New user?{' '}
              <Link to="/register" className="text-nx-accent hover:underline">Create account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
