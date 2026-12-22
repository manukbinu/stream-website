'use client'

import React, { useLayoutEffect, useSyncExternalStore } from 'react'

import { applyTheme, chooseTheme, currentTheme, watchTheme, type Theme } from '@/lib/theme'

import { MoonIcon, SunIcon } from './Icons'

/** Switches the website between its light and dark theme. styles.css shows the icon of the theme it switches to. */
export const ThemeToggle = () => {
  const theme = useSyncExternalStore<Theme>(watchTheme, currentTheme, () => 'light')
  const dark = theme === 'dark'

  // In development React mounts everything twice and clears the attribute the <head> script set. This puts it
  // back; in production it changes nothing.
  useLayoutEffect(applyTheme, [])

  return (
    <button
      type="button"
      className="tool-btn theme-btn"
      aria-label="Dark theme"
      aria-pressed={dark}
      title={dark ? 'Switch to the light theme' : 'Switch to the dark theme'}
      onClick={() => chooseTheme(dark ? 'light' : 'dark')}
    >
      <SunIcon size={21} className="icon-sun" />
      <MoonIcon size={21} className="icon-moon" />
    </button>
  )
}
