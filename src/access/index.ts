import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'owner' | 'editor' | 'viewer'

type RoleUser = { role?: Role | null; canPublish?: boolean | null }

export const roleOf = (req: PayloadRequest): Role | null => {
  const user = req.user as RoleUser | null | undefined
  return user?.role ?? null
}

export const userCanPublish = (user: unknown): boolean => {
  const u = user as RoleUser | null | undefined
  return u?.role === 'owner' || (u?.role === 'editor' && u?.canPublish === true)
}

/** Anyone, signed in or not. */
export const anyone: Access = () => true

/** Any signed-in user, whatever the role. */
export const signedIn: Access = ({ req }) => Boolean(req.user)

/** Owners and editors may change content. */
export const canEdit: Access = ({ req }) => roleOf(req) === 'owner' || roleOf(req) === 'editor'

/** Only owners. */
export const ownerOnly: Access = ({ req }) => roleOf(req) === 'owner'

/** Signed-in users see drafts; visitors see published content only. */
export const publishedOrSignedIn: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

/** Field-level: only owners may change the field. */
export const ownerField: FieldAccess = ({ req }) => roleOf(req) === 'owner'
