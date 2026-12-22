import type { CollectionConfig } from 'payload'

import { ownerField, roleOf } from '@/access'
import { keepSessionEnd, SESSION_SECONDS } from '@/hooks/sessionLimit'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'User', plural: 'Users' },
  admin: {
    group: 'Settings',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'canPublish'],
    description: 'People who can sign in to the admin portal.',
  },
  auth: {
    tokenExpiration: SESSION_SECONDS,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    read: ({ req }) => {
      if (!req.user) return false
      if (roleOf(req) === 'owner') return true
      return { id: { equals: req.user.id } }
    },
    create: ({ req }) => roleOf(req) === 'owner',
    update: ({ req }) => {
      if (!req.user) return false
      if (roleOf(req) === 'owner') return true
      return { id: { equals: req.user.id } }
    },
    delete: ({ req }) => roleOf(req) === 'owner',
  },
  hooks: {
    refresh: [keepSessionEnd],
    beforeChange: [
      async ({ data, operation, req }) => {
        // The very first account becomes the owner, whatever was picked.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req, overrideAccess: true })
          if (totalDocs === 0) {
            data.role = 'owner'
            data.canPublish = true
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { create: ownerField, update: ownerField },
      options: [
        { label: 'Owner: everything, including users and settings', value: 'owner' },
        { label: 'Editor: edit content and upload media', value: 'editor' },
        { label: 'Viewer: read-only, for approvals', value: 'viewer' },
      ],
    },
    {
      name: 'canPublish',
      type: 'checkbox',
      label: 'Can publish',
      defaultValue: true,
      saveToJWT: true,
      access: { create: ownerField, update: ownerField },
      admin: {
        condition: (data) => data?.role === 'editor',
        description: 'Editors without this can save drafts but cannot put them live.',
      },
    },
  ],
}
