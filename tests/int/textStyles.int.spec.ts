import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

import {
  cleanTextStyles,
  contrast,
  FONTS,
  inkOn,
  PAGE_PARTS,
  PAGE_TEXTS,
  textStylesCss,
  type PageName,
  type PageText,
} from '@/lib/textStyles'

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), 'utf8')
const pages = Object.keys(PAGE_TEXTS) as PageName[]
const texts = pages.flatMap((page) => PAGE_TEXTS[page] as readonly PageText[])

/** Every value a CSS variable gets in this CSS. */
const values = (css: string, name: string) => [...css.matchAll(new RegExp(`--${name}:([^;}]+)`, 'g'))].map((m) => m[1])

describe('checking what the admin portal saved', () => {
  it('keeps the settings we know, within their limits', () => {
    const saved = { headline: { font: 'lora', size: 900, weight: 600, colour: '#0B1F3A' }, clock: { size: 1 }, headings: { size: 120 } }
    expect(cleanTextStyles(saved, 'home')).toEqual({
      headline: { font: 'lora', size: 160, weight: 600, colour: '#0b1f3a' },
      clock: { size: 60 },
      headings: { size: 120 },
    })
  })

  it.each([
    ['nothing at all', null],
    ['a list', [{ size: 120 }]],
    ['plain words', 'headline'],
    ['a text from another page', { 'film-title': { size: 120 } }],
    ['a font we do not have', { headline: { font: 'comic' } }],
    ['a name every object has', { headline: { font: 'constructor' }, constructor: { size: 120 } }],
    ['a weight we do not have', { headline: { weight: 950 } }],
    ['a size that is not a number', { headline: { size: '120' } }],
    ['a colour by name', { headline: { colour: 'red' } }],
    ['code in place of a colour', { headline: { colour: '#fff;}</style><script>alert(1)</script>' } }],
  ])('drops %s', (_case, saved) => {
    expect(cleanTextStyles(saved, 'home')).toEqual({})
    expect(textStylesCss('.page-home', 'home', saved, saved)).toBe('')
  })

  it('gives cards, bands and other parts a colour only', () => {
    expect(cleanTextStyles({ cards: { colour: '#fdf0d0', size: 120, font: 'lora' } }, 'contact')).toEqual({ cards: { colour: '#fdf0d0' } })
  })
})

describe('the CSS of a page', () => {
  it('has only what was changed', () => {
    expect(textStylesCss('.page-about', 'about', { headline: { size: 120 } }, null)).toBe('.page-about{--headline-size:1.2}')
  })

  it('lets a page win over the whole website, and one text over its group', () => {
    const site = { headings: { font: 'poppins', weight: 600 }, texts: { size: 110 } }
    const css = textStylesCss('.page-about', 'about', { headings: { font: 'lora' }, text: { size: 90 } }, site)
    expect(values(css, 'head')).toEqual([FONTS.lora.css])
    expect(values(css, 'headline-weight')).toEqual(['600'])
    expect(values(css, 'text-size')).toEqual(['0.9'])
    expect(values(css, 'eyebrow-size')).toEqual(['1.1'])
  })

  it('keeps small places from growing too much', () => {
    expect(values(textStylesCss('.menu', 'menu', { texts: { size: 160 } }, null), 'menu-size')).toEqual(['1.2'])
  })

  it('shows a light colour in the light theme only, and a dark one in both but not on paper', () => {
    const light = textStylesCss('.page-contact', 'contact', { cards: { colour: '#fdf0d0' } }, null)
    expect(light).toContain(":root:not([data-theme='dark']) .page-contact:not(.on-dark){--cards-fill:#fdf0d0}")
    expect(light).not.toContain('@media screen')
    const dark = textStylesCss('.page-contact', 'contact', { cards: { colour: '#14532d' } }, null)
    expect(dark).toMatch(/^@media screen\{\.page-contact\{--cards-fill:#14532d\}/)
  })

  it('turns the words of a button white or navy, whichever reads better', () => {
    expect(values(textStylesCss('.page-contact', 'contact', { button: { colour: '#0b1f3a' } }, null), 'button-ink')).toEqual(['#ffffff'])
    expect(values(textStylesCss('.page-contact', 'contact', { button: { colour: '#e0b872' } }, null), 'button-ink')).toEqual(['#0b1f3a'])
  })

  it('gives dark words on a photo a light glow', () => {
    const css = (colour: string) => textStylesCss('.page-home', 'home', { headline: { colour } }, null)
    expect(css('#0b1f3a')).toContain('--headline-shadow:')
    expect(css('#e0b872')).not.toContain('--headline-shadow:')
  })

  // The brand colours, and some that are hard to combine.
  const colours = ['#0b1f3a', '#1769b5', '#7cc4f5', '#e0b872', '#4a5868', '#ffffff', '#5b21b6', '#14532d', '#b91c1c', '#facc15', '#7c2d12', '#e3f0fc']

  it.each(colours)('keeps every word readable on %s, whatever the other colours are', (background) => {
    // On a few middle tones neither white nor navy reads well. The admin portal warns about those.
    expect(contrast(inkOn(background), background)).toBeGreaterThan(4.5)
    for (const accent of colours) {
      const page = textStylesCss('.page-privacy', 'privacy', { accent: { colour: accent } }, null, background)
      const own = page.match(new RegExp(`background:${background};[^}]*`))?.[0] ?? ''
      for (const name of ['text', 'muted', 'accent', 'bad']) {
        const [colour] = values(own, name)
        expect(contrast(colour, background), `${name} ${colour}, links ${accent}`).toBeGreaterThanOrEqual(4.5)
      }
      const band = textStylesCss('.site-footer', 'menu', { band: { colour: background }, texts: { colour: accent }, headings: { colour: accent } }, null)
      for (const name of ['band-ink', 'band-text', 'band-accent', 'footer-text-colour', 'footer-name-colour', 'footer-title-colour']) {
        expect(contrast(values(band, name)[0], background), `${name}, words ${accent}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})

// The admin portal offers these settings, and styles.css draws them. A new one has to be added in both places.
describe('styles.css', () => {
  const css = read('src/app/(frontend)/styles.css')
  const used = new Set([...css.matchAll(/var\(--([a-z-]+)/g)].map((m) => m[1]))

  it('draws the font, size, weight and colour of every text', () => {
    const wanted = texts.flatMap(({ key, fill, on }) => [
      ...['font', 'size', 'weight'].map((setting) => `${key}-${setting}`),
      ...(fill ? [`${key}-fill`, `${key}-ink`] : [`${key}-colour`]),
      ...(on === 'photo' ? [`${key}-shadow`] : []),
    ])
    expect(wanted.filter((name) => !used.has(name))).toEqual([])
  })

  it('draws the colour of every part', () => {
    const wanted = Object.values(PAGE_PARTS).flatMap((parts) => parts.map(({ key }) => (key === 'accent' ? key : `${key}-fill`)))
    expect(wanted.filter((name) => !used.has(name))).toEqual([])
  })

  it('has no setting that the admin portal does not offer', () => {
    const known = new Set<string>(texts.map(({ key }) => key))
    const settings = [...used].filter((name) => /-(font|size|weight|colour|colour-panel)$/.test(name))
    expect(settings.filter((name) => !known.has(name.replace(/-(font|size|weight|colour|colour-panel)$/, '')))).toEqual([])
  })
})

it('loads every font that can be chosen', () => {
  const loaded = read('src/lib/fonts.ts')
  for (const { css } of Object.values(FONTS)) expect(loaded).toContain(`variable: '${css.match(/--font-[a-z-]+/)?.[0]}'`)
})
