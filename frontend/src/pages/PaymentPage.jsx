import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { addPayment, getPayments } from '../api/nexusApi'

export default function PaymentPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ amount: '', description: '' })
  const [payments, setPayments] = useState([])
  const [total, setTotal] = useState('0.00')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [filter, setFilter] = useState('all')

  const user = JSON.parse(localStorage.getItem('nexus_user') || '{}')

  const fetchPayments = async () => {
    try {
      const { data } = await getPayments(user.nexus_id)
      setPayments(data.payments)
      setTotal(data.total)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!user.nexus_id) { navigate('/login'); return }
    fetchPayments()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.amount || !form.description) return setError('Amount and description are required')
    if (isNaN(form.amount) || parseFloat(form.amount) <= 0) return setError('Enter a valid positive amount')

    setSubmitting(true)
    try {
      const { data } = await addPayment(form)
      setSuccess(`Payment ${data.payment_id} recorded successfully!`)
      setForm({ amount: '', description: '' })
      fetchPayments()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record payment')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  const formatAmount = (a) => parseFloat(a).toLocaleString('en-US', { style: 'currency', currency: 'USD' })

  const getFilteredPayments = () => {
    const now = new Date()
    if (filter === 'today') return payments.filter(p => new Date(p.date).toDateString() === now.toDateString())
    if (filter === 'week') {
      const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)
      return payments.filter(p => new Date(p.date) >= weekAgo)
    }
    return payments
  }

  const filtered = getFilteredPayments()

  return (
    <div className="min-h-screen bg-nexus-bg">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-10 animate-fade-in">
        {/* Header */}
        <div className="mb-10">
          <h1 className="font-display text-4xl font-bold text-nexus-text">Payments</h1>
          <p className="text-nexus-muted font-body mt-1">Manage and track your transactions</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Add Payment Form */}
          <div className="lg:col-span-2">
            <div className="nexus-card space-y-5 sticky top-24">
              <div>
                <h2 className="font-display text-lg font-semibold text-nexus-text">New Payment</h2>
                <p className="text-nexus-muted text-xs font-body mt-1">Linked to {user.nexus_id}</p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm font-body">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl text-sm font-body">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="nexus-label">Amount (USD)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-nexus-muted font-body">$</span>
                    <input
                      type="number" name="amount" value={form.amount} step="0.01" min="0.01"
                      onChange={e => { setForm({ ...form, amount: e.target.value }); setError(''); setSuccess('') }}
                      placeholder="0.00"
                      className="nexus-input pl-8"
                    />
                  </div>
                </div>

                <div>
                  <label className="nexus-label">Description</label>
                  <textarea
                    name="description" value={form.description} rows={3}
                    onChange={e => { setForm({ ...form, description: e.target.value }); setError(''); setSuccess('') }}
                    placeholder="What is this payment for?"
                    className="nexus-input resize-none"
                  />
                </div>

                <button type="submit" disabled={submitting} className="nexus-btn-primary">
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Processing...
                    </span>
                  ) : 'Record Payment'}
                </button>
              </form>

              {/* Summary box */}
              <div className="bg-nexus-bg border border-nexus-border rounded-xl p-4 space-y-3">
                <p className="text-nexus-muted text-xs font-body uppercase tracking-widest">Summary</p>
                <div className="flex justify-between items-center">
                  <span className="text-nexus-muted font-body text-sm">Total Payments</span>
                  <span className="text-nexus-text font-display font-semibold">{payments.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-nexus-muted font-body text-sm">Total Amount</span>
                  <span className="text-nexus-accent font-display font-bold text-lg">${total}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment History */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="font-display text-lg font-semibold text-nexus-text">Transaction History</h2>
              {/* Filter tabs */}
              <div className="flex bg-nexus-card border border-nexus-border rounded-xl p-1 gap-1">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'week', label: 'This Week' },
                  { key: 'today', label: 'Today' },
                ].map(f => (
                  <button key={f.key} onClick={() => setFilter(f.key)}
                    className={`px-3 py-1.5 text-xs font-body rounded-lg transition-all ${
                      filter === f.key
                        ? 'bg-nexus-accent text-nexus-bg font-medium'
                        : 'text-nexus-muted hover:text-nexus-text'
                    }`}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="nexus-card flex items-center justify-center py-16">
                <div className="w-8 h-8 border-2 border-nexus-accent/30 border-t-nexus-accent rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="nexus-card flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-nexus-border/20 rounded-2xl flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-nexus-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                  </svg>
                </div>
                <p className="text-nexus-muted font-body">No transactions found</p>
                <p className="text-nexus-muted/60 font-body text-sm mt-1">
                  {filter !== 'all' ? 'Try changing the filter' : 'Add your first payment above'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((p, i) => (
                  <div key={p.payment_id}
                    style={{ animationDelay: `${i * 50}ms` }}
                    className="nexus-card flex items-center gap-4 hover:border-nexus-accent/30 transition-all duration-200 animate-slide-up group p-4">
                    {/* Icon */}
                    <div className="w-11 h-11 bg-nexus-accent/10 border border-nexus-accent/20 rounded-xl 
                                    flex items-center justify-center flex-shrink-0 group-hover:bg-nexus-accent/15 transition-colors">
                      <svg className="w-5 h-5 text-nexus-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12"/>
                      </svg>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="text-nexus-text font-body font-medium truncate">{p.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-nexus-muted text-xs">{p.payment_id}</span>
                        <span className="text-nexus-border">·</span>
                        <span className="text-nexus-muted text-xs font-body">{formatDate(p.date)}</span>
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-nexus-text font-display font-bold">{formatAmount(p.amount)}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-green-500/10 border border-green-500/20 
                                       text-green-400 text-xs font-body rounded-full">
                        Completed
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
