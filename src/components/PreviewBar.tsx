'use client'

import React, { useSyncExternalStore } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'

/**
 * Shown while a signed-in editor previews drafts. Inside the admin's live preview pane only the
 * refresh listener runs; in a normal tab a bar explains the mode and offers a way out.
 */
const noop = () => () => {}

export const PreviewBar = () => {
  const router = useRouter()
  const pathname = usePathname()
  // Inside the admin's live preview pane the page sits in a frame.
  const framed = useSyncExternalStore(
    noop,
    () => window.self !== window.top,
    () => true,
  )

  return (
    <>
      <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={process.env.NEXT_PUBLIC_SERVER_URL || ''} />
      {framed ? null : (
        <div className="preview-bar" role="status">
          <span>Preview: you are seeing unpublished drafts.</span>
          <a href={`/next/exit-preview?path=${encodeURIComponent(pathname)}`}>Exit preview</a>
        </div>
      )}
    </>
  )
}
