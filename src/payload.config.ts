import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import type { DatabaseAdapterObj } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { s3Storage } from '@payloadcms/storage-s3'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Sectors } from './collections/Sectors'
import { Companies } from './collections/Companies'
import { Offices } from './collections/Offices'
import { Messages } from './collections/Messages'
import { Hero } from './globals/Hero'
import { AboutPage, ContactPage, HomeFacts, MediaPage, Navigation, PortfolioPage, SectorsPage, SiteSettings } from './globals/Pages'
import { PrivacyPage } from './globals/Privacy'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
const databaseURL = process.env.DATABASE_URL || 'file:./stream-holding.db'

/** SQLite for local work, PostgreSQL in production: chosen by the DATABASE_URL scheme. */
const database = (): DatabaseAdapterObj =>
  /^postgres(ql)?:\/\//.test(databaseURL)
    ? postgresAdapter({
        pool: { connectionString: databaseURL },
        // PostgreSQL (production) changes only through reviewed migration files in src/migrations.
        push: false,
        migrationDir: path.resolve(dirname, 'migrations'),
      })
    : sqliteAdapter({ client: { url: databaseURL } })

/** Which website page shows each global or collection in live preview. */
const PREVIEW_PATHS: Record<string, string> = {
  hero: '/',
  homeFacts: '/',
  navigation: '/',
  aboutPage: '/about',
  sectorsPage: '/sectors',
  portfolioPage: '/portfolio',
  siteSettings: '/about',
  sectors: '/sectors',
  companies: '/portfolio',
  mediaPage: '/media',
  contactPage: '/contact',
  offices: '/contact',
  privacyPage: '/privacy',
}

const s3Enabled = Boolean(process.env.S3_BUCKET)
const smtpEnabled = Boolean(process.env.SMTP_HOST)

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Stream Holding admin',
      icons: [{ rel: 'icon', type: 'image/png', url: '/icon.png' }],
    },
    components: {
      graphics: {
        Logo: '@/admin/Brand#Logo',
        Icon: '@/admin/Brand#Icon',
      },
      actions: ['@/admin/LogoutButton#LogoutButton'],
      beforeDashboard: ['@/admin/DashboardPanel#DashboardPanel'],
    },
    livePreview: {
      globals: ['hero', 'homeFacts', 'aboutPage', 'sectorsPage', 'portfolioPage', 'mediaPage', 'contactPage', 'privacyPage', 'navigation', 'siteSettings'],
      collections: ['sectors', 'companies', 'offices'],
      url: ({ globalConfig, collectionConfig }) => {
        const slug = globalConfig?.slug ?? collectionConfig?.slug ?? ''
        const target = PREVIEW_PATHS[slug] ?? '/'
        const secret = encodeURIComponent(process.env.PREVIEW_SECRET || '')
        return `${serverURL}/next/preview?path=${encodeURIComponent(target)}&secret=${secret}`
      },
      breakpoints: [
        { label: 'Phone', name: 'phone', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 1018 },
      ],
    },
  },
  i18n: {
    translations: {
      en: {
        // Payload's own wording blames inactivity, but here a sign-in simply ends after 24 hours.
        authentication: {
          loggedOutInactivity: 'You have been logged out. For security, sign-ins end after 24 hours.',
          stayLoggedIn: 'Keep working for now',
          youAreInactive:
            'You signed in 24 hours ago, so you will be logged out in less than a minute. Save your work now, then sign in again.',
        },
      },
    },
  },
  collections: [Users, Media, Sectors, Companies, Offices, Messages],
  globals: [Hero, HomeFacts, AboutPage, SectorsPage, PortfolioPage, MediaPage, ContactPage, PrivacyPage, Navigation, SiteSettings],
  db: database(),
  sharp,
  upload: { limits: { fileSize: 60 * 1024 * 1024 } },
  cors: [serverURL],
  csrf: [serverURL],
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  email: smtpEnabled
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM || 'no-reply@streamdgroup.com',
        defaultFromName: 'Stream Holding website',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          // Port 465 is encrypted from the start; other ports must upgrade to encryption (STARTTLS) or fail.
          secure: Number(process.env.SMTP_PORT) === 465,
          requireTLS: Number(process.env.SMTP_PORT) !== 465,
          auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
        },
      })
    : undefined,
  plugins: s3Enabled
    ? [
        s3Storage({
          collections: { media: true },
          bucket: process.env.S3_BUCKET as string,
          // Hosts that cap request size (Vercel: 4.5 MB) need large videos sent straight from the browser to the bucket.
          // Turn on with S3_CLIENT_UPLOADS=true and allow the site's address in the bucket's CORS rules.
          clientUploads: process.env.S3_CLIENT_UPLOADS === 'true',
          config: {
            region: process.env.S3_REGION || 'auto',
            endpoint: process.env.S3_ENDPOINT || undefined,
            forcePathStyle: Boolean(process.env.S3_ENDPOINT),
            credentials: {
              accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
            },
          },
        }),
      ]
    : [],
})
