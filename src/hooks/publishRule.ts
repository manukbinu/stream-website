import { APIError } from 'payload'
import type { CollectionBeforeChangeHook, GlobalBeforeChangeHook } from 'payload'

import { userCanPublish } from '@/access'

export const PUBLISH_DENIED = 'You can save drafts, but an owner has to publish them.'

/**
 * Drafts never reach visitors until someone allowed to publish presses Publish.
 * Owners can always publish; editors only when an owner has ticked "Can publish".
 * Seed scripts and other server code run without a user and are not restricted.
 */
const check = (data: Record<string, unknown> | undefined, user: unknown) => {
  if (!user) return
  if (data?._status === 'published' && !userCanPublish(user)) {
    throw new APIError(PUBLISH_DENIED, 403, undefined, true)
  }
}

export const publishRuleGlobal: GlobalBeforeChangeHook = ({ data, req }) => {
  check(data, req.user)
  return data
}

export const publishRuleCollection: CollectionBeforeChangeHook = ({ data, req }) => {
  check(data, req.user)
  return data
}
