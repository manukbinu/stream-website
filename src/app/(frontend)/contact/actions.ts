'use server'

import { headers } from 'next/headers'

import { getClient } from '@/lib/data'
import { checkContact, type ContactState } from '@/lib/contact'

/** At most this many messages from one address in the window below. */
const LIMIT = 5
const WINDOW_MS = 10 * 60 * 1000
const recent = new Map<string, number[]>()

const allow = (key: string) => {
  const now = Date.now()
  const times = (recent.get(key) ?? []).filter((t) => now - t < WINDOW_MS)
  if (times.length >= LIMIT) {
    recent.set(key, times)
    return false
  }
  times.push(now)
  recent.set(key, times)
  if (recent.size > 5000) {
    for (const [k, v] of recent) if (!v.some((t) => now - t < WINDOW_MS)) recent.delete(k)
  }
  return true
}

/** Saves a contact form message to the admin inbox; the Messages collection emails the alert. */
export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Bots fill the hidden field; pretend it worked so they do not retry.
  if (String(form.get('company_website') ?? '').trim()) return { status: 'ok' }

  const checked = checkContact(form)
  if (!checked.ok) return { status: 'error', message: 'Please check the highlighted fields.', errors: checked.errors, values: checked.values }

  const h = await headers()
  // X-Real-IP is set by the reverse proxy (Nginx on the server), so visitors cannot fake it.
  const ip = h.get('x-real-ip') || (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
  if (!allow(ip)) {
    return { status: 'error', message: 'Too many messages from your connection. Please try again in a few minutes.', values: checked.values }
  }

  try {
    const payload = await getClient()
    await payload.create({ collection: 'messages', data: { ...checked.data, status: 'new' }, overrideAccess: true })
    return { status: 'ok' }
  } catch (err) {
    const payload = await getClient()
    payload.logger.error({ err }, 'Contact form message could not be saved')
    return {
      status: 'error',
      message: 'Sorry, your message could not be sent. Please email us or call the office directly.',
      values: checked.values,
    }
  }
}
