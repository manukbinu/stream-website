'use client'

import React, { useCallback, useSyncExternalStore } from 'react'

const format = (zone: string) => {
  try {
    return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone }).format(new Date())
  } catch {
    return ''
  }
}

const subscribe = (tick: () => void) => {
  const t = window.setInterval(tick, 15000)
  return () => window.clearInterval(t)
}

/** The current time in an office's time zone. Pages are cached, so the time is filled in by the browser. */
export const OfficeTime = ({ zone }: { zone: string }) => {
  const read = useCallback(() => format(zone), [zone])
  const now = useSyncExternalStore(subscribe, read, () => '')
  return <time>{now}</time>
}
