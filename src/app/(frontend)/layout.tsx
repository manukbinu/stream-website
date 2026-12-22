import React from 'react'
import type { Metadata } from 'next'

import { Footer } from '@/components/Footer'
import { InlineScript } from '@/components/InlineScript'
import { TextStyleSheet } from '@/components/PageFrame'
import { PreviewBar } from '@/components/PreviewBar'
import { SiteHeader } from '@/components/SiteHeader'
import { asMedia, isPreview, loadGlobal, loadList, siteURL } from '@/lib/data'
import { currentHref } from '@/lib/links'
import { fontVariables } from '@/lib/fonts'
import { mediaSrc } from '@/lib/media'
import { hiddenFromSearch } from '@/lib/site'
import { isDarkColour, partColour } from '@/lib/textStyles'
import { themeScript } from '@/lib/theme'
import './styles.css'

// Pages are cached and refreshed when content is published (see src/hooks/revalidate.ts).
// The hourly refresh is a safety net, and keeps the footer year current.
export const revalidate = 3600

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
  const menuBar = partColour('menu', 'header', nav.textStyles, settings.textStyles)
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
    // The script below sets data-theme before React starts, so React must not treat it as a mismatch.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {preview ? <PreviewBar /> : null}
        <TextStyleSheet scope=":is(.site-header, .site-footer)" page="menu" settings={nav.textStyles} />
        <SiteHeader
          links={(nav.links ?? []).map((l) => ({ label: l.label, href: currentHref(l.href) }))}
          cta={nav.cta?.label && nav.cta?.href ? { label: nav.cta.label, href: nav.cta.href } : null}
          logoUrl={mediaSrc(logo?.url)}
          siteName={settings.siteName}
          dark={Boolean(menuBar && isDarkColour(menuBar))}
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
