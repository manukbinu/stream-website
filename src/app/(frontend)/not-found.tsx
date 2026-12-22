import React from 'react'
import Link from 'next/link'

import { PageFrame } from '@/components/PageFrame'
import { loadGlobal } from '@/lib/data'

export default async function NotFound() {
  const { notFound: words } = await loadGlobal('siteSettings')
  return (
    <PageFrame name="missing">
      <section className="wrap not-found">
        {words?.eyebrow ? <p className="eyebrow">{words.eyebrow}</p> : null}
        <h1>{words?.headline || 'We could not find that page.'}</h1>
        {words?.text ? <p className="lede">{words.text}</p> : null}
        <Link href="/" className="btn btn-dark">
          {words?.button || 'Go to the home page'}
        </Link>
      </section>
    </PageFrame>
  )
}
