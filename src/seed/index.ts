/**
 * Fills an empty database with Stream Holding's current content and images.
 * Run with `npm run seed`. It refuses to run if the database already has users,
 * so it can never overwrite the owner's edits.
 */
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'

import config from '../payload.config'
import { privacyBody } from './privacy'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const image = (name: string) => path.resolve(dirname, 'images', name)
const PUBLISHED = { _status: 'published' as const }

const run = async () => {
  const payload = await getPayload({ config })

  const { totalDocs: users } = await payload.count({ collection: 'users', overrideAccess: true })
  if (users > 0) {
    payload.logger.info('The database already has users, so the seed was skipped. It only fills an empty database.')
    return
  }

  const email = process.env.SEED_OWNER_EMAIL
  const password = process.env.SEED_OWNER_PASSWORD
  if (!email || !password) throw new Error('Set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD in .env first.')

  payload.logger.info('Creating the owner account')
  await payload.create({ collection: 'users', data: { email, password, name: 'Owner', role: 'owner', canPublish: true }, overrideAccess: true })

  payload.logger.info('Uploading photos and logos')
  const upload = async (file: string, alt: string, extra: Record<string, unknown> = {}) =>
    payload.create({ collection: 'media', data: { alt, ...extra }, filePath: image(file), overrideAccess: true })

  const logo = await upload('logo.png', 'Stream Holding logo')
  const dusk = await upload('skyline-dusk.jpg', 'Abu Dhabi skyline at dusk', { caption: 'Abu Dhabi skyline at dusk', showInGallery: true, galleryOrder: 3, focalX: 22, focalY: 50 })
  const day = await upload('skyline-day.jpg', 'Abu Dhabi skyline across the water', { caption: 'Abu Dhabi waterfront', showInGallery: true, galleryOrder: 2 })
  const mosque = await upload('mosque.jpg', 'Sheikh Zayed Grand Mosque in Abu Dhabi', { caption: 'Sheikh Zayed Grand Mosque', showInGallery: true, galleryOrder: 1 })
  const sed = await upload('sed-logo.png', 'Stream Energy Development logo')
  const rec = await upload('stream-recruitment.png', 'Stream Recruitment logo')
  const jace = await upload('jace-stream.png', 'JACE Stream Middle East logo')
  const des = await upload('des.png', 'D.E.S Engineering logo')
  const kepco = await upload('kepco.png', 'KEPCO logo')

  payload.logger.info('Adding offices, sectors and companies')
  const offices = [
    { city: 'Abu Dhabi', label: 'Head office', address: 'Office #401-402, Silver Wave Building, Mina Street, Abu Dhabi Island, P.O. Box 30191, Abu Dhabi, UAE', phone: '+971 2 444 4405', email: 'info@streamdgroup.com', timeZone: 'Asia/Dubai', latitude: 24.45, longitude: 54.38, order: 1 },
    { city: 'Seoul', label: 'Korea office', address: 'Rm No. 1504, Moonjung SKV 1, Moonjung-Dong 642-3, Songpa-Gu, Seoul, Korea', phone: '+82 10 3229 4747', email: 'info@streamholding.kr', timeZone: 'Asia/Seoul', latitude: 37.57, longitude: 126.98, order: 2 },
    { city: 'Houston', label: 'USA office', address: '9001 Jameel Rd. Suite 190, Houston, Texas 77449', phone: '832-623-6607', email: 'info@stream-usa.com', timeZone: 'America/Chicago', latitude: 29.76, longitude: -95.37, order: 3 },
  ] as const
  for (const data of offices) await payload.create({ collection: 'offices', data: { ...data, ...PUBLISHED }, overrideAccess: true })

  const sectors = [
    { name: 'Oil & Gas', icon: 'oil-gas', description: 'Securing the supply chain of specialized equipment for energy operators.', order: 1 },
    { name: 'Manpower', icon: 'manpower', description: 'Skilled workforce and recruitment services through Stream Recruitment.', order: 2 },
    { name: 'Utilities', icon: 'utilities', description: 'Equipment and services for power and utility projects, with international partners.', order: 3 },
  ] as const
  for (const data of sectors) await payload.create({ collection: 'sectors', data: { ...data, ...PUBLISHED }, overrideAccess: true })

  const companies = [
    { name: 'Stream Energy Development', type: 'group', tag: 'UAE', logo: sed.id, website: 'https://streamdgroup.com/', order: 1 },
    { name: 'Stream Energy Development', type: 'group', tag: 'KOREA', logo: sed.id, website: 'https://streamholding.kr/', order: 2 },
    { name: 'Stream Energy Development', type: 'group', tag: 'USA', logo: sed.id, website: 'http://stream-usa.com/', order: 3 },
    { name: 'Stream Recruitment', type: 'group', tag: 'UAE', logo: rec.id, website: 'https://streamrecruitment.ae/', order: 4 },
    { name: 'JACE Stream Middle East', type: 'partner', logo: jace.id, website: 'http://www.jacekorea.com/main', order: 5 },
    { name: 'D.E.S Engineering', type: 'partner', logo: des.id, website: 'https://www.des-solution.com/', order: 6 },
    { name: 'KEPCO', type: 'partner', logo: kepco.id, website: 'https://home.kepco.co.kr/kepco/EN/main.do', order: 7 },
  ] as const
  for (const data of companies) await payload.create({ collection: 'companies', data: { ...data, ...PUBLISHED }, overrideAccess: true })

  payload.logger.info('Filling the pages')
  await payload.updateGlobal({
    slug: 'hero',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      background: 'earth',
      photo: dusk.id,
      darkness: 45,
      showClocks: true,
      eyebrow: '100% UAE NATIONAL COMPANY · SINCE 2013',
      headline: 'Securing the supply chain that powers the energy sector.',
      text: 'Stream Holding builds and develops companies across Oil & Gas, Manpower and Utilities, combining global standards with a strong local presence.',
      primaryButton: { label: 'Explore our portfolio', href: '/portfolio' },
      secondaryButton: { label: 'Watch the company film', href: '/media' },
    },
  })
  await payload.updateGlobal({
    slug: 'homeFacts',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      facts: [
        { value: '2013', label: 'Year the group was formed' },
        { value: '100%', label: 'UAE national ownership' },
        { value: '3', unit: 'sectors', label: 'Oil & Gas, Manpower, Utilities' },
        { value: '3', unit: 'countries', label: 'UAE, Korea, USA' },
      ],
    },
  })
  await payload.updateGlobal({
    slug: 'aboutPage',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      eyebrow: 'About us',
      headline: 'Building companies with long-term potential.',
      paragraphs: [
        { text: 'Formed in 2013 as a 100% U.A.E. National Company, Stream Holding is committed to supporting the energy sector by securing the supply chain of specialized equipment and delivering high-quality services across Oil & Gas, Manpower, and Utilities industries.' },
        { text: 'With operations across the U.A.E. and through our international representative offices, we deliver high-quality services while driving transformative developments in everything we do.' },
        { text: 'Guided by strong values, operational excellence and strategic planning, we aim to achieve sustainable growth while creating meaningful, lasting impact on our local economy and presence worldwide.' },
      ],
      photo: mosque.id,
      highlight: { value: '2013', label: 'Formed as a 100% UAE national company' },
      badge: { title: '3 countries', text: 'UAE, Korea, USA' },
      pillars: [
        { title: 'Our vision', icon: 'eye', text: 'A fully integrated diversified holding company that powers sustainable growth across diverse industries.' },
        { title: 'Our mission', icon: 'target', text: 'We combine global standards with a strong local market presence and commitment.' },
        { title: 'Our values', icon: 'shield', text: 'We prioritize transparency, integrity and continuous improvement in everything we do.' },
      ],
    },
  })
  await payload.updateGlobal({
    slug: 'sectorsPage',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      eyebrow: 'What we do',
      headline: 'Three sectors, one integrated group.',
      text: 'High-quality services delivered across the industries that keep the energy sector running.',
    },
  })
  await payload.updateGlobal({
    slug: 'portfolioPage',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      portfolio: { eyebrow: 'Portfolio', headline: 'Trusted by partners and investors worldwide.' },
      cta: { title: 'Looking for a partner in the UAE energy sector?', text: 'Talk to our team in Abu Dhabi, Seoul or Houston.', button: { label: 'Get in touch', href: '/contact#message' } },
    },
  })
  await payload.updateGlobal({
    slug: 'mediaPage',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      eyebrow: 'Media',
      headline: 'Our work, in pictures and film.',
      featuredPoster: day.id,
      featuredTitle: 'Stream Holding company film',
      galleryTitle: 'Photo gallery',
    },
  })
  await payload.updateGlobal({
    slug: 'contactPage',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      eyebrow: 'Get in touch',
      headline: 'Three offices, one team.',
      formTitle: 'Send us a message',
      successMessage: 'Thank you. Your message has been sent and we will reply soon.',
      privacyNote: 'We use these details only to reply to you.',
    },
  })
  await payload.updateGlobal({
    slug: 'navigation',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      links: [
        { label: 'Home', href: '/' },
        { label: 'About', href: '/about' },
        { label: 'Sectors', href: '/sectors' },
        { label: 'Portfolio', href: '/portfolio' },
        { label: 'Media', href: '/media' },
        { label: 'Offices', href: '/contact#offices' },
      ],
      cta: { label: 'Get in touch', href: '/contact#message' },
      footerBlurb: 'A 100% UAE national holding company serving Oil & Gas, Manpower and Utilities since 2013.',
      footerGroups: [
        {
          title: 'Company',
          links: [
            { label: 'About us', href: '/about' },
            { label: 'Sectors', href: '/sectors' },
            { label: 'Portfolio', href: '/portfolio' },
            { label: 'Media', href: '/media' },
          ],
        },
        {
          title: 'Group sites',
          links: [
            { label: 'Stream Energy Development Korea', href: 'https://streamholding.kr/' },
            { label: 'Stream Energy Development USA', href: 'http://stream-usa.com/' },
            { label: 'Stream Recruitment', href: 'https://streamrecruitment.ae/' },
          ],
        },
      ],
      copyright: 'Stream Holding. All rights reserved.',
    },
  })
  await payload.updateGlobal({
    slug: 'siteSettings',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      siteName: 'Stream Holding',
      logo: logo.id,
      metaTitle: 'Stream Holding | Energy supply chain, manpower and utilities',
      metaDescription: 'Stream Holding is a 100% UAE national holding company, formed in 2013, serving Oil & Gas, Manpower and Utilities from Abu Dhabi, Seoul and Houston.',
      shareImage: dusk.id,
      alertEmail: 'info@streamdgroup.com',
      foundingYear: 2013,
    },
  })
  await payload.updateGlobal({
    slug: 'privacyPage',
    overrideAccess: true,
    data: {
      ...PUBLISHED,
      headline: 'Privacy policy',
      lastUpdated: new Date().toISOString(),
      body: await privacyBody(await config),
    },
  })

  payload.logger.info(`Seed complete. Sign in at /admin as ${email} (password is in .env).`)
}

// `payload run` exits as soon as this module finishes loading, so wait here.
try {
  await run()
} catch (err) {
  console.error(err)
  process.exit(1)
}
