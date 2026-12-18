import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LinkJSXConverter, RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

import { loadGlobal } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How the Stream Holding website handles personal information.',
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
    <article className="page-section">
      <div className="wrap policy">
        <h1 className="section-title">{page.headline}</h1>
        {page.lastUpdated ? <p className="policy-updated">Last updated {formatDate(page.lastUpdated)}</p> : null}
        <RichText data={page.body} converters={converters} className="prose" />
      </div>
    </article>
  )
}
