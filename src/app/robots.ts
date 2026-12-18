import type { MetadataRoute } from 'next'

import { hiddenFromSearch, siteURL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  // A preview copy asks search engines to stay away entirely.
  if (hiddenFromSearch()) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/next'] }],
    sitemap: `${siteURL()}/sitemap.xml`,
  }
}
