import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { getDocuments, deleteDocument } from '../api/nexusApi'

const DOC_META = {
  'Aadhaar':          { icon:'🪪', color:'border-blue-500/25 bg-blue-500/5',   badge:'bg-blue-500/15 border-blue-500/30 text-blue-400' },
  'PAN':              { icon:'📄', color:'border-amber-500/25 bg-amber-500/5', badge:'bg-amber-500/15 border-amber-500/30 text-amber-400' },
  'Passport':         { icon:'🛂', color:'border-purple-500/25 bg-purple-500/5', badge:'bg-purple-500/15 border-purple-500/30 text-purple-400' },
  'Driving License':  { icon:'🚗', color:'border-green-500/25 bg-green-500/5',  badge:'bg-green-500/15 border-green-500/30 text-green-400' },
  'Voter ID':         { icon:'🗳️', color:'border-pink-500/25 bg-pink-500/5',    badge:'bg-pink-500/15 border-pink-500/30 text-pink-400' },
  'Birth Certificate':{ icon:'📋', color:'border-cyan-500/25 bg-cyan-500/5',    badge:'bg-cyan-500/15 border-cyan-500/30 text-cyan-400' },
}

function ConfirmModal({ docType, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="nx-card w-full max-w-sm space-y-5 animate-fade-in" style={{animation:'slideUp .2s ease-out'}}>
        <div className="w-12 h-12 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto">
          <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          </svg>
        </div>
        <div className="text-center">
          <h3 className="font-display font-bold text-nx-text">Delete Document?</h3>
          <p className="text-nx-muted font-body text-sm mt-1">
            This will permanently delete your <span className="text-nx-text">{docType}</span> and any uploaded files.
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 border border-nx-border text-nx-muted rounded-xl hover:text-nx-text hover:border-nx-accent/30 transition-all font-body text-sm">
            Cancel
          </button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 bg-red-500/90 text-white rounded-xl hover:bg-red-500 transition-all font-body text-sm font-medium">
            Delete
          </button>
        </div>
      </div>
      <style>{`@keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  )
}

export default function ViewDocuments() {
  const navigate = useNavigate()
  const [docs, setDocs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('All')
  const [deleting, setDeleting] = useState(null)   // doc to confirm delete
  const [viewFile, setViewFile] = useState(null)   // file url to preview

  const load = () => {
    setLoading(true)
    getDocuments()
      .then(r => setDocs(r.data.documents))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const confirmDelete = async () => {
    try {
      await deleteDocument(deleting.doc_id)
      setDeleting(null)
      load()
    } catch (err) { console.error(err) }
  }

  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—'

  const types   = ['All', ...new Set(docs.map(d => d.document_type))]
  const filtered = filter === 'All' ? docs : docs.filter(d => d.document_type === filter)

  return (
    <div className="min-h-screen bg-nx-bg">
      <Navbar/>

      {deleting && <ConfirmModal docType={deleting.document_type} onConfirm={confirmDelete} onCancel={() => setDeleting(null)}/>}
      {viewFile && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setViewFile(null)}>
          <div className="max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <div className="flex justify-end mb-2">
              <button onClick={() => setViewFile(null)} className="text-white/70 hover:text-white font-body text-sm px-3 py-1 bg-white/10 rounded-lg">✕ Close</button>
            </div>
            {viewFile.endsWith('.pdf')
              ? <iframe src={viewFile} className="w-full h-[70vh] rounded-xl border border-white/10"/>
              : <img src={viewFile} alt="document" className="w-full max-h-[70vh] object-contain rounded-xl"/>
            }
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-nx-text">My Documents</h1>
            <p className="text-nx-muted font-body text-sm mt-1">{docs.length} document{docs.length !== 1 ? 's' : ''} stored</p>
          </div>
          <button onClick={() => navigate('/add-document')}
            className="px-5 py-2.5 bg-nx-accent text-nx-bg font-display font-semibold text-sm rounded-xl hover:brightness-110 transition-all">
            + Add Document
          </button>
        </div>

        {/* Filter tabs */}
        {docs.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-6">
            {types.map(t => (
              <button key={t} onClick={() => setFilter(t)}
                className={`px-4 py-2 text-sm font-body rounded-xl border transition-all ${
                  filter === t
                    ? 'border-nx-accent bg-nx-accent/10 text-nx-accent'
                    : 'border-nx-border text-nx-muted hover:text-nx-text hover:border-nx-accent/30'
                }`}>
                {t} {t !== 'All' && <span className="ml-1 opacity-60">{docs.filter(d=>d.document_type===t).length}</span>}
              </button>
            ))}
          </div>
        )}

        {/* Documents grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-nx-accent/30 border-t-nx-accent rounded-full animate-spin"/>
          </div>
        ) : filtered.length === 0 ? (
          <div className="nx-card flex flex-col items-center py-20 text-center">
            <div className="text-5xl mb-4">🗂️</div>
            <p className="font-display font-semibold text-nx-text text-lg">No documents found</p>
            <p className="text-nx-muted font-body text-sm mt-1 mb-6">
              {filter === 'All' ? 'Start by adding your first document' : `No ${filter} documents added yet`}
            </p>
            <button onClick={() => navigate('/add-document')}
              className="px-6 py-2.5 bg-nx-accent/10 border border-nx-accent/30 text-nx-accent font-body rounded-xl hover:bg-nx-accent/15 transition-all text-sm">
              + Add Document
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map(doc => {
              const meta = DOC_META[doc.document_type] || { icon:'📄', color:'border-nx-border', badge:'bg-nx-border/30 border-nx-border text-nx-muted' }
              const isExpired = doc.expiry_date && new Date(doc.expiry_date) < new Date()
              const expiresSOon = doc.expiry_date && !isExpired &&
                (new Date(doc.expiry_date) - new Date()) < 90 * 24 * 60 * 60 * 1000

              return (
                <div key={doc.doc_id} className={`border rounded-2xl p-5 transition-all duration-200 hover:shadow-lg hover:shadow-nx-accent/5 ${meta.color}`}>
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{meta.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-bold text-nx-text">{doc.document_type}</h3>
                          {isExpired && <span className="nx-badge bg-red-500/15 border border-red-500/30 text-red-400">Expired</span>}
                          {expiresSOon && !isExpired && <span className="nx-badge bg-amber-500/15 border border-amber-500/30 text-amber-400">Expiring Soon</span>}
                        </div>
                        <p className="font-mono text-nx-muted text-sm mt-0.5 tracking-wider">{doc.document_number}</p>
                      </div>
                    </div>
                    <span className={`nx-badge border ${meta.badge}`}>{doc.document_type.split(' ')[0]}</span>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-3 mt-4 p-3 bg-black/20 rounded-xl">
                    <div>
                      <p className="text-nx-muted text-xs font-body uppercase tracking-wider">Issue Date</p>
                      <p className="text-nx-text text-sm font-body mt-0.5">{fmtDate(doc.issue_date)}</p>
                    </div>
                    <div>
                      <p className="text-nx-muted text-xs font-body uppercase tracking-wider">Expiry Date</p>
                      <p className={`text-sm font-body mt-0.5 ${isExpired?'text-red-400':expiresSOon?'text-amber-400':'text-nx-text'}`}>
                        {fmtDate(doc.expiry_date)}
                      </p>
                    </div>
                  </div>

                  {/* Doc ID + added */}
                  <div className="flex items-center justify-between mt-3">
                    <p className="font-mono text-nx-border text-xs">{doc.doc_id}</p>
                    <p className="text-nx-muted text-xs font-body">Added {fmtDate(doc.created_at)}</p>
                  </div>

                  {/* Files */}
                  {doc.files && doc.files.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {doc.files.map(f => (
                        <button key={f.file_id} onClick={() => setViewFile(f.file_url)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-nx-accent/10 border border-nx-accent/20 
                                     text-nx-accent text-xs font-body rounded-lg hover:bg-nx-accent/15 transition-all">
                          <span>📎</span>
                          View File
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                    <button onClick={() => navigate('/add-document')}
                      className="flex-1 px-3 py-2 text-xs font-body text-nx-muted border border-nx-border rounded-xl hover:text-nx-text hover:border-nx-accent/30 transition-all">
                      Update
                    </button>
                    <button onClick={() => setDeleting(doc)}
                      className="flex-1 px-3 py-2 text-xs font-body text-red-400/70 border border-red-500/20 rounded-xl hover:text-red-400 hover:border-red-500/40 transition-all">
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
