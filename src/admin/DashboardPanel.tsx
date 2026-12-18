import React from 'react'
import Link from 'next/link'
import type { Payload } from 'payload'

const card: React.CSSProperties = {
  background: 'var(--theme-elevation-0)',
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 12,
  padding: '18px 20px',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
}
const title: React.CSSProperties = { margin: 0, fontSize: 16, fontWeight: 600 }
const quiet: React.CSSProperties = { margin: 0, fontSize: 14, color: 'var(--theme-elevation-600)' }
const link: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  minHeight: 44,
  padding: '0 14px',
  borderRadius: 8,
  background: 'var(--theme-elevation-50)',
  color: 'var(--theme-text)',
  textDecoration: 'none',
  fontSize: 15,
  fontWeight: 500,
}
const chip = (warn: boolean): React.CSSProperties => ({
  alignSelf: 'flex-start',
  padding: '3px 10px',
  borderRadius: 12,
  fontSize: 13,
  fontWeight: 600,
  background: warn ? '#FBEFD9' : '#E3F0FC',
  color: warn ? '#7A4B00' : '#0F4C8A',
})

/** Shown above the admin dashboard: what needs attention and the everyday shortcuts. */
export const DashboardPanel = async ({ payload }: { payload: Payload }) => {
  const [hero, newMessages] = await Promise.all([
    payload.findGlobal({ slug: 'hero', depth: 0, draft: true, overrideAccess: true }),
    payload.count({ collection: 'messages', where: { status: { equals: 'new' } }, overrideAccess: true }),
  ])
  const heroDraft = hero?._status === 'draft'
  const site = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '') || '/'

  return (
    <section
      aria-label="Overview"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 32 }}
    >
      <div style={card}>
        <h2 style={title}>Home hero</h2>
        <span style={chip(heroDraft)}>{heroDraft ? 'Unpublished changes' : 'Live'}</span>
        <p style={quiet}>
          {heroDraft ? 'Your latest changes are saved as a draft. Open the hero and press Publish.' : 'Visitors see the latest version.'}
        </p>
        <Link style={link} href="/admin/globals/hero">
          Edit the hero <span aria-hidden="true">›</span>
        </Link>
      </div>
      <div style={card}>
        <h2 style={title}>Inbox</h2>
        <span style={chip(newMessages.totalDocs > 0)}>
          {newMessages.totalDocs} new message{newMessages.totalDocs === 1 ? '' : 's'}
        </span>
        <p style={quiet}>Messages from the website contact form.</p>
        <Link style={link} href="/admin/collections/messages">
          Open the inbox <span aria-hidden="true">›</span>
        </Link>
      </div>
      <div style={card}>
        <h2 style={title}>Quick edits</h2>
        <Link style={link} href="/admin/collections/media/create">
          Upload a photo or video <span aria-hidden="true">›</span>
        </Link>
        <Link style={link} href="/admin/collections/offices">
          Update an office <span aria-hidden="true">›</span>
        </Link>
        <a style={link} href={site} target="_blank" rel="noreferrer">
          View the live site <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  )
}
