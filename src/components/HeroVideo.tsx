'use client'

import React, { useEffect, useRef, useState } from 'react'

import { PauseIcon, PlayIcon } from './Icons'

/**
 * Background video: muted and looped. It starts from script rather than autoplay, so visitors who prefer
 * reduced motion keep seeing the poster photo and the video never starts for them.
 */
export const HeroVideo = ({ src, poster, type }: { src: string; poster?: string | null; type?: string | null }) => {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {})
  }, [src])

  return (
    <video id="hero-video" ref={ref} muted loop playsInline preload="metadata" poster={poster || undefined}>
      <source src={src} type={type || undefined} />
    </video>
  )
}

/** Pause and play control for the background video, shown under the hero text. */
export const VideoControl = () => {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const v = document.getElementById('hero-video') as HTMLVideoElement | null
    if (!v) return
    const sync = () => setPaused(v.paused)
    v.addEventListener('play', sync)
    v.addEventListener('pause', sync)
    sync()
    return () => {
      v.removeEventListener('play', sync)
      v.removeEventListener('pause', sync)
    }
  }, [])

  const toggle = () => {
    const v = document.getElementById('hero-video') as HTMLVideoElement | null
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  return (
    <div className="video-ctl">
      <button type="button" onClick={toggle} aria-label={paused ? 'Play background video' : 'Pause background video'}>
        {paused ? <PlayIcon size={16} /> : <PauseIcon />}
      </button>
      <span aria-live="polite">{paused ? 'Background video paused' : 'Background video playing'}</span>
    </div>
  )
}
