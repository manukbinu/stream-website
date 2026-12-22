import React from 'react'
import type { Metadata } from 'next'

import { CmsImage } from '@/components/CmsImage'
import { sectorIcon } from '@/components/Icons'
import { PageFrame } from '@/components/PageFrame'
import { asMedia, loadGlobal, loadList } from '@/lib/data'
import { pageMetadata } from '@/lib/metadata'

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadGlobal('sectorsPage')
  return pageMetadata(page.search, { title: 'Sectors', description: 'The sectors Stream Holding works in.' })
}

export default async function SectorsPage() {
  const [page, sectors] = await Promise.all([loadGlobal('sectorsPage'), loadList('sectors')])

  return (
    <PageFrame name="sectors" backdrop={page.backdrop} textStyles={page.textStyles}>
      <section id="sectors" className="page-section sectors-band" aria-labelledby="sectors-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              {page.eyebrow ? <p className="eyebrow">{page.eyebrow}</p> : null}
              <h1 id="sectors-title" className="section-title">
                {page.headline}
              </h1>
            </div>
            {page.text ? <p className="lede">{page.text}</p> : null}
          </div>
          <div className="sector-cards">
            {sectors.map((s) => {
              const Icon = sectorIcon(s.icon)
              const photo = asMedia(s.photo)
              return (
                <article key={s.id} className="sector-card surface">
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
    </PageFrame>
  )
}
