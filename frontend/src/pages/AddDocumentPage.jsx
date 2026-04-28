import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { addDocument } from '../api/nexusApi'

const DOC_TYPES = ['Aadhaar','PAN','Passport','Driving License','Voter ID','Birth Certificate']

export default function AddDocumentPage() {
  const navigate = useNavigate()
  const [form, setForm]     = useState({ document_type:'Aadhaar', document_number:'', issue_date:'', expiry_date:'' })
  const [file, setFile]     = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError]   = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const ch = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const onFile = e => {
    const f = e.target.files[0]
    if (!f) return
    if (f.size > 5*1024*1024) return setError('File size must be under 5 MB')
    setFile(f)
    if (f.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = ev => setPreview(ev.target.result)
      reader.readAsDataURL(f)
    } else { setPreview('pdf') }
  }

  const submit = async e => {
    e.preventDefault()
    if (!form.document_number.trim()) return setError('Document number is required')
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k,v]) => v && fd.append(k,v))
      if (file) fd.append('file', file)
      await addDocument(fd)
      setSuccess('Document added successfully!')
      setTimeout(() => navigate('/documents'), 1500)
    } catch (err) { setError(err.response?.data?.error || 'Failed to add document') }
    finally { setLoading(false) }
  }

  // Placeholder hints per doc type
  const hints = {
    'Aadhaar':'XXXX XXXX XXXX', 'PAN':'ABCDE1234F',
    'Passport':'A1234567', 'Driving License':'DL-XXXXXXXXXX',
    'Voter ID':'ABC1234567', 'Birth Certificate':'BC/XXXX/XXXXXX'
  }

  return (
    <div className="min-h-screen bg-nx-bg">
      <Navbar/>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <div className="mb-8">
          <button onClick={() => navigate('/documents')}
            className="flex items-center gap-2 text-nx-muted hover:text-nx-text font-body text-sm transition-colors mb-4">
            ← Back to Documents
          </button>
          <h1 className="font-display text-3xl font-bold text-nx-text">Add Document</h1>
          <p className="text-nx-muted font-body text-sm mt-1">Securely store your government ID with your NexID</p>
        </div>

        <div className="nx-card space-y-6">
          {error   && <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm">{error}</div>}
          {success && <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl text-sm">{success}</div>}

          <form onSubmit={submit} className="space-y-5">

            {/* Document type selector */}
            <div>
              <label className="nx-label">Document Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DOC_TYPES.map(t => (
                  <button type="button" key={t} onClick={() => setForm({...form, document_type:t})}
                    className={`px-3 py-2.5 rounded-xl border text-sm font-body transition-all text-left ${
                      form.document_type === t
                        ? 'border-nx-accent bg-nx-accent/10 text-nx-accent'
                        : 'border-nx-border text-nx-muted hover:border-nx-accent/40 hover:text-nx-text'
                    }`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Document number */}
            <div>
              <label className="nx-label">Document Number</label>
              <input type="text" name="document_number" value={form.document_number} onChange={ch}
                placeholder={hints[form.document_type] || 'Enter document number'}
                className="nx-input font-mono uppercase tracking-wider"/>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="nx-label">Issue Date <span className="text-nx-border">(optional)</span></label>
                <input type="date" name="issue_date" value={form.issue_date} onChange={ch} className="nx-input"/>
              </div>
              <div>
                <label className="nx-label">Expiry Date <span className="text-nx-border">(optional)</span></label>
                <input type="date" name="expiry_date" value={form.expiry_date} onChange={ch} className="nx-input"/>
              </div>
            </div>

            {/* File upload */}
            <div>
              <label className="nx-label">Upload Document <span className="text-nx-border">(JPG, PNG, PDF — max 5 MB)</span></label>
              <label className="block cursor-pointer">
                <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={onFile} className="hidden"/>
                {preview ? (
                  <div className="border border-nx-accent/40 rounded-xl overflow-hidden">
                    {preview === 'pdf' ? (
                      <div className="flex items-center gap-3 p-4 bg-nx-accent/5">
                        <span className="text-3xl">📄</span>
                        <div>
                          <p className="text-nx-text font-body text-sm font-medium">{file.name}</p>
                          <p className="text-nx-muted text-xs">{(file.size/1024).toFixed(0)} KB · PDF</p>
                        </div>
                        <span className="ml-auto text-nx-muted text-sm font-body hover:text-nx-accent">Change</span>
                      </div>
                    ) : (
                      <div className="relative">
                        <img src={preview} alt="preview" className="w-full max-h-48 object-cover"/>
                        <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                          <span className="text-white font-body text-sm">Click to change</span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-nx-border rounded-xl p-8 text-center hover:border-nx-accent/50 hover:bg-nx-accent/3 transition-all">
                    <div className="text-3xl mb-2">📎</div>
                    <p className="text-nx-muted font-body text-sm">Click to upload document</p>
                    <p className="text-nx-border text-xs mt-1">JPG, PNG or PDF up to 5MB</p>
                  </div>
                )}
              </label>
            </div>

            <button type="submit" disabled={loading} className="nx-btn">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Saving document...
                </span>
              ) : 'Save Document'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
