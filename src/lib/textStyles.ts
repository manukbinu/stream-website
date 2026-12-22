/**
 * Fonts, text sizes, weights and colours that can be changed for each page in the admin portal.
 *
 * Every kind of text has a key, such as "headline". styles.css draws it from --headline-font, --headline-size,
 * --headline-weight and --headline-colour, and falls back to the original design when they are not set. Buttons,
 * cards and other parts take a colour too: --button-fill, with --button-ink for the words on it. This file lists
 * the texts and parts of each page, checks what the admin portal saved, and writes those settings as CSS.
 *
 * The website, the admin portal and the Payload config all use it, so it must stay free of server code and of
 * next/font (the fonts themselves are loaded in fonts.ts).
 */

export const FONTS = {
  grotesk: { label: 'Space Grotesk', note: 'original headings', css: 'var(--font-grotesk), system-ui, sans-serif' },
  inter: { label: 'Inter', note: 'original text', css: 'var(--font-inter), system-ui, sans-serif' },
  poppins: { label: 'Poppins', note: 'round, friendly', css: 'var(--font-poppins), system-ui, sans-serif' },
  montserrat: { label: 'Montserrat', note: 'wide, modern', css: 'var(--font-montserrat), system-ui, sans-serif' },
  manrope: { label: 'Manrope', note: 'soft, modern', css: 'var(--font-manrope), system-ui, sans-serif' },
  raleway: { label: 'Raleway', note: 'light, elegant', css: 'var(--font-raleway), system-ui, sans-serif' },
  roboto: { label: 'Roboto', note: 'neutral', css: 'var(--font-roboto), system-ui, sans-serif' },
  openSans: { label: 'Open Sans', note: 'easy to read', css: 'var(--font-open-sans), system-ui, sans-serif' },
  lato: { label: 'Lato', note: 'warm, clean', css: 'var(--font-lato), system-ui, sans-serif' },
  oswald: { label: 'Oswald', note: 'tall, narrow', css: 'var(--font-oswald), system-ui, sans-serif' },
  playfair: { label: 'Playfair Display', note: 'classic, for headings', css: 'var(--font-playfair), Georgia, serif' },
  merriweather: { label: 'Merriweather', note: 'classic, for text', css: 'var(--font-merriweather), Georgia, serif' },
  lora: { label: 'Lora', note: 'classic, light', css: 'var(--font-lora), Georgia, serif' },
  cairo: { label: 'Cairo', note: 'also has Arabic letters', css: 'var(--font-cairo), system-ui, sans-serif' },
} as const

export type FontKey = keyof typeof FONTS

export const WEIGHTS = { 400: 'Normal', 500: 'Medium', 600: 'Semi-bold', 700: 'Bold' } as const

/** What can be set for one kind of text. Anything left out keeps the original design. */
export type TextStyle = {
  font?: FontKey
  /** In percent of the original size. */
  size?: number
  weight?: keyof typeof WEIGHTS
  /** Like #0b1f3a. */
  colour?: string
}

export type TextStyles = Record<string, TextStyle>

/** One kind of text on a page. */
export type PageText = {
  key: string
  label: string
  kind: 'heading' | 'text'
  /** Its original size on a computer screen, in pixels. */
  px: number
  /** What it sits on, when that is not the page itself. */
  on?: Area
  /** Its colour paints the button or label behind the words. */
  fill?: boolean
  /** The largest size in percent, where there is little room. */
  max?: number
}

/**
 * A part of a page that words sit on. Cards and the menu bar are light in the light theme. Panels (dark cards), bands
 * (the film area and the footer) and photos (the Home hero, the film) are dark in both.
 */
export type Area = 'cards' | 'header' | 'panel' | 'band' | 'photo'

/** A part of a page that has a colour but no words of its own to style. "accent" colours links and icons. */
export type PagePart = { key: Exclude<Area, 'photo'> | 'accent' | 'button'; label: string }

/** Settings for a whole page at once. A setting for one kind of text wins over these. */
export const GROUPS = {
  headings: 'All headings',
  texts: 'All other text',
} as const

export const MIN_SIZE = 60
export const MAX_SIZE = 160

const eyebrow = { key: 'eyebrow', label: 'Small line above the headline', kind: 'text', px: 13 } as const
const headline = { key: 'headline', label: 'Headline', kind: 'heading' } as const

