import type { Metadata } from 'next'

/** A page's title and description for browser tabs and search engines: from the admin portal, or the usual ones. */
export const pageMetadata = (
  search: { title?: string | null; description?: string | null } | null | undefined,
  usual: { title: string; description?: string },
): Metadata => ({ title: search?.title || usual.title, description: search?.description || usual.description })
