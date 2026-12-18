import { cache } from 'react'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

import type { Config, Media } from '@/payload-types'

type GlobalSlug = keyof Config['globals']
type ListSlug = 'sectors' | 'companies' | 'offices'

export const getClient = cache(async () => getPayload({ config }))

/** True when a signed-in editor is previewing drafts (live preview or the preview link). */
export const isPreview = async () => (await draftMode()).isEnabled

/** Loads a global: the published version for visitors, the latest draft in preview. */
export const loadGlobal = cache(async <S extends GlobalSlug>(slug: S, depth = 1): Promise<Config['globals'][S]> => {
  const payload = await getClient()
  const draft = await isPreview()
  return (await payload.findGlobal({ slug, depth, draft, overrideAccess: true })) as Config['globals'][S]
})

/** Loads an ordered list: only published items for visitors, drafts too in preview. */
export const loadList = cache(async <S extends ListSlug>(collection: S, depth = 1): Promise<Config['collections'][S][]> => {
  const payload = await getClient()
  const draft = await isPreview()
  const res = await payload.find({
    collection,
    depth,
    draft,
    sort: 'order',
    limit: 100,
    pagination: false,
    overrideAccess: true,
    where: draft ? undefined : { _status: { equals: 'published' } },
  })
  return res.docs as Config['collections'][S][]
})

/** Photos and videos ticked "Show in the Media page gallery". */
export const loadGallery = cache(async (): Promise<Media[]> => {
  const payload = await getClient()
  const res = await payload.find({
    collection: 'media',
    where: { showInGallery: { equals: true } },
    sort: ['galleryOrder', '-createdAt'],
    limit: 60,
    pagination: false,
    overrideAccess: true,
  })
  return res.docs
})

/** A related upload, or null when it is missing or not loaded. */
export const asMedia = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in value ? (value as Media) : null

export { siteURL } from './site'
