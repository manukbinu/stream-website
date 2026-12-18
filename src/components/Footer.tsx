import React from 'react'
import Link from 'next/link'

import type { Navigation, Office } from '@/payload-types'

const isExternal = (href: string) => /^https?:\/\//i.test(href)

const FooterLink = ({ href, label }: { href: string; label: string }) =>
  isExternal(href) ? (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  ) : (
    <Link href={href}>{label}</Link>
  )

export const Footer = ({ nav, offices, siteName }: { nav: Navigation; offices: Office[]; siteName: string }) => {
  const head = offices[0]
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <p className="footer-name">{siteName}</p>
          {nav.footerBlurb ? <p>{nav.footerBlurb}</p> : null}
        </div>
        {(nav.footerGroups ?? []).map((g) => (
          <div key={g.id ?? g.title} className="footer-col">
            <p className="footer-title">{g.title}</p>
            <ul>
              {(g.links ?? []).map((l) => (
                <li key={l.id ?? l.href}>
                  <FooterLink href={l.href} label={l.label} />
                </li>
              ))}
            </ul>
          </div>
        ))}
        {head ? (
          <div className="footer-col">
            <p className="footer-title">Contact</p>
            <ul>
              {head.phone ? (
                <li>
                  <a href={`tel:${head.phone.replace(/[^+\d]/g, '')}`}>{head.phone}</a>
                </li>
              ) : null}
              {head.email ? (
                <li>
                  <a href={`mailto:${head.email}`}>{head.email}</a>
                </li>
              ) : null}
              <li>
                <Link href="/contact#offices">All offices</Link>
              </li>
            </ul>
          </div>
        ) : null}
      </div>
      <div className="wrap footer-base">
        <p>
          © {new Date().getFullYear()} {nav.copyright || `${siteName}. All rights reserved.`}
        </p>
        <p>
          <Link href="/privacy">Privacy policy</Link>
          <span aria-hidden="true"> · </span>
          Earth imagery: NASA Earth Observatory
        </p>
      </div>
    </footer>
  )
}
