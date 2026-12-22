import path from 'path'
import { getPayload, handleEndpoints, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { PUBLISH_DENIED } from '@/hooks/publishRule'
import { checkContact } from '@/lib/contact'
import { privacyBody } from '@/seed/privacy'
import type { User } from '@/payload-types'

let payload: Payload
let owner: User
let editor: User
let publisher: User
let viewer: User

const password = 'Test-password-123'
const makeUser = (email: string, data: Partial<User>) =>
  payload.create({ collection: 'users', data: { name: email.split('@')[0], email, password, role: 'editor', ...data } }) as Promise<User>

const form = (values: Record<string, string>) => {
  const f = new FormData()
  for (const [k, v] of Object.entries(values)) f.set(k, v)
  return f
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  owner = await makeUser('owner@int.test', { role: 'owner' })
  editor = await makeUser('editor@int.test', { role: 'editor', canPublish: false })
  publisher = await makeUser('publisher@int.test', { role: 'editor', canPublish: true })
  viewer = await makeUser('viewer@int.test', { role: 'viewer' })
})

describe('signing in', () => {
  const HOUR = 60 * 60 * 1000
  const refresh = (token: string) =>
    handleEndpoints({
      config,
      request: new Request('http://localhost:3000/api/users/refresh-token', {
        method: 'POST',
        headers: { Authorization: `JWT ${token}` },
      }),
    })
  /** Signs in, then moves the start of that session back by some hours. */
  const signedInHoursAgo = async (hours: number) => {
    const { token, exp } = await payload.login({ collection: 'users', data: { email: 'viewer@int.test', password } })
    const user = await payload.db.findOne<User>({ collection: 'users', where: { id: { equals: viewer.id } } })
    const sessions = user!.sessions!
    const latest = sessions[sessions.length - 1]
    latest.createdAt = new Date(Date.now() - hours * HOUR).toISOString()
    await payload.db.updateOne({ collection: 'users', id: viewer.id, data: { ...user, sessions } })
    return { token: token!, exp: exp! }
  }

  it('lasts 24 hours', async () => {
    const { exp } = await signedInHoursAgo(0)
    expect(Math.abs(exp * 1000 - (Date.now() + 24 * HOUR))).toBeLessThan(10_000)
  })

  it('is not extended by activity', async () => {
    const { token } = await signedInHoursAgo(23)
    const response = await refresh(token)
    expect(response.status).toBe(200)
    const { exp, refreshedToken } = await response.json()
    expect(Math.abs(exp * 1000 - (Date.now() + HOUR))).toBeLessThan(10_000)
    expect(JSON.parse(Buffer.from(refreshedToken.split('.')[1], 'base64url').toString()).exp).toBe(exp)
  })

  it('cannot be renewed after 24 hours', async () => {
    const { token } = await signedInHoursAgo(25)
    expect((await refresh(token)).status).toBe(403)
  })
})

