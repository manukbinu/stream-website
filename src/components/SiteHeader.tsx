'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { CloseIcon, MenuIcon } from './Icons'
import { ThemeToggle } from './ThemeToggle'

type NavLink = { label: string; href: string }

type Props = {
  links: NavLink[]
  cta?: NavLink | null
  logoUrl?: string | null
  siteName: string
  /** The menu bar has a dark colour of its own, from the admin portal. */
  dark?: boolean
}

/** Floating bar over the Home hero; a solid bar on other pages. Collapses to a menu button on small screens. */
export const SiteHeader = ({ links, cta, logoUrl, siteName, dark }: Props) => {
  const pathname = usePathname()
  // The menu remembers the page it was opened on, so it closes itself when the page changes.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (value: boolean | ((was: boolean) => boolean)) =>
    setOpenOn((prev) => {
      const next = typeof value === 'function' ? value(prev === pathname) : value
      return next ? pathname : null
    })
  const overlay = pathname === '/'
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const current = (href: string) => {
    const path = href.split('#')[0] || '/'
    if (href.includes('#')) return false
    return path === '/' ? pathname === '/' : pathname.startsWith(path)
  }

  return (
    <header className={`site-header ${overlay ? 'overlay' : 'solid'}${dark ? ' on-dark' : ''}`}>
      <div className="header-bar">
        <Link href="/" className="brand" aria-label={`${siteName} home`}>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={siteName} width={145} height={44} />
          ) : (
            <span className="brand-text">{siteName}</span>
          )}
        </Link>
        {/* Small screens: the theme switch and the menu button. Wide screens show the switch in the menu itself. */}
        <div className="header-tools">
          <ThemeToggle />
          <button
            type="button"
            className="tool-btn"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
        <nav id="site-nav" className={`nav${open ? ' open' : ''}`} aria-label="Main">
          {links.map((l) => (
            <Link key={`${l.label}-${l.href}`} href={l.href} aria-current={current(l.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
          {cta?.label && cta.href ? (
            <Link href={cta.href} className="btn btn-dark nav-cta" onClick={() => setOpen(false)}>
              {cta.label}
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  )
}
