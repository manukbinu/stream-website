import React from 'react'
import type { Metadata } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'

import { Footer } from '@/components/Footer'
import { PreviewBar } from '@/components/PreviewBar'
import { SiteHeader } from '@/components/SiteHeader'
import { asMedia, isPreview, loadGlobal, loadList, siteURL } from '@/lib/data'
import { mediaSrc } from '@/lib/media'
import { hiddenFromSearch } from '@/lib/site'
import './styles.css'

// Pages are cached and refreshed when content is published (see src/hooks/revalidate.ts).
// The hourly refresh is a safety net, and keeps the footer year current.
export const revalidate = 3600

const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-head', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const s = await loadGlobal('siteSettings')
  const share = asMedia(s.shareImage)
  return {
    metadataBase: new URL(siteURL()),
    title: { default: s.metaTitle || s.siteName, template: `%s | ${s.siteName}` },
    description: s.metaDescription || undefined,
    openGraph: {
      type: 'website',
      siteName: s.siteName,
      title: s.metaTitle || s.siteName,
      description: s.metaDescription || undefined,
      images: share?.url ? [{ url: share.url, width: share.width ?? undefined, height: share.height ?? undefined }] : undefined,
    },
    icons: { icon: '/brand/icon.png' },
    robots: hiddenFromSearch() ? { index: false, follow: false } : undefined,
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [nav, settings, offices, preview] = await Promise.all([
    loadGlobal('navigation'),
    loadGlobal('siteSettings'),
    loadList('offices'),
    isPreview(),
  ])
  const logo = asMedia(settings.logo)
  const base = siteURL()
  const sameAs = (nav.footerGroups ?? [])
    .flatMap((g) => g.links ?? [])
    .map((l) => l.href)
    .filter((h) => /^https?:\/\//.test(h))
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.siteName,
    url: base,
    logo: logo?.url ? new URL(logo.url, base).toString() : undefined,
    foundingDate: settings.foundingYear ? String(settings.foundingYear) : undefined,
    address: offices[0]
      ? { '@type': 'PostalAddress', streetAddress: offices[0].address, addressLocality: offices[0].city, addressCountry: 'AE' }
      : undefined,
    contactPoint: offices.map((o) => ({
      '@type': 'ContactPoint',
      contactType: 'customer service',
      areaServed: o.city,
      telephone: o.phone || undefined,
      email: o.email || undefined,
    })),
    sameAs,
  }

  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {preview ? <PreviewBar /> : null}
        <SiteHeader
          links={(nav.links ?? []).map((l) => ({ label: l.label, href: l.href }))}
          cta={nav.cta?.label && nav.cta?.href ? { label: nav.cta.label, href: nav.cta.href } : null}
          logoUrl={mediaSrc(logo?.url)}
          siteName={settings.siteName}
        />
        <main id="main">{children}</main>
        <Footer nav={nav} offices={offices} siteName={settings.siteName} />
        <script
          type="application/ld+json"
          // Structured data for search engines; escaped so content cannot close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  )
}
