/**
 * The website's light and dark theme.
 *
 * The theme is the data-theme attribute on <html>, and styles.css does the rest. Everyone starts in the light
 * theme, whatever their device is set to. A visitor's choice is kept in their own browser and never sent to the
 * server, so the pages can stay cached.
 */
export type Theme = 'light' | 'dark'

const KEY = 'stream-theme'

/**
 * Runs in <head> before anything is drawn, so a page never flashes the wrong colours.
 * It does the same as applyTheme below, as text, because it has to run before any other script has loaded.
 */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${KEY}")}catch(e){}document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light")})()`

const show = (theme: Theme) => document.documentElement.setAttribute('data-theme', theme)

const savedTheme = (): Theme => {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light' // This browser blocks storage.
  }
}

/** The theme on screen now. */
export const currentTheme = (): Theme => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')

/** Shows the visitor's saved theme, or light. */
export const applyTheme = () => show(savedTheme())

/** Shows a theme and remembers it, with a short fade where the browser can. */
export const chooseTheme = (theme: Theme) => {
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // This browser blocks storage: the choice lasts until the page is reloaded.
  }
  const prefersStillness = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersStillness || !('startViewTransition' in document)) show(theme)
  else document.startViewTransition(() => show(theme)).ready.catch(() => {})
}

/** Calls back whenever the theme changes: from the switch, or from another tab. */
export const watchTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  window.addEventListener('storage', applyTheme)
  return () => {
    observer.disconnect()
    window.removeEventListener('storage', applyTheme)
  }
}
