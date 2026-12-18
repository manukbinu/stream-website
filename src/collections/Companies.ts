import type { CollectionConfig } from 'payload'

import { canEdit, ownerOnly, publishedOrSignedIn } from '@/access'
import { publishRuleCollection } from '@/hooks/publishRule'
import { refreshOnDelete, refreshOnPublishCollection } from '@/hooks/revalidate'

export const Companies: CollectionConfig = {
  slug: 'companies',
  labels: { singular: 'Company', plural: 'Portfolio companies and partners' },
  admin: {
    group: 'Content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'tag', 'order', '_status'],
    description: 'Group companies and partners shown on the Portfolio page.',
  },
  defaultSort: 'order',
  access: { read: publishedOrSignedIn, create: canEdit, update: canEdit, delete: ownerOnly },
  versions: { drafts: true, maxPerDoc: 50 },
  hooks: { beforeChange: [publishRuleCollection], afterChange: [refreshOnPublishCollection], afterDelete: [refreshOnDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'group',
      options: [
        { label: 'Group company', value: 'group' },
        { label: 'Partner', value: 'partner' },
      ],
    },
    { name: 'tag', type: 'text', admin: { description: 'Short label above the name, for example UAE or KOREA.' } },
    { name: 'logo', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'image' } } },
    {
      name: 'website',
      type: 'text',
      admin: { description: 'Full address, starting with https://' },
      validate: (value: unknown) => !value || /^https?:\/\/\S+$/i.test(String(value)) || 'Start the address with http:// or https://',
    },
    { name: 'order', type: 'number', defaultValue: 1, admin: { position: 'sidebar', description: 'Lower numbers show first.' } },
  ],
}