export const PAGE_TEXTS = {
  home: [
    { ...eyebrow, on: 'photo' },
    { ...headline, px: 62, on: 'photo' },
    { key: 'lead', label: 'Supporting text', kind: 'text', px: 19, on: 'photo' },
    { key: 'button', label: 'Buttons', kind: 'text', px: 16, fill: true, max: 130 },
    { key: 'clock', label: 'Office clocks', kind: 'text', px: 17, fill: true, max: 115 },
  ],
  homeFacts: [
    { key: 'figure', label: 'Figures', kind: 'heading', px: 40, on: 'panel' },
    { key: 'figure-label', label: 'Words under the figures', kind: 'text', px: 15, on: 'panel' },
  ],
  about: [
    eyebrow,
    { ...headline, px: 48 },
    { key: 'text', label: 'Paragraphs', kind: 'text', px: 17 },
    { key: 'highlight', label: 'Highlight card: figure', kind: 'heading', px: 40, on: 'panel' },
    { key: 'highlight-text', label: 'Highlight card: words', kind: 'text', px: 15, on: 'panel' },
    { key: 'badge', label: 'Small badge: title', kind: 'heading', px: 17, on: 'cards', max: 130 },
    { key: 'badge-text', label: 'Small badge: words', kind: 'text', px: 13, on: 'cards', max: 130 },
    { key: 'card-title', label: 'Vision, mission and values: titles', kind: 'heading', px: 26, on: 'cards' },
    { key: 'card-text', label: 'Vision, mission and values: text', kind: 'text', px: 17, on: 'cards' },
  ],
  sectors: [
    eyebrow,
    { ...headline, px: 46 },
    { key: 'lead', label: 'Introduction', kind: 'text', px: 18 },
    { key: 'card-title', label: 'Sector names', kind: 'heading', px: 23, on: 'cards' },
    { key: 'card-text', label: 'Sector descriptions', kind: 'text', px: 16, on: 'cards' },
  ],
  portfolio: [
    eyebrow,
    { ...headline, px: 46 },
    { key: 'card-title', label: 'Company names', kind: 'heading', px: 17, on: 'cards' },
    { key: 'card-text', label: 'Company websites', kind: 'text', px: 14, on: 'cards' },
    { key: 'tag', label: 'Country tags', kind: 'text', px: 12, fill: true, max: 130 },
    { key: 'cta-title', label: 'Call to action: title', kind: 'heading', px: 18, on: 'panel' },
    { key: 'cta-text', label: 'Call to action: text', kind: 'text', px: 15, on: 'panel' },
  ],
  media: [
    { ...eyebrow, on: 'band' },
    { ...headline, px: 46, on: 'band' },
    { key: 'film-label', label: 'Small line on the film', kind: 'text', px: 12, on: 'photo' },
    { key: 'film-title', label: 'Film title', kind: 'heading', px: 22, on: 'photo' },
    { key: 'section', label: 'Gallery title', kind: 'heading', px: 46 },
    { key: 'caption', label: 'Photo captions', kind: 'text', px: 14 },
  ],
  contact: [
    eyebrow,
    { ...headline, px: 46 },
    { key: 'office-label', label: 'Office labels', kind: 'text', px: 12 },
    { key: 'office-city', label: 'Office cities', kind: 'heading', px: 24 },
    { key: 'text', label: 'Address, phone and email', kind: 'text', px: 16 },
    { key: 'office-time', label: 'Local time', kind: 'text', px: 14 },
    { key: 'form-title', label: 'Form title', kind: 'heading', px: 26, on: 'cards' },
    { key: 'form-label', label: 'Form labels', kind: 'text', px: 14, on: 'cards' },
    { key: 'button', label: 'Send button', kind: 'text', px: 16, fill: true, max: 130 },
    { key: 'note', label: 'Note under the form', kind: 'text', px: 14, on: 'cards' },
  ],
  privacy: [
    { ...headline, px: 46 },
    { key: 'date', label: 'Last updated line', kind: 'text', px: 15 },
    { key: 'section', label: 'Section headings', kind: 'heading', px: 24 },
    { key: 'text', label: 'Policy text', kind: 'text', px: 17 },
  ],
  menu: [
    { key: 'menu', label: 'Menu links', kind: 'text', px: 15, on: 'header', max: 120 },
    { key: 'menu-button', label: 'Menu button', kind: 'text', px: 15, fill: true, max: 120 },
    { key: 'footer-name', label: 'Footer: company name', kind: 'heading', px: 22, on: 'band' },
    { key: 'footer-title', label: 'Footer: column titles', kind: 'text', px: 12, on: 'band', max: 140 },
    { key: 'footer-text', label: 'Footer: text and links', kind: 'text', px: 15, on: 'band', max: 140 },
  ],
  missing: [
    eyebrow,
    { ...headline, px: 52 },
    { key: 'lead', label: 'Text', kind: 'text', px: 18 },
    { key: 'button', label: 'Button', kind: 'text', px: 16, fill: true, max: 130 },
  ],
} satisfies Record<string, PageText[]>

