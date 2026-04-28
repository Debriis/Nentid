import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { getUser, getDocuments } from '../api/nexusApi'

const DOC_ICONS = {
  'Aadhaar':          { icon:'🪪', color:'bg-blue-500/10 border-blue-500/20 text-blue-400' },
  'PAN':              { icon:'📄', color:'bg-amber-500/10 border-amber-500/20 text-amber-400' },
  'Passport':         { icon:'🛂', color:'bg-purple-500/10 border-purple-500/20 text-purple-400' },
  'Driving License':  { icon:'🚗', color:'bg-green-500/10 border-green-500/20 text-green-400' },
  'Voter ID':         { icon:'🗳️', color:'bg-pink-500/10 border-pink-500/20 text-pink-400' },
  'Birth Certificate':{ icon:'📋', color:'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' },
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser]     = useState(JSON.parse(localStorage.getItem('nx_user') || '{}'))
  const [docs, setDocs]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getUser(), getDocuments()])
      .then(([uRes, dRes]) => {
        setUser(uRes.data.user)
        localStorage.setItem('nx_user', JSON.stringify(uRes.data.user))
        setDocs(dRes.data.documents)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—'
  const joinDate = d => d ? new Date(d).toLocaleDateString('en-IN',{month:'long',year:'numeric'}) : ''

  if (loading) return (
    <div className="min-h-screen bg-nx-bg flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-nx-accent/30 border-t-nx-accent rounded-full animate-spin"/>
    </div>
  )

  return (
    <div className="min-h-screen bg-nx-bg">
      <Navbar/>
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">

        {/* ── NexID Identity Card ── */}
        <div className="relative overflow-hidden rounded-3xl p-px"
          style={{background:'linear-gradient(135deg,#00C2FF40,#6C5CE740,#00C2FF20)'}}>
          <div className="relative bg-gradient-to-br from-nx-card via-nx-surface to-nx-card rounded-3xl p-8">
            {/* Background glow */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-nx-accent/10 rounded-full blur-3xl pointer-events-none"/>
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-nx-accent2/10 rounded-full blur-3xl pointer-events-none"/>

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-display font-bold text-nx-accent text-sm tracking-widest uppercase">Nexus Digital ID</span>
                    <span className="px-2 py-0.5 bg-nx-green/15 border border-nx-green/30 text-nx-green text-xs font-mono rounded-full">● Active</span>
                  </div>
                  <h2 className="font-display text-4xl font-bold text-nx-text">{user.name}</h2>
                  <p className="text-nx-muted font-body text-sm mt-1">Member since {joinDate(user.created_at)}</p>
                </div>

                <div className="flex flex-wrap gap-4">
                  <div>
                    <p className="text-nx-muted text-xs font-body uppercase tracking-widest">NexID</p>
                    <p className="font-mono text-2xl font-bold text-nx-accent tracking-wider mt-0.5">{user.nexid}</p>
                  </div>
                  <div className="w-px bg-nx-border hidden sm:block"/>
                  <div>
                    <p className="text-nx-muted text-xs font-body uppercase tracking-widest">Documents</p>
                    <p className="font-display text-2xl font-bold text-nx-text mt-0.5">{docs.length}</p>
                  </div>
                  <div className="w-px bg-nx-border hidden sm:block"/>
                  <div>
                    <p className="text-nx-muted text-xs font-body uppercase tracking-widest">Email</p>
                    <p className="font-body text-sm text-nx-text mt-0.5">{user.email}</p>
                  </div>
                </div>
              </div>

              {/* QR placeholder */}
              <div className="flex-shrink-0 w-24 h-24 bg-nx-accent/10 border border-nx-accent/20 rounded-2xl 
                              flex flex-col items-center justify-center">
                <div className="grid grid-cols-3 gap-0.5">
                  {Array.from({length:9}).map((_,i) => (
                    <div key={i} className={`w-2 h-2 rounded-sm ${Math.random()>0.4?'bg-nx-accent':'bg-transparent'}`}/>
                  ))}
                </div>
                <p className="text-nx-muted text-xs font-mono mt-2">NexQR</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label:'NexID',      value: user.nexid,           color:'text-nx-accent',  mono: true },
            { label:'Phone',      value: user.phone,           color:'text-nx-text' },
            { label:'Documents',  value: `${docs.length} stored`, color:'text-nx-green' },
            { label:'Status',     value: 'Verified',           color:'text-nx-green' },
          ].map(s => (
            <div key={s.label} className="nx-card hover:border-nx-accent/30 transition-colors">
              <p className="text-nx-muted text-xs font-body uppercase tracking-widest mb-2">{s.label}</p>
              <p className={`font-display font-semibold text-sm ${s.color} ${s.mono?'font-mono':''}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Documents Preview ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xl font-bold text-nx-text">Stored Documents</h3>
            <div className="flex gap-2">
              <button onClick={() => navigate('/documents')}
                className="px-4 py-2 text-sm font-body text-nx-muted border border-nx-border rounded-xl hover:text-nx-text hover:border-nx-accent/40 transition-all">
                View All
              </button>
              <button onClick={() => navigate('/add-document')}
                className="px-4 py-2 text-sm font-body text-nx-bg bg-nx-accent rounded-xl hover:brightness-110 transition-all font-medium">
                + Add Document
              </button>
            </div>
          </div>

          {docs.length === 0 ? (
            <div className="nx-card flex flex-col items-center justify-center py-16 text-center">
              <div className="text-5xl mb-4">🗂️</div>
              <p className="font-display font-semibold text-nx-text text-lg">No documents yet</p>
              <p className="text-nx-muted font-body text-sm mt-1 mb-6">Start by adding your Aadhaar or PAN card</p>
              <button onClick={() => navigate('/add-document')}
                className="px-6 py-3 bg-nx-accent/10 border border-nx-accent/30 text-nx-accent font-body rounded-xl hover:bg-nx-accent/15 transition-all">
                Add First Document
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {docs.slice(0,6).map(doc => {
                const meta = DOC_ICONS[doc.document_type] || { icon:'📄', color:'bg-nx-border/50 text-nx-muted' }
                return (
                  <div key={doc.doc_id}
                    className="nx-card hover:border-nx-accent/30 transition-all duration-200 cursor-pointer group"
                    onClick={() => navigate('/documents')}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-xl flex-shrink-0 ${meta.color}`}>
                        {meta.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display font-semibold text-nx-text text-sm">{doc.document_type}</p>
                        <p className="font-mono text-nx-muted text-xs mt-0.5 truncate">{doc.document_number}</p>
                        {doc.expiry_date && (
                          <p className="text-nx-muted text-xs mt-1 font-body">Expires: {fmtDate(doc.expiry_date)}</p>
                        )}
                      </div>
                      <span className="text-nx-muted group-hover:text-nx-accent transition-colors text-lg">→</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
