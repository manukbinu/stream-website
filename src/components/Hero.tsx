import React from 'react'
import Link from 'next/link'

import type { Hero as HeroData, HomeFact, Office } from '@/payload-types'
import { asMedia } from '@/lib/data'
import { mediaSrc } from '@/lib/media'

import { CmsImage } from './CmsImage'
import { EarthGlobe } from './EarthGlobe'
import { HeroVideo, VideoControl } from './HeroVideo'
import { PlayIcon } from './Icons'
import { OfficeChips } from './OfficeChips'

const isExternal = (href: string) => /^https?:\/\//i.test(href)

const Button = ({ href, label, kind }: { href: string; label: string; kind: 'primary' | 'secondary' }) => {
  const className = kind === 'primary' ? 'btn btn-light' : 'btn btn-outline-light'
  const content = (
    <>
      {kind === 'secondary' ? <PlayIcon size={16} /> : null}
      {label}
    </>
  )
  return isExternal(href) ? (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {content}
    </a>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  )
}

export const Hero = ({ hero, facts, offices }: { hero: HeroData; facts: HomeFact['facts']; offices: Office[] }) => {
  const photo = asMedia(hero.photo)
  const video = asMedia(hero.video)
  const background = hero.background || 'earth'
  const useVideo = background === 'video' && Boolean(video?.url)
  const darkness = typeof hero.darkness === 'number' ? hero.darkness : 45
  const earth = background === 'earth'
  const clocks = hero.showClocks !== false && offices.length > 0

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        {background === 'colour' ? (
          <div className="hero-colour" />
        ) : useVideo && video?.url ? (
          <HeroVideo src={mediaSrc(video.url)} type={video.mimeType} poster={mediaSrc(photo?.sizes?.hero?.url || photo?.url)} />
        ) : (
          <CmsImage media={photo} fill priority sizes="100vw" alt="" />
        )}
      </div>
      <div className="hero-scrim" style={{ opacity: Math.min(1, darkness / 45) }} />
      <div className="hero-shade" style={{ opacity: Math.max(0, (darkness - 45) / 100) }} />

      <div className="wrap hero-main">
        <div className="hero-copy">
          {hero.eyebrow ? <p className="eyebrow">{hero.eyebrow}</p> : null}
          <h1 id="hero-title">{hero.headline}</h1>
          {hero.text ? <p className="hero-lead">{hero.text}</p> : null}
          <div className="hero-actions">
            {hero.primaryButton?.label && hero.primaryButton.href ? (
              <Button href={hero.primaryButton.href} label={hero.primaryButton.label} kind="primary" />
            ) : null}
            {hero.secondaryButton?.label && hero.secondaryButton.href ? (
              <Button href={hero.secondaryButton.href} label={hero.secondaryButton.label} kind="secondary" />
            ) : null}
          </div>
        </div>
        {earth || clocks ? (
          <div className={`hero-visual${earth ? '' : ' no-globe'}`}>
            {earth ? <EarthGlobe markers={offices.map((o) => ({ latitude: o.latitude, longitude: o.longitude }))} /> : null}
            {clocks ? (
              <OfficeChips offices={offices.map((o) => ({ id: o.id, city: o.city, label: o.label, timeZone: o.timeZone }))} />
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="wrap">
        {useVideo ? <VideoControl /> : null}
        {facts && facts.length ? (
          <dl className="facts">
            {facts.map((f) => (
              <div key={f.id ?? f.label} className="fact">
                <dt className="sr-only">{f.label}</dt>
                <dd style={{ margin: 0 }}>
                  <span className="fact-value">
                    {f.value}
                    {f.unit ? <span className="fact-unit">{f.unit}</span> : null}
                  </span>
                </dd>
                <dd className="fact-label" style={{ margin: 0 }} aria-hidden="true">
                  {f.label}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  )
}
