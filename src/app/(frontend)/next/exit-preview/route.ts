import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

/** Turns draft preview off and returns to the page. */
export async function GET(req: Request) {
  const path = new URL(req.url).searchParams.get('path') || '/'
  const draft = await draftMode()
  draft.disable()
  redirect(path.startsWith('/') && !path.startsWith('//') ? path : '/')
}
