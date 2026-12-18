'use client'

import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

import { PlayIcon } from './Icons'

export type GalleryItem = {
  id: number | string
  url: string
  thumb: string
  large: string
  alt: string
  caption?: string | null
  isVideo: boolean
  position: string
}

/** Photo and video grid. Selecting an item opens it larger in a dialog; Escape or the button closes it. */
export const Gallery = ({ items }: { items: GalleryItem[] }) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const current = index === null ? null : items[index]

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (current && !d.open) d.showModal()
    if (!current && d.open) d.close()
  }, [current])

  const step = (dir: number) => setIndex((i) => (i === null ? i : (i + dir + items.length) % items.length))

  return (
    <>
      <ul className="gallery">
        {items.map((item, i) => (
          <li key={item.id}>
            <button type="button" onClick={() => setIndex(i)} aria-label={`Open ${item.isVideo ? 'video' : 'photo'}: ${item.caption || item.alt}`}>
              <span className="gallery-thumb">
                {item.isVideo ? (
                  <>
                    <video src={item.url} muted preload="metadata" playsInline aria-hidden="true" />
                    <span className="feature-play" style={{ width: 48, height: 48, margin: '-24px 0 0 -24px' }} aria-hidden="true">
                      <PlayIcon size={20} />
                    </span>
                  </>
                ) : (
                  <Image src={item.thumb} alt="" fill sizes="(min-width: 1100px) 260px, (min-width: 560px) 30vw, 46vw" style={{ objectFit: 'cover', objectPosition: item.position }} />
                )}
              </span>
              {item.caption ? <span className="gallery-caption">{item.caption}</span> : null}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={current ? current.caption || current.alt : 'Gallery'}
        onClose={() => setIndex(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setIndex(null)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
      >
        {current ? (
          <figure>
            {current.isVideo ? (
              <video key={current.id} src={current.url} controls autoPlay playsInline />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={current.id} src={current.large} alt={current.alt} />
            )}
            <figcaption>
              <span>{current.caption || current.alt}</span>
              <span style={{ display: 'flex', gap: 8 }}>
                {items.length > 1 ? (
                  <>
                    <button type="button" onClick={() => step(-1)} aria-label="Previous">
                      ‹
                    </button>
                    <button type="button" onClick={() => step(1)} aria-label="Next">
                      ›
                    </button>
                  </>
                ) : null}
                <button type="button" onClick={() => setIndex(null)} autoFocus>
                  Close
                </button>
              </span>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </>
  )
}
