import React from 'react'

export default function NexusLogo({ size = 'md' }) {
  const sizes = {
    sm: { icon: 32, text: 'text-lg' },
    md: { icon: 44, text: 'text-2xl' },
    lg: { icon: 56, text: 'text-3xl' },
  }
  const s = sizes[size]

  return (
    <div className="flex items-center gap-3">
      <div style={{ width: s.icon, height: s.icon }} className="relative flex-shrink-0">
        <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="44" height="44" rx="12" fill="#00D4FF" fillOpacity="0.12"/>
          <rect width="44" height="44" rx="12" stroke="#00D4FF" strokeWidth="1" strokeOpacity="0.4"/>
          {/* Hexagon node pattern */}
          <circle cx="22" cy="22" r="5" fill="#00D4FF"/>
          <circle cx="22" cy="10" r="2.5" fill="#7B61FF"/>
          <circle cx="22" cy="34" r="2.5" fill="#7B61FF"/>
          <circle cx="10" cy="16" r="2.5" fill="#7B61FF"/>
          <circle cx="34" cy="16" r="2.5" fill="#7B61FF"/>
          <circle cx="10" cy="28" r="2.5" fill="#7B61FF"/>
          <circle cx="34" cy="28" r="2.5" fill="#7B61FF"/>
          {/* Connection lines */}
          <line x1="22" y1="17" x2="22" y2="12" stroke="#00D4FF" strokeWidth="1" strokeOpacity="0.5"/>
          <line x1="22" y1="27" x2="22" y2="32" stroke="#00D4FF" strokeWidth="1" strokeOpacity="0.5"/>
          <line x1="17.7" y1="19.5" x2="12.5" y2="17.5" stroke="#00D4FF" strokeWidth="1" strokeOpacity="0.5"/>
          <line x1="26.3" y1="19.5" x2="31.5" y2="17.5" stroke="#00D4FF" strokeWidth="1" strokeOpacity="0.5"/>
          <line x1="17.7" y1="24.5" x2="12.5" y2="26.5" stroke="#00D4FF" strokeWidth="1" strokeOpacity="0.5"/>
          <line x1="26.3" y1="24.5" x2="31.5" y2="26.5" stroke="#00D4FF" strokeWidth="1" strokeOpacity="0.5"/>
        </svg>
      </div>
      <div>
        <h1 className={`font-display font-bold text-nexus-text leading-none ${s.text}`}>NEXUS</h1>
        <p className="text-nexus-muted text-xs font-body tracking-widest uppercase mt-0.5">One ID for Everything</p>
      </div>
    </div>
  )
}
