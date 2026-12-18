import React from 'react'
import type { Metadata } from 'next'

import { CmsImage, focalPosition } from '@/components/CmsImage'
import { FeaturedFilm } from '@/components/FeaturedFilm'
import { Gallery, type GalleryItem } from '@/components/Gallery'
import { asMedia, loadGallery, loadGlobal } from '@/lib/data'
import { mediaSrc } from '@/lib/media'

export const metadata: Metadata = {
  title: 'Media',
  description: 'Company film, photos and videos from Stream Holding.',
}

export default async function MediaPage() {
  const [page, gallery] = await Promise.all([loadGlobal('mediaPage'), loadGallery()])
  const video = asMedia(page.featuredVideo)
  const poster = asMedia(page.featuredPoster)
  const photos = gallery.filter((m) => m.mimeType?.startsWith('image/'))
  const sides = photos.filter((m) => m.id !== poster?.id).slice(0, 2)

  const items: GalleryItem[] = gallery
    .filter((m) => m.url)
    .map((m) => ({
      id: m.id,
      url: mediaSrc(m.url),
      thumb: mediaSrc(m.sizes?.card?.url || m.url),
      large: mediaSrc(m.sizes?.hero?.url || m.url),
      alt: m.alt,
      caption: m.caption,
      isVideo: Boolean(m.mimeType?.startsWith('video/')),
      position: focalPosition(m),
    }))

  return (
    <>
      <section className="media-band" aria-labelledby="media-title">
        <div className="wrap">
          {page.eyebrow ? <p className="eyebrow">{page.eyebrow}</p> : null}
          <h1 id="media-title" className="section-title" style={{ marginTop: 12 }}>
            {page.headline}
          </h1>
          <div className="feature">
            <div className="feature-side left" aria-hidden="true">
              <CmsImage media={sides[0]} fill sizes="320px" alt="" />
            </div>
            <FeaturedFilm
              title={page.featuredTitle}
              videoUrl={video?.mimeType?.startsWith('video/') ? mediaSrc(video.url) : null}
              videoType={video?.mimeType}
              posterUrl={mediaSrc(poster?.sizes?.hero?.url || poster?.url)}
              posterAlt={poster?.alt}
            />
            <div className="feature-side right" aria-hidden="true">
              <CmsImage media={sides[1]} fill sizes="320px" alt="" />
            </div>
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="gallery-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="gallery-title" className="section-title">
              {page.galleryTitle || 'Gallery'}
            </h2>
          </div>
          {items.length ? <Gallery items={items} /> : <p className="lede">Photos and videos will appear here soon.</p>}
        </div>
      </section>
    </>
  )
}