export type PageName = keyof typeof PAGE_TEXTS

export const PAGE_PARTS: Record<PageName | 'site', readonly PagePart[]> = {
  site: [
    { key: 'accent', label: 'Links and icons' },
    { key: 'button', label: 'Buttons' },
    { key: 'cards', label: 'Cards and forms' },
    { key: 'panel', label: 'Dark cards' },
  ],
  home: [],
  homeFacts: [{ key: 'panel', label: 'Panel behind the figures' }],
  about: [
    { key: 'accent', label: 'Icons' },
    { key: 'cards', label: 'Light cards' },
    { key: 'panel', label: 'Dark cards' },
  ],
  sectors: [
    { key: 'accent', label: 'Icons beside the names' },
    { key: 'cards', label: 'Cards' },
    { key: 'panel', label: 'Top of the cards' },
  ],
  portfolio: [
    { key: 'cards', label: 'Company cards' },
    { key: 'panel', label: 'Call to action card' },
  ],
  media: [{ key: 'band', label: 'Film area' }],
  contact: [
    { key: 'accent', label: 'Links' },
    { key: 'cards', label: 'Form' },
  ],
  privacy: [{ key: 'accent', label: 'Links' }],
  menu: [
    { key: 'accent', label: 'Current page in the menu' },
    { key: 'header', label: 'Menu bar' },
    { key: 'band', label: 'Footer' },
  ],
  missing: [],
}

// ---- Colours ----------------------------------------------------------------------------------------------

const HEX = /^#[0-9a-f]{6}$/i
export const isColour = (value: unknown): value is string => typeof value === 'string' && HEX.test(value)

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** How well two colours stand apart: 1 is the same, 21 is black on white. Text needs about 4.5, large text 3. */
export const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

const WHITE = '#ffffff'
const NAVY = '#0b1f3a'

export const isDarkColour = (hex: string) => contrast(hex, WHITE) > contrast(hex, NAVY)

/** The colour of words on this colour: white or navy, whichever reads better. */
export const inkOn = (hex: string) => (isDarkColour(hex) ? WHITE : NAVY)

/** The lightest of the site's dark backgrounds. Text that reads well on it reads well on all of them. */
export const DARK_BACKGROUND = '#163c69'

/**
 * The tone right around words on a photo, measured on the Home photo. Light words have a soft dark shadow there, and
 * dark words a light glow, so this is what a colour has to stand out from.
 */
export const photoTone = (colour?: string) => (colour && isDarkColour(colour) ? '#9aa0a8' : '#525f70')
const LIGHT_GLOW = '0 0 2px rgb(255 255 255/.7),0 1px 6px rgb(255 255 255/.65),0 0 20px rgb(255 255 255/.6)'

/** The colour itself, or a version closer to white or navy that can be read on this background. */
export const readableOn = (hex: string, background: string) => {
  const [from, to] = [channels(hex), channels(inkOn(background))]
  let colour = hex.toLowerCase()
  for (let step = 1; step <= 20 && contrast(colour, background) < 4.5; step++) {
    colour = `#${from.map((v, i) => Math.round(v + ((to[i] - v) * step) / 20).toString(16).padStart(2, '0')).join('')}`
  }
  return colour
}

// ---- Checking what was saved --------------------------------------------------------------------------------

const cleanStyle = (value: unknown, max: number, colourOnly = false): TextStyle | null => {
  if (!value || typeof value !== 'object') return null
  const { font, size, weight, colour } = value as Record<string, unknown>
  const style: TextStyle = {}
  if (!colourOnly) {
    if (typeof font === 'string' && Object.hasOwn(FONTS, font)) style.font = font as FontKey
    if (typeof size === 'number' && Number.isFinite(size)) style.size = Math.round(Math.min(max, Math.max(MIN_SIZE, size)) * 10) / 10
    if (typeof weight === 'number' && Object.hasOwn(WEIGHTS, weight)) style.weight = weight as TextStyle['weight']
  }
  if (isColour(colour)) style.colour = colour.toLowerCase()
  return Object.keys(style).length ? style : null
}

