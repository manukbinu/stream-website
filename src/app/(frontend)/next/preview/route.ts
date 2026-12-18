import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * Turns on draft preview for a signed-in admin user, then opens the page.
 * The admin's live preview pane calls this with the secret from the server config.
 */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const path = url.searchParams.get('path') || '/'
  const secret = url.searchParams.get('secret')

  if (!process.env.PREVIEW_SECRET || secret !== process.env.PREVIEW_SECRET) {
    return new Response('Preview is not allowed.', { status: 403 })
  }
  if (!path.startsWith('/') || path.startsWith('//')) {
    return new Response('Invalid preview path.', { status: 400 })
  }

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  const draft = await draftMode()
  if (!user) {
    draft.disable()
    return new Response('Sign in to the admin portal to preview drafts.', { status: 403 })
  }

  draft.enable()
  redirect(path)
}
