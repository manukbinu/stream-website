'use client'

import React, { useState } from 'react'

import { PlayIcon } from './Icons'

type Props = {
  /** Small line above the title. */
  label?: string | null
  title?: string | null
  /** Shown while there is no film yet. */
  comingSoon?: string | null
  videoUrl?: string | null
  videoType?: string | null
  posterUrl?: string | null
  posterAlt?: string | null
}

/** The featured company film: a poster with a play button that turns into the video player. */
export const FeaturedFilm = ({ label, title, comingSoon, videoUrl, videoType, posterUrl, posterAlt }: Props) => {
  const [playing, setPlaying] = useState(false)

  if (playing && videoUrl) {
    return (
      <div className="feature-main">
        <video controls autoPlay playsInline poster={posterUrl || undefined} aria-label={title || 'Company film'}>
          <source src={videoUrl} type={videoType || undefined} />
        </video>
      </div>
    )
  }

  return (
    <div className="feature-main">
      {posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={posterUrl} alt={posterAlt || ''} />
      ) : null}
      {videoUrl ? (
        <button type="button" className="feature-play" onClick={() => setPlaying(true)} aria-label={`Play ${title || 'the company film'}`}>
          <PlayIcon size={30} />
        </button>
      ) : null}
      <div className="feature-caption">
        <div>
          {label ? <small>{label}</small> : null}
          <strong>{title || 'Company film'}</strong>
        </div>
        {!videoUrl && comingSoon ? <span className="feature-soon">{comingSoon}</span> : null}
      </div>
    </div>
  )
}