/** Keeps only settings the website knows, within their limits. Everything saved passes through here before use. */
export const cleanTextStyles = (value: unknown, page: PageName | 'site'): TextStyles => {
  const saved = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
  const texts: readonly PageText[] = page === 'site' ? [] : PAGE_TEXTS[page]
  const clean: TextStyles = {}
  const keep = (key: string, style: TextStyle | null) => {
    if (style) clean[key] = style
  }
  for (const group of Object.keys(GROUPS)) keep(group, cleanStyle(saved[group], MAX_SIZE))
  for (const text of texts) keep(text.key, cleanStyle(saved[text.key], text.max ?? MAX_SIZE))
  for (const part of PAGE_PARTS[page]) keep(part.key, cleanStyle(saved[part.key], MAX_SIZE, true))
  return clean
}

/** The colour chosen for a part of a page: its own, or the one for the whole website. */
export const partColour = (page: PageName, key: PagePart['key'], own: unknown, wholeSite: unknown): string | undefined =>
  cleanTextStyles(own, page)[key]?.colour ?? cleanTextStyles(wholeSite, 'site')[key]?.colour

// ---- Writing the CSS ----------------------------------------------------------------------------------------

/** A thin line that shows on this colour. */
const lineOn = (background: string) => `color-mix(in srgb,${inkOn(background)} 18%,transparent)`

/** The colour of a button or label, and of the words on it. */
const fillCss = (key: string, colour: string) => [
  `--${key}-fill:${colour}`,
  `--${key}-hover:color-mix(in srgb,${colour} 84%,${isDarkColour(colour) ? WHITE : '#000000'})`,
  `--${key}-ink:${inkOn(colour)}`,
]

/** The colour of a panel or band, and of the words, icons and lines on it. */
const areaCss = (key: string, colour: string) => {
  const [text, icon] = isDarkColour(colour) ? ['#d6e2f0', '#7cc4f5'] : ['#2a3848', '#1769b5']
  return [
    `--${key}-fill:${colour}`,
    `--${key}-ink:${inkOn(colour)}`,
    `--${key}-text:${readableOn(text, colour)}`,
    `--${key}-accent:${readableOn(icon, colour)}`,
    `--${key}-line:${lineOn(colour)}`,
  ]
}

/** The site's general colours for words, links and lines, adjusted so they can be read on this background. */
const wordsCss = (background: string, accent?: string) => {
  const [text, muted, link, bad] = isDarkColour(background)
    ? ['#cbd6e3', '#9fb0c4', '#7cc4f5', '#ff9d92']
    : ['#2a3848', '#4a5868', '#1769b5', '#b42318']
  const shade = (colour: string) => readableOn(colour, background)
  return [
    `--text:${shade(text)}`,
    `--muted:${shade(muted)}`,
    `--accent:${shade(accent ?? link)}`,
    `--accent-hover:${shade(accent ?? link)}`,
    `--bad:${shade(bad)}`,
    `--line:${lineOn(background)}`,
    `--line-2:${lineOn(background)}`,
  ]
}

/**
 * The CSS for one part of the website. `scope` is its selector; settings for the whole site apply first, then the
 * page's own. `background` is the page's own background colour.
 *
 * - A light colour for the page, a card or another area shows in the light theme only. A dark one shows in both.
 * - Words follow the colour they sit on, so they can always be read. Only a colour chosen for one kind of text is
 *   used exactly as chosen, wherever that text looks the way it did when it was chosen.
 */
