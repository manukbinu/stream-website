import type { MetadataRoute } from 'next'

import { siteURL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteURL()
  const pages: MetadataRoute.Sitemap = ['/', '/about', '/sectors', '/portfolio', '/media', '/contact'].map((path) => ({
    url: `${base}${path === '/' ? '' : path}`,
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }))
  return [...pages, { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.3 }]
}
