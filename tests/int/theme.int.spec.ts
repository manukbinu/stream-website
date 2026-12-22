import { afterEach, describe, expect, it, vi } from 'vitest'

import { applyTheme, chooseTheme, currentTheme, themeScript } from '@/lib/theme'

/** Stands in for the few browser features the theme uses. */
const visit = ({ saved, storageBlocked = false }: { saved?: string; storageBlocked?: boolean }) => {
  const store = new Map<string, string>(saved ? [['stream-theme', saved]] : [])
  const attributes = new Map<string, string>()
  const refuse = () => {
    throw new Error('Storage is blocked')
  }
  vi.stubGlobal('localStorage', {
    getItem: storageBlocked ? refuse : (key: string) => store.get(key) ?? null,
    setItem: storageBlocked ? refuse : (key: string, value: string) => store.set(key, value),
  })
  // Every test runs as if the device is set to dark, which must make no difference.
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('color-scheme: dark') }))
  vi.stubGlobal('document', {
    documentElement: {
      getAttribute: (name: string) => attributes.get(name) ?? null,
      setAttribute: (name: string, value: string) => attributes.set(name, value),
    },
  })
  return store
}

afterEach(() => vi.unstubAllGlobals())

// The page uses the script first and the function later. They must always agree, or the page would flash.
describe.each([
  ['the script in <head>', () => new Function(themeScript)()],
  ['applyTheme', applyTheme],
])('theme on arrival: %s', (_name, run) => {
  it.each([
    ['a first visit starts light', {}, 'light'],
    ['light saved', { saved: 'light' }, 'light'],
    ['dark saved', { saved: 'dark' }, 'dark'],
    ['a value we do not know', { saved: 'purple' }, 'light'],
    ['storage blocked', { storageBlocked: true }, 'light'],
  ])('%s', (_case, visitor, expected) => {
    visit(visitor)
    run()
    expect(currentTheme()).toBe(expected)
  })
})

describe('choosing a theme', () => {
  it('shows it and remembers it', () => {
    const store = visit({})
    chooseTheme('dark')
    expect(currentTheme()).toBe('dark')
    expect([...store.values()]).toEqual(['dark'])
  })

  it('still switches when the browser blocks storage', () => {
    visit({ storageBlocked: true })
    chooseTheme('dark')
    expect(currentTheme()).toBe('dark')
  })
})