export const textStylesCss = (scope: string, page: PageName, own: unknown, wholeSite: unknown, background?: string | null): string => {
  const site = cleanTextStyles(wholeSite, 'site')
  const mine = cleanTextStyles(own, page)
  const headings = { ...site.headings, ...mine.headings }
  const others = { ...site.texts, ...mine.texts }

  const rules: string[] = []
  const onScreen: string[] = [] // both themes, but not on paper: pages print on white
  const onLight: string[] = [] // the light theme only
  const onDark: string[] = [] // the dark theme, and pages that are always dark
  const cards: Record<'dark' | 'light', string[]> = { dark: [], light: [] }

  const areas: Partial<Record<Area | 'page', string>> = { page: background ?? undefined }
  const chosen = (key: PagePart['key']) => (PAGE_PARTS[page].some((p) => p.key === key) ? (mine[key]?.colour ?? site[key]?.colour) : undefined)
  const accent = chosen('accent')
  if (accent) {
    const dark = readableOn(accent, [background, chosen('header')].find((c) => c && isDarkColour(c)) ?? DARK_BACKGROUND)
    rules.push(`--accent:${accent}`, `--accent-hover:${accent}`)
    onDark.push(`--accent:${dark}`, `--accent-hover:${dark}`)
  }
  if (background) (isDarkColour(background) ? onScreen : onLight).push(`background:${background}`, ...wordsCss(background, accent))
  for (const key of ['cards', 'header', 'panel', 'band'] as const) {
    const colour = chosen(key)
    if (!colour) continue
    areas[key] = colour
    const css = isDarkColour(colour) ? onScreen : onLight
    if (key === 'panel' || key === 'band') css.push(...areaCss(key, colour))
    else css.push(`--${key}-fill:${colour}`)
    if (key === 'header') css.push(...wordsCss(colour, accent))
    if (key === 'cards') cards[isDarkColour(colour) ? 'dark' : 'light'] = wordsCss(colour, accent)
  }

  /** A text colour as it shows on an area, in the light theme and in the dark one. */
  const shades = (colour: string, area: Area | 'page', exact: boolean): [string, string] => {
    const behind = areas[area] ?? (area === 'photo' ? photoTone() : area === 'panel' || area === 'band' ? DARK_BACKGROUND : null)
    const sameInBoth = behind !== null && isDarkColour(behind)
    return [
      exact || !behind ? colour : readableOn(colour, behind),
      exact && sameInBoth ? colour : readableOn(colour, sameInBoth ? behind : DARK_BACKGROUND),
    ]
  }

  if (headings.font) rules.push(`--head:${FONTS[headings.font].css}`)
  if (others.font) rules.push(`--body:${FONTS[others.font].css}`, 'font-family:var(--body)')

  for (const text of PAGE_TEXTS[page] as readonly PageText[]) {
    const { key } = text
    const group = text.kind === 'heading' ? headings : others
    const style = mine[key] ?? {}
    const size = Math.min(style.size ?? group.size ?? 100, text.max ?? MAX_SIZE)
    const weight = style.weight ?? group.weight

    if (style.font) rules.push(`--${key}-font:${FONTS[style.font].css}`)
    if (size !== 100) rules.push(`--${key}-size:${size / 100}`)
    if (weight) rules.push(`--${key}-weight:${weight}`)

    if (text.fill) {
      const colour = style.colour ?? (key.endsWith('button') ? site.button?.colour : undefined)
      if (colour) onScreen.push(...fillCss(key, colour))
      continue
    }
    const colour = style.colour ?? group.colour
    if (!colour) continue
    const [light, dark] = shades(colour, text.on ?? 'page', Boolean(style.colour))
    rules.push(`--${key}-colour:${light}`)
    if (dark !== light) onDark.push(`--${key}-colour:${dark}`)
    if (text.on === 'photo' && isDarkColour(light)) rules.push(`--${key}-shadow:${LIGHT_GLOW}`)
    // The first of the three cards on the About page is a dark one: its words need their own shade.
    if (text.on === 'cards') {
      const [first, firstDark] = shades(colour, 'panel', false)
      rules.push(`--${key}-colour-panel:${first}`)
      if (firstDark !== first) onDark.push(`--${key}-colour-panel:${firstDark}`)
    }
  }

  const rule = (selector: string, css: string[]) => (css.length ? `${selector}{${css.join(';')}}` : '')
  const lightOnly = `:root:not([data-theme='dark']) ${scope}:not(.on-dark)`
  const screen = [
    rule(scope, onScreen),
    rule(`:root[data-theme='dark'] ${scope},${scope}.on-dark`, onDark),
    // .surface is on every card. Dark cards bring the colours of the dark theme with them: see styles.css.
    rule(`${scope}.dark-cards .surface`, cards.dark),
  ].join('')
  return [
    rule(scope, rules),
    rule(lightOnly, onLight),
    rule(`${lightOnly} .surface`, cards.light),
    screen ? `@media screen{${screen}}` : '',
  ].join('')
}
