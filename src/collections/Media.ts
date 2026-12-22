import path from 'path'
import { APIError } from 'payload'
import type { CollectionBeforeDeleteHook, CollectionConfig, Payload } from 'payload'

import { anyone, canEdit, ownerOnly } from '@/access'
import { refreshOnChange, refreshOnDelete } from '@/hooks/revalidate'

const idOf = (v: unknown): number | string | undefined =>
  v && typeof v === 'object' && 'id' in v ? (v as { id: number | string }).id : (v as number | string | undefined)

/** The pages with a background of their own. */
const PAGES = {
  aboutPage: 'About page',
  sectorsPage: 'Sectors page',
  portfolioPage: 'Portfolio page',
  mediaPage: 'Media page',
  contactPage: 'Contact page',
  privacyPage: 'Privacy policy page',
} as const

/** Lists every place on the site that uses a file, so it cannot be deleted by accident. */
export const findUsage = async (payload: Payload, id: number | string): Promise<string[]> => {
  const used: string[] = []
  const same = (v: unknown) => v != null && String(idOf(v)) === String(id)
  for (const draft of [false, true]) {
    const hero = await payload.findGlobal({ slug: 'hero', depth: 0, draft, overrideAccess: true })
    if (same(hero.photo) || same(hero.video)) used.push(draft ? 'Home hero (draft)' : 'Home hero')
  }
  for (const draft of [false, true]) {
    const load = <S extends keyof typeof PAGES>(slug: S) => payload.findGlobal({ slug, depth: 0, draft, overrideAccess: true })
    const about = await load('aboutPage')
    if (same(about.photo)) used.push(PAGES.aboutPage)
    const media = await load('mediaPage')
    if (same(media.featuredVideo) || same(media.featuredPoster)) used.push(PAGES.mediaPage)
    for (const slug of Object.keys(PAGES) as (keyof typeof PAGES)[]) {
      if (same((await load(slug)).backdrop?.photo)) used.push(`${PAGES[slug]} background`)
    }
  }
  const settings = await payload.findGlobal({ slug: 'siteSettings', depth: 0, overrideAccess: true })
  if (same(settings.logo) || same(settings.shareImage)) used.push('Site settings')
  const sectors = await payload.count({ collection: 'sectors', where: { photo: { equals: id } }, overrideAccess: true })
  if (sectors.totalDocs) used.push('Sectors')
  const companies = await payload.count({ collection: 'companies', where: { logo: { equals: id } }, overrideAccess: true })
  if (companies.totalDocs) used.push('Portfolio companies')
  return Array.from(new Set(used))
}

const blockDeleteInUse: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const used = await findUsage(req.payload, id)
  if (used.length) {
    throw new APIError(`This file is used on: ${used.join(', ')}. Choose another file there first.`, 409, undefined, true)
  }
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo or video', plural: 'Photos and videos' },
  admin: {
    group: 'Library',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'showInGallery', 'updatedAt'],
    description: 'Upload photos and videos once, then use them anywhere on the site.',
  },
  access: {
    read: anyone,
    create: canEdit,
    update: canEdit,
    delete: ownerOnly,
  },
  hooks: {
    beforeDelete: [blockDeleteInUse],
    afterChange: [refreshOnChange],
    afterDelete: [refreshOnDelete],
  },
  upload: {
    // Local uploads: MEDIA_DIR on a server (kept outside the code so deploys never touch it),
    // otherwise ./media beside the app. Not used when S3_BUCKET is set.
    staticDir: path.resolve(process.env.MEDIA_DIR || path.join(process.cwd(), 'media')),
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm'],
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 480, height: 360, position: 'centre', formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'card', width: 960, formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'hero', width: 1920, formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Description (alt text)',
      admin: { description: 'Describe what the photo or video shows, for screen readers and search engines.' },
    },
    {
      name: 'caption',
      type: 'text',
      admin: { description: 'Shown under the photo in the Media page gallery.' },
    },
    {
      name: 'showInGallery',
      type: 'checkbox',
      label: 'Show in the Media page gallery',
      defaultValue: false,
    },
    {
      name: 'galleryOrder',
      type: 'number',
      label: 'Gallery order',
      admin: {
        condition: (data) => Boolean(data?.showInGallery),
        description: 'Lower numbers show first.',
      },
    },
  ],
}
