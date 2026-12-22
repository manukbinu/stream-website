import React from 'react'
import type { Metadata } from 'next'

import { ContactForm } from '@/components/ContactForm'
import { OfficeTime } from '@/components/OfficeTime'
import { PageFrame } from '@/components/PageFrame'
import { loadGlobal, loadList } from '@/lib/data'
import { pageMetadata } from '@/lib/metadata'

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadGlobal('contactPage')
  return pageMetadata(page.search, { title: 'Contact', description: 'Contact Stream Holding in Abu Dhabi, Seoul or Houston, or send us a message.' })
}

export default async function ContactPage() {
  const [page, offices, nav] = await Promise.all([loadGlobal('contactPage'), loadList('offices'), loadGlobal('navigation')])

  return (
    <PageFrame name="contact" backdrop={page.backdrop} textStyles={page.textStyles}>
      <section className="page-section">
        <div className="wrap contact-grid">
          <div className="contact-copy" id="offices">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {page.eyebrow ? <p className="eyebrow">{page.eyebrow}</p> : null}
              <h1>{page.headline}</h1>
            </div>
            <ul aria-label="Our offices">
              {offices.map((o) => (
                <li key={o.id} className="office">
                  <div>
                    <p className="office-label">{o.label}</p>
                    <h2 className="office-city">{o.city}</h2>
                    <p className="office-time">
                      <OfficeTime zone={o.timeZone} /> {page.timeNote}
                    </p>
                  </div>
                  <div className="office-info">
                    <p style={{ whiteSpace: 'pre-line' }}>{o.address}</p>
                    {o.phone ? (
                      <p>
                        <a href={`tel:${o.phone.replace(/[^+\d]/g, '')}`}>{o.phone}</a>
                      </p>
                    ) : null}
                    {o.email ? (
                      <p>
                        <a href={`mailto:${o.email}`}>{o.email}</a>
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <ContactForm
            title={page.formTitle}
            words={page.formWords}
            successMessage={page.successMessage}
            privacyNote={page.privacyNote}
            privacyLink={nav.privacyLink}
          />
        </div>
      </section>
    </PageFrame>
  )
}
