import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import { canEdit, ownerOnly, signedIn } from '@/access'

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

/** Emails the owner when a new message arrives. Without SMTP settings, Payload logs the email instead. */
const alertOnNewMessage: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc
  try {
    const settings = await req.payload.findGlobal({ slug: 'siteSettings', depth: 0, overrideAccess: true })
    const to = settings.alertEmail || process.env.CONTACT_ALERT_EMAIL
    if (!to) return doc
    const rows = [
      ['Name', doc.name],
      ['Email', doc.email],
      ['Phone', doc.phone],
      ['Subject', doc.subject],
    ]
      .filter(([, v]) => v)
      .map(([k, v]) => `<p><strong>${k}:</strong> ${escapeHtml(String(v))}</p>`)
      .join('')
    await req.payload.sendEmail({
      to,
      replyTo: doc.email,
      subject: `New website message: ${doc.subject || doc.name}`,
      html: `${rows}<p>${escapeHtml(String(doc.message)).replace(/\n/g, '<br>')}</p>`,
    })
  } catch (err) {
    req.payload.logger.error({ err, msg: 'Could not send the contact form alert' })
  }
  return doc
}

export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Message', plural: 'Messages' },
  admin: {
    group: 'Inbox',
    useAsTitle: 'subject',
    defaultColumns: ['name', 'subject', 'email', 'status', 'createdAt'],
    description: 'Messages sent through the website contact form.',
  },
  defaultSort: '-createdAt',
  access: {
    // Messages only arrive through the website's contact form (server code).
    create: () => false,
    read: signedIn,
    update: canEdit,
    delete: ownerOnly,
  },
  hooks: { afterChange: [alertOnNewMessage] },
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Read', value: 'read' },
        { label: 'Replied', value: 'replied' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'subject', type: 'text', admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { readOnly: true } },
        { name: 'email', type: 'email', required: true, admin: { readOnly: true } },
        { name: 'phone', type: 'text', admin: { readOnly: true } },
      ],
    },
    { name: 'message', type: 'textarea', required: true, admin: { readOnly: true } },
  ],
}
