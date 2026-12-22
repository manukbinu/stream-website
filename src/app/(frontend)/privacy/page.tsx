import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LinkJSXConverter, RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

import { PageFrame } from '@/components/PageFrame'
import { loadGlobal } from '@/lib/data'
import { pageMetadata } from '@/lib/metadata'

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadGlobal('privacyPage')
  return pageMetadata(page.search, { title: 'Privacy policy', description: 'How the Stream Holding website handles personal information.' })
}

// The editor only allows web, email and phone links; anything else falls back to the home page.
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref: () => '/' }),
})

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dubai' }).format(new Date(iso))

export default async function PrivacyPolicyPage() {
  const page = await loadGlobal('privacyPage')
  if (!page.body) notFound()

  return (
    <PageFrame name="privacy" backdrop={page.backdrop} textStyles={page.textStyles}>
      <article className="page-section">
        <div className="wrap policy">
          <h1 className="section-title">{page.headline}</h1>
          {page.lastUpdated ? (
            <p className="policy-updated">
              {page.updatedWords} {formatDate(page.lastUpdated)}
            </p>
          ) : null}
          <RichText data={page.body} converters={converters} className="prose" />
        </div>
      </article>
    </PageFrame>
  )
}
