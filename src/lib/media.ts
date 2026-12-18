/**
 * Uploaded files are served by this site at /api/media/file/…; Payload returns them as absolute URLs.
 * Turning them into paths keeps the image optimiser on the same server and survives a change of domain.
 */
export const mediaSrc = (url?: string | null): string => {
  if (!url) return ''
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  if (base && url.startsWith(`${base}/`)) return url.slice(base.length)
  try {
    const parsed = new URL(url)
    if (parsed.pathname.startsWith('/api/media/file/')) return parsed.pathname + parsed.search
  } catch {
    // Already a path.
  }
  return url
}
