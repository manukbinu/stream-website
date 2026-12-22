import React from 'react'
import Image from 'next/image'

import type { Media } from '@/payload-types'
import { mediaSrc } from '@/lib/media'

/** Where the editor's focal point sits, as a CSS object-position. */
export const focalPosition = (m: Media | null | undefined) =>
  m && typeof m.focalX === 'number' && typeof m.focalY === 'number' ? `${m.focalX}% ${m.focalY}%` : '50% 50%'

type Props = {
  media: Media | null | undefined
  sizes: string
  fill?: boolean
  /** Load it first: for a photo at the top of a page. */
  preload?: boolean
  className?: string
  alt?: string
}

/** An uploaded photo, responsive and cropped around its focal point. Renders nothing for videos or missing files. */
export const CmsImage = ({ media, sizes, fill, preload, className, alt }: Props) => {
  if (!media?.url || !media.mimeType?.startsWith('image/')) return null
  const text = alt ?? media.alt ?? ''
  const common = {
    src: mediaSrc(media.url),
    sizes,
    preload,
    className,
    style: { objectFit: 'cover' as const, objectPosition: focalPosition(media) },
  }
  if (fill || !media.width || !media.height) return <Image {...common} alt={text} fill />
  return <Image {...common} alt={text} width={media.width} height={media.height} />
}
