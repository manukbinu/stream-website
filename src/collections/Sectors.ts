import type { CollectionConfig } from 'payload'

import { canEdit, ownerOnly, publishedOrSignedIn } from '@/access'
import { publishRuleCollection } from '@/hooks/publishRule'
import { refreshOnDelete, refreshOnPublishCollection } from '@/hooks/revalidate'

export const Sectors: CollectionConfig = {
  slug: 'sectors',
  labels: { singular: 'Sector', plural: 'Sectors' },
  admin: {
    group: 'Content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'order', '_status'],
    description: 'The business sectors shown on the Portfolio page.',
  },
  defaultSort: 'order',
  access: { read: publishedOrSignedIn, create: canEdit, update: canEdit, delete: ownerOnly },
  versions: { drafts: true, maxPerDoc: 50 },
  hooks: { beforeChange: [publishRuleCollection], afterChange: [refreshOnPublishCollection], afterDelete: [refreshOnDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    {
      name: 'icon',
      type: 'select',
      required: true,
      defaultValue: 'oil-gas',
      options: [
        { label: 'Oil and gas (drop)', value: 'oil-gas' },
        { label: 'Manpower (people)', value: 'manpower' },
        { label: 'Utilities (lightning)', value: 'utilities' },
        { label: 'General (globe)', value: 'globe' },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'image' } } },
    { name: 'order', type: 'number', defaultValue: 1, admin: { position: 'sidebar', description: 'Lower numbers show first.' } },
  ],
}
