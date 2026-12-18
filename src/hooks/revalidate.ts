import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook, Payload } from 'payload'

/**
 * The website pages are built once and served from cache, so they load fast.
 * These hooks rebuild them the moment a change goes live in the admin portal.
 * Saving a draft does not touch the public pages.
 */
const refreshWebsite = (payload: Payload, reason: string) => {
  try {
    revalidatePath('/', 'layout')
    payload.logger.info(`Website pages refreshed (${reason})`)
  } catch {
    // Outside the web server (the seed script, tests) there are no cached pages to refresh.
  }
}

/** Page settings: refresh when published. */
export const refreshOnPublishGlobal: GlobalAfterChangeHook = ({ doc, global, req }) => {
  if (doc?._status !== 'draft') refreshWebsite(req.payload, global.slug)
  return doc
}

/** Lists like offices and companies: refresh when an item is published, or when a published item changes or is unpublished. */
export const refreshOnPublishCollection: CollectionAfterChangeHook = ({ doc, previousDoc, collection, req }) => {
  if (doc?._status !== 'draft' || previousDoc?._status === 'published') refreshWebsite(req.payload, collection.slug)
  return doc
}

/** Photos and videos have no drafts: refresh on every change. */
export const refreshOnChange: CollectionAfterChangeHook = ({ doc, collection, req }) => {
  refreshWebsite(req.payload, collection.slug)
  return doc
}

export const refreshOnDelete: CollectionAfterDeleteHook = ({ doc, collection, req }) => {
  refreshWebsite(req.payload, collection.slug)
  return doc
}
