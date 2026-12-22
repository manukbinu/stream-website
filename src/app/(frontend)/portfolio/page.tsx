import React from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { ArrowIcon } from '@/components/Icons'
import { PageFrame } from '@/components/PageFrame'
import { asMedia, loadGlobal, loadList } from '@/lib/data'
import { pageMetadata } from '@/lib/metadata'
import { mediaSrc } from '@/lib/media'

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadGlobal('portfolioPage')
  return pageMetadata(page.search, { title: 'Portfolio', description: 'The companies in the Stream Holding group and partner portfolio.' })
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
  const [page, companies] = await Promise.all([loadGlobal('portfolioPage'), loadList('companies')])
  const cta = page.cta

  return (
    <PageFrame name="portfolio" backdrop={page.backdrop} textStyles={page.textStyles}>
      <section id="portfolio" className="page-section" aria-labelledby="portfolio-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              {page.portfolio?.eyebrow ? <p className="eyebrow">{page.portfolio.eyebrow}</p> : null}
              <h1 id="portfolio-title" className="section-title">
                {page.portfolio?.headline || 'Our portfolio'}
              </h1>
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
                    <p className="company-site">{host ?? (c.type === 'group' ? page.groupWord : page.partnerWord)}</p>
                  </div>
                </>
              )
              return (
                <li key={c.id} style={{ display: 'contents' }}>
                  {c.website ? (
                    <a className="company surface" href={c.website} target="_blank" rel="noreferrer">
                      {body}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <div className="company surface">{body}</div>
                  )}
                </li>
              )
            })}
            {cta?.title ? (
              <li style={{ display: 'contents' }}>
                <Link href={cta.button?.href || '/contact#message'} className="cta-card">
                  <div>
                    <strong>{cta.title}</strong>
                    {cta.text ? <p>{cta.text}</p> : null}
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
    </PageFrame>
  )
}
