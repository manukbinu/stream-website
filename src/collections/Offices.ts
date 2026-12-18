import type { CollectionConfig } from 'payload'

import { canEdit, ownerOnly, publishedOrSignedIn } from '@/access'
import { publishRuleCollection } from '@/hooks/publishRule'
import { refreshOnDelete, refreshOnPublishCollection } from '@/hooks/revalidate'

export const TIME_ZONES = [
  { label: 'UAE (Asia/Dubai)', value: 'Asia/Dubai' },
  { label: 'Korea (Asia/Seoul)', value: 'Asia/Seoul' },
  { label: 'USA Central (America/Chicago)', value: 'America/Chicago' },
  { label: 'USA Eastern (America/New_York)', value: 'America/New_York' },
  { label: 'USA Pacific (America/Los_Angeles)', value: 'America/Los_Angeles' },
  { label: 'Saudi Arabia (Asia/Riyadh)', value: 'Asia/Riyadh' },
  { label: 'Qatar (Asia/Qatar)', value: 'Asia/Qatar' },
  { label: 'India (Asia/Kolkata)', value: 'Asia/Kolkata' },
  { label: 'Singapore (Asia/Singapore)', value: 'Asia/Singapore' },
  { label: 'Japan (Asia/Tokyo)', value: 'Asia/Tokyo' },
  { label: 'UK (Europe/London)', value: 'Europe/London' },
  { label: 'Central Europe (Europe/Berlin)', value: 'Europe/Berlin' },
]

export const Offices: CollectionConfig = {
  slug: 'offices',
  labels: { singular: 'Office', plural: 'Offices' },
  admin: {
    group: 'Content',
    useAsTitle: 'city',
    defaultColumns: ['city', 'label', 'phone', 'order', '_status'],
    description: 'Shown on the Contact page, in the footer, on the Home clocks and as markers on the 3D Earth.',
  },
  defaultSort: 'order',
  access: { read: publishedOrSignedIn, create: canEdit, update: canEdit, delete: ownerOnly },
  versions: { drafts: true, maxPerDoc: 50 },
  hooks: { beforeChange: [publishRuleCollection], afterChange: [refreshOnPublishCollection], afterDelete: [refreshOnDelete] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', required: true },
        { name: 'label', type: 'text', required: true, admin: { description: 'For example: Head office' } },
      ],
    },
    { name: 'address', type: 'textarea', required: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text' },
        { name: 'email', type: 'email' },
      ],
    },
    { name: 'timeZone', type: 'select', required: true, defaultValue: 'Asia/Dubai', options: TIME_ZONES },
    {
      type: 'row',
      fields: [
        { name: 'latitude', type: 'number', required: true, min: -90, max: 90, admin: { description: 'For the marker on the 3D Earth.' } },
        { name: 'longitude', type: 'number', required: true, min: -180, max: 180 },
      ],
    },
    { name: 'order', type: 'number', defaultValue: 1, admin: { position: 'sidebar', description: 'The first three show as clocks on the Home page.' } },
  ],
}
