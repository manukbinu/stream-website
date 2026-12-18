/**
 * Sends a test email with the site's current email settings, to check them without using the contact form.
 *
 *   npm run email:test -- you@example.com
 *
 * On the server: cd /var/www/stream-holding/current && npm run email:test -- you@example.com
 */
import { getPayload } from 'payload'

import config from '../payload.config'

const to = process.argv.slice(2).find((arg) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(arg))

const payload = await getPayload({ config })

if (!to) {
  payload.logger.error('Give the address to send to, for example: npm run email:test -- you@example.com')
  process.exit(1)
}

if (!process.env.SMTP_HOST) {
  payload.logger.warn('SMTP_HOST is empty, so this email is only written to this log, not sent.')
}

try {
  const site = process.env.NEXT_PUBLIC_SERVER_URL || 'this computer'
  await payload.sendEmail({
    to,
    subject: 'Test email from the Stream Holding website',
    text: `This is a test from the Stream Holding website at ${site}, sent ${new Date().toUTCString()}.\n\nIf it arrived, contact form alerts and password reset emails will arrive too.`,
  })
  if (process.env.SMTP_HOST) {
    payload.logger.info(`Sent to ${to} through ${process.env.SMTP_HOST}. Check the inbox, and the Junk folder the first time.`)
  } else {
    payload.logger.info('Nothing was sent: fill in the SMTP_ settings to send real email.')
  }
} catch (err) {
  const reason = err instanceof Error ? err.message : String(err)
  payload.logger.error(`Could not send: ${reason}`)
  process.exit(1)
}
