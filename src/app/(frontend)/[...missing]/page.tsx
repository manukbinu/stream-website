import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

export const metadata: Metadata = { title: 'Page not found' }

/**
 * Any address that matches no page. The website and the admin portal have separate root layouts, so without
 * this Next shows its own plain page instead of not-found.tsx with our header, footer and theme.
 */
export default function MissingPage() {
  notFound()
}