describe('roles and publishing', () => {
  it('lets an owner publish the hero', async () => {
    const hero = await payload.updateGlobal({
      slug: 'hero',
      data: { headline: 'Published by the owner', _status: 'published' },
      user: owner,
      overrideAccess: false,
    })
    expect(hero.headline).toBe('Published by the owner')
  })

  it('lets an editor save a draft but not publish', async () => {
    await expect(
      payload.updateGlobal({ slug: 'hero', data: { headline: 'Editor draft' }, draft: true, user: editor, overrideAccess: false }),
    ).resolves.toBeTruthy()
    await expect(
      payload.updateGlobal({ slug: 'hero', data: { headline: 'Editor publish', _status: 'published' }, user: editor, overrideAccess: false }),
    ).rejects.toThrow(PUBLISH_DENIED)
  })

  it('lets an editor who was given publishing rights publish', async () => {
    const hero = await payload.updateGlobal({
      slug: 'hero',
      data: { headline: 'Published by an editor', _status: 'published' },
      user: publisher,
      overrideAccess: false,
    })
    expect(hero._status).toBe('published')
  })

  it('stops a viewer from changing anything', async () => {
    await expect(
      payload.updateGlobal({ slug: 'hero', data: { headline: 'Viewer edit' }, draft: true, user: viewer, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('applies the same rule to collections', async () => {
    const data = { name: 'Test sector', description: 'Test', icon: 'globe' as const }
    await expect(
      payload.create({ collection: 'sectors', data: { ...data, _status: 'published' }, user: editor, overrideAccess: false }),
    ).rejects.toThrow(PUBLISH_DENIED)
    const draft = await payload.create({ collection: 'sectors', data, draft: true, user: editor, overrideAccess: false })
    expect(draft._status).toBe('draft')
  })

  it('keeps settings and users for the owner', async () => {
    await expect(
      payload.updateGlobal({ slug: 'siteSettings', data: { siteName: 'Changed' }, draft: true, user: publisher, overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.create({ collection: 'users', data: { name: 'x', email: 'x@int.test', password, role: 'owner' }, user: publisher, overrideAccess: false }),
    ).rejects.toThrow()
  })
})

describe('what visitors can see', () => {
  it('shows visitors the published hero, never a draft', async () => {
    await payload.updateGlobal({ slug: 'hero', data: { headline: 'Unpublished idea' }, draft: true, user: owner, overrideAccess: false })
    const asVisitor = await payload.findGlobal({ slug: 'hero', overrideAccess: false })
    const asVisitorDraft = await payload.findGlobal({ slug: 'hero', draft: true, overrideAccess: false })
    const asEditor = await payload.findGlobal({ slug: 'hero', draft: true, user: editor, overrideAccess: false })
    expect(asVisitor.headline).toBe('Published by an editor')
    expect(asVisitorDraft.headline).toBe('Published by an editor')
    expect(asEditor.headline).toBe('Unpublished idea')
  })

  it('hides draft list items from visitors', async () => {
    const res = await payload.find({ collection: 'sectors', overrideAccess: false })
    expect(res.docs.find((d) => d.name === 'Test sector')).toBeUndefined()
  })

  it('keeps the inbox private and closed to direct writes', async () => {
    await expect(payload.find({ collection: 'messages', overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.create({ collection: 'messages', data: { name: 'Bot', email: 'bot@int.test', message: 'Spam spam spam' }, overrideAccess: false }),
    ).rejects.toThrow()
    const own = await payload.find({ collection: 'messages', user: viewer, overrideAccess: false })
    expect(own.docs).toBeInstanceOf(Array)
  })
})

describe('media library', () => {
  it('refuses to delete a file the website is using', async () => {
    const file = await payload.create({
      collection: 'media',
      data: { alt: 'Test logo' },
      filePath: path.resolve(process.cwd(), 'src/seed/images/logo.png'),
      overrideAccess: true,
    })
    await payload.updateGlobal({ slug: 'siteSettings', data: { siteName: 'Stream Holding', logo: file.id, _status: 'published' } })
    await expect(payload.delete({ collection: 'media', id: file.id, overrideAccess: true })).rejects.toThrow(/in use|used/i)

    await payload.updateGlobal({ slug: 'siteSettings', data: { siteName: 'Stream Holding', logo: null, _status: 'published' } })
    await expect(payload.delete({ collection: 'media', id: file.id, overrideAccess: true })).resolves.toBeTruthy()
  })
})

describe('the look of a page', () => {
  const contact = (data: Record<string, unknown>, user: User, draft = false) =>
    payload.updateGlobal({ slug: 'contactPage', data: { headline: 'Contact', ...data, ...(draft ? {} : { _status: 'published' }) }, draft, user, overrideAccess: false })

  it('reaches visitors when it is published, not before', async () => {
    const look = { headline: { font: 'lora', size: 120, colour: '#1769b5' }, cards: { colour: '#fdf0d0' } }
    await contact({ textStyles: look, backdrop: { colour: '#f3f6fa' } }, publisher)
    await contact({ textStyles: { headline: { size: 60 } }, backdrop: { colour: '#0b1f3a' } }, editor, true)
    const asVisitor = await payload.findGlobal({ slug: 'contactPage', overrideAccess: false })
    expect(asVisitor.textStyles).toEqual(look)
    expect(asVisitor.backdrop?.colour).toBe('#f3f6fa')
  })

  it.each([
    ['a font we do not have', { textStyles: { headline: { font: 'comic' } } }],
    ['a text of another page', { textStyles: { 'film-title': { size: 120 } } }],
    ['code in place of a colour', { textStyles: { cards: { colour: 'red}body{display:none' } } }],
    ['code in place of a background colour', { backdrop: { colour: 'red}body{display:none' } }],
  ])('refuses %s', async (_case, data) => {
    await expect(contact(data, owner)).rejects.toThrow()
  })

  it('follows the same rules as the content', async () => {
    const textStyles = { headings: { font: 'poppins' } }
    await expect(contact({ textStyles }, editor)).rejects.toThrow(PUBLISH_DENIED)
    await expect(contact({ textStyles }, viewer, true)).rejects.toThrow()
    const wholeSite = (user: User) =>
      payload.updateGlobal({ slug: 'siteSettings', data: { siteName: 'Stream Holding', textStyles, _status: 'published' }, user, overrideAccess: false })
    await expect(wholeSite(publisher)).rejects.toThrow()
    await expect(wholeSite(owner)).resolves.toMatchObject({ textStyles })
  })

  it('keeps a background photo from being deleted, even while it is only in a draft', async () => {
    const photo = await payload.create({
      collection: 'media',
      data: { alt: 'Test background' },
      filePath: path.resolve(process.cwd(), 'src/seed/images/logo.png'),
      overrideAccess: true,
    })
    const remove = () => payload.delete({ collection: 'media', id: photo.id, overrideAccess: true })

    await contact({ backdrop: { photo: photo.id } }, editor, true)
    await expect(remove()).rejects.toThrow('Contact page background')
    await contact({ backdrop: { photo: photo.id, fade: 80 } }, owner)
    await expect(remove()).rejects.toThrow('Contact page background')
    await expect(contact({ backdrop: { photo: photo.id, fade: 200 } }, owner)).rejects.toThrow()
    await contact({ backdrop: { photo: null } }, owner)
    await expect(remove()).resolves.toBeTruthy()
  })
})

describe('privacy policy page', () => {
  type Node = { type: string; tag?: string; fields?: { url?: string }; children?: Node[] }
  const flatten = (nodes: Node[] = []): Node[] => nodes.flatMap((n) => [n, ...flatten(n.children)])

  it('turns the starter text into headings, a list and email links', async () => {
    const body = await privacyBody(await config)
    const nodes = flatten(body.root.children as Node[])
    expect(nodes.filter((n) => n.type === 'heading' && n.tag === 'h2')).toHaveLength(7)
    expect(nodes.some((n) => n.type === 'list')).toBe(true)
    expect(nodes.filter((n) => n.type === 'link' && n.fields?.url === 'mailto:info@streamdgroup.com')).toHaveLength(2)
  })

  it('shows visitors the published policy, never a draft', async () => {
    const body = await privacyBody(await config)
    const published = { headline: 'Privacy policy', lastUpdated: new Date().toISOString(), body, _status: 'published' as const }
    await payload.updateGlobal({ slug: 'privacyPage', data: published, user: owner, overrideAccess: false })
    await payload.updateGlobal({ slug: 'privacyPage', data: { headline: 'Draft policy' }, draft: true, user: editor, overrideAccess: false })
    const asVisitor = await payload.findGlobal({ slug: 'privacyPage', overrideAccess: false })
    const asEditor = await payload.findGlobal({ slug: 'privacyPage', draft: true, user: editor, overrideAccess: false })
    expect(asVisitor.headline).toBe('Privacy policy')
    expect(asEditor.headline).toBe('Draft policy')
  })
})

describe('contact form checks', () => {
  it('asks for the required fields', () => {
    const res = checkContact(form({}))
    expect(res.ok).toBe(false)
    if (!res.ok) expect(Object.keys(res.errors ?? {}).sort()).toEqual(['email', 'message', 'name'])
  })

  it('rejects a bad email and a bad phone number', () => {
    const res = checkContact(form({ name: 'A', email: 'not-an-email', phone: 'call me', message: 'Hello there, team.' }))
    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.errors?.email).toBeTruthy()
      expect(res.errors?.phone).toBeTruthy()
    }
  })

  it('accepts a good message and trims it', () => {
    const res = checkContact(form({ name: '  Sara  ', email: 'sara@example.com', phone: '+971 2 444 4405', message: '  We would like a quote.  ' }))
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.data).toEqual({ name: 'Sara', email: 'sara@example.com', phone: '+971 2 444 4405', subject: undefined, message: 'We would like a quote.' })
    }
  })
})
