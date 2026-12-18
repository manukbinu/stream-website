import React from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { CmsImage } from '@/components/CmsImage'
import { ArrowIcon, sectorIcon } from '@/components/Icons'
import { asMedia, loadGlobal, loadList } from '@/lib/data'
import { mediaSrc } from '@/lib/media'

export const metadata: Metadata = {
  title: 'Sectors and portfolio',
  description: 'The sectors Stream Holding works in and the companies in its group and partner portfolio.',
}

const hostOf = (url?: string | null) => {
  if (!url) return null
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return null
  }
}

export default async function PortfolioPage() {
  const [page, sectors, companies] = await Promise.all([loadGlobal('portfolioPage'), loadList('sectors'), loadList('companies')])
  const cta = page.cta

  return (
    <>
      <section id="sectors" className="page-section sectors-band" aria-labelledby="sectors-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              {page.sectors?.eyebrow ? <p className="eyebrow">{page.sectors.eyebrow}</p> : null}
              <h1 id="sectors-title" className="section-title">
                {page.sectors?.headline || 'Our sectors'}
              </h1>
            </div>
            {page.sectors?.text ? <p className="lede">{page.sectors.text}</p> : null}
          </div>
          <div className="sector-cards">
            {sectors.map((s) => {
              const Icon = sectorIcon(s.icon)
              const photo = asMedia(s.photo)
              return (
                <article key={s.id} className="sector-card">
                  <div className="sector-media">
                    {photo ? <CmsImage media={photo} fill sizes="(min-width: 900px) 30vw, 92vw" alt="" /> : <Icon size={56} />}
                  </div>
                  <div className="sector-body">
                    <h2>
                      <Icon size={26} />
                      {s.name}
                    </h2>
                    <p>{s.description}</p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id="portfolio" className="page-section" aria-labelledby="portfolio-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              {page.portfolio?.eyebrow ? <p className="eyebrow">{page.portfolio.eyebrow}</p> : null}
              <h2 id="portfolio-title" className="section-title">
                {page.portfolio?.headline || 'Our portfolio'}
              </h2>
            </div>
          </div>
          <ul className="company-grid">
            {companies.map((c) => {
              const logo = asMedia(c.logo)
              const host = hostOf(c.website)
              const body = (
                <>
                  <div className="company-top">
                    {logo?.url ? (
                      <Image
                        src={mediaSrc(logo.url)}
                        alt={logo.alt || `${c.name} logo`}
                        width={logo.width || 300}
                        height={logo.height || 100}
                        sizes="150px"
                      />
                    ) : (
                      <span className="company-name">{c.name}</span>
                    )}
                    {c.tag ? <span className="company-tag">{c.tag}</span> : null}
                  </div>
                  <div>
                    <p className="company-name">{c.name}</p>
                    <p className="company-site">{host ? host : c.type === 'group' ? 'Group company' : 'Partner'}</p>
                  </div>
                </>
              )
              return (
                <li key={c.id} style={{ display: 'contents' }}>
                  {c.website ? (
                    <a className="company" href={c.website} target="_blank" rel="noreferrer">
                      {body}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <div className="company">{body}</div>
                  )}
                </li>
              )
            })}
            {cta?.title ? (
              <li style={{ display: 'contents' }}>
                <Link href={cta.button?.href || '/contact#message'} className="cta-card">
                  <div>
                    <strong>{cta.title}</strong>
                    {cta.text ? <p style={{ marginTop: 6, color: '#d6e2f0', fontSize: 15 }}>{cta.text}</p> : null}
                  </div>
                  <span>
                    {cta.button?.label || 'Get in touch'} <ArrowIcon size={18} />
                  </span>
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
      </section>
    </>
  )
}
