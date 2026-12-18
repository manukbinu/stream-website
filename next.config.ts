import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

// The site's own address. Visitors who type www. are sent to it, so sign-ins and links use one address.
const site = new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000')
const wwwRedirects =
  site.hostname.startsWith('www.') || !site.hostname.includes('.')
    ? []
    : [
        {
          source: '/:path*',
          has: [{ type: 'host' as const, value: `www.${site.hostname}` }],
          destination: `${site.origin}/:path*`,
          permanent: true,
        },
      ]

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Same-origin framing stays allowed: the admin portal's live preview shows the site in a frame.
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  // The Docker image runs the self-contained server; other hosts use `next start`.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/earth/**' }, { pathname: '/brand/**' }],
  },
  // Old WordPress addresses. /about/, /portfolio/ and /contact/ keep working as they are.
  async redirects() {
    return [
      ...wwwRedirects,
      { source: '/sample-page', destination: '/', permanent: true },
      { source: '/wp-admin', destination: '/admin', permanent: false },
      { source: '/wp-admin/:path*', destination: '/admin', permanent: false },
    ]
  },
  async headers() {
    // NOINDEX=true (a preview copy of the site): also tell search engines to skip files such as images.
    const noindex = process.env.NOINDEX === 'true' ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []
    return [{ source: '/:path*', headers: [...securityHeaders, ...noindex] }]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
