import React from 'react'
import type { Metadata } from 'next'

import { CmsImage } from '@/components/CmsImage'
import { pillarIcon, ShieldIcon } from '@/components/Icons'
import { PageFrame } from '@/components/PageFrame'
import { asMedia, loadGlobal } from '@/lib/data'
import { pageMetadata } from '@/lib/metadata'

export async function generateMetadata(): Promise<Metadata> {
  const about = await loadGlobal('aboutPage')
  return pageMetadata(about.search, { title: 'About us', description: about.paragraphs?.[0]?.text?.slice(0, 160) })
}

export default async function AboutPage() {
  const about = await loadGlobal('aboutPage')
  const photo = asMedia(about.photo)

  return (
    <PageFrame name="about" backdrop={about.backdrop} textStyles={about.textStyles}>
      <section className="page-section">
        <div className="wrap about-intro">
          <div className="about-copy">
            {about.eyebrow ? <p className="eyebrow">{about.eyebrow}</p> : null}
            <h1>{about.headline}</h1>
            {(about.paragraphs ?? []).map((p) => (
              <p key={p.id ?? p.text}>{p.text}</p>
            ))}
          </div>
          <div className="tilt-stage">
            <div className="tilt-back" aria-hidden="true" />
            <div className="tilt-photo">
              <CmsImage media={photo} fill sizes="(min-width: 960px) 40vw, 92vw" />
            </div>
            {about.highlight?.value ? (
              <div className="tilt-card">
                <strong>{about.highlight.value}</strong>
                {about.highlight.label ? <span>{about.highlight.label}</span> : null}
              </div>
            ) : null}
            {about.badge?.title ? (
              <div className="tilt-badge surface">
                <ShieldIcon size={28} />
                <div>
                  <strong>{about.badge.title}</strong>
                  {about.badge.text ? <small>{about.badge.text}</small> : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {about.pillars?.length ? (
        <section className="page-section" style={{ paddingTop: 0 }} aria-label="What drives us">
          <div className="wrap pillars">
            {about.pillars.map((p) => {
              const Icon = pillarIcon(p.icon)
              return (
                <article key={p.id ?? p.title} className="pillar surface">
                  <Icon size={34} />
                  <h2>{p.title}</h2>
                  <p>{p.text}</p>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}
    </PageFrame>
  )
}
