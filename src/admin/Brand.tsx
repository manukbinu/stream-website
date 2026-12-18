import React from 'react'

/** Stream Holding logo for the admin sign-in screen. The logo is dark, so it sits on a white card. */
export const Logo = () => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: '14px 18px',
      borderRadius: 12,
      background: '#FFFFFF',
      boxShadow: '0 10px 30px -18px rgba(11,31,58,0.6)',
    }}
  >
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/brand/logo.png" alt="Stream Holding" width={207} height={63} style={{ display: 'block' }} />
    <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', color: '#4A5868' }}>ADMIN</span>
  </span>
)

/** Small mark for the admin navigation. */
export const Icon = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/brand/icon.png" alt="Stream Holding" width={28} height={28} style={{ display: 'block', borderRadius: '50%' }} />
)
