import React from 'react'

import { asMedia, loadGlobal } from '@/lib/data'
import { isColour, isDarkColour, partColour, textStylesCss, type PageName } from '@/lib/textStyles'
import type { AboutPage } from '@/payload-types'

import { CmsImage } from './CmsImage'

type SheetProps = { scope: string; page: PageName; settings: unknown; background?: string | null }

/** The fonts, sizes and colours chosen in the admin portal for one part of the website, as CSS. */
export const TextStyleSheet = async ({ scope, page, settings, background }: SheetProps) => {
  const site = await loadGlobal('siteSettings')
  const css = textStylesCss(scope, page, settings, site.textStyles, background)
  // Only checked values reach this point: see cleanTextStyles.
  return css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null
}

type Props = {
  name: PageName
  /** The page's Background settings. */
  backdrop?: AboutPage['backdrop']
  textStyles?: unknown
  children: React.ReactNode
}

/** Wraps a page in its own settings from the admin portal: background photo or colour, fonts, sizes and colours. */
export const PageFrame = async ({ name, backdrop, textStyles, children }: Props) => {
  const site = await loadGlobal('siteSettings')
  const cards = partColour(name, 'cards', textStyles, site.textStyles)
  const media = asMedia(backdrop?.photo)
  const photo = media?.url && media.mimeType?.startsWith('image/') ? media : null
  const colour = !photo && isColour(backdrop?.colour) ? backdrop.colour : null
  const dark = photo ? backdrop?.look === 'dark' : Boolean(colour && isDarkColour(colour))

  const classes = [
    'page',
    `page-${name}`,
    photo && 'has-photo',
    colour && 'has-colour',
    dark && 'on-dark',
    cards && isDarkColour(cards) && 'dark-cards',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <TextStyleSheet scope={`.page-${name}`} page={name} settings={textStyles} background={colour} />
      {photo ? (
        <div className={`backdrop${backdrop?.area === 'top' ? ' top' : ''}`} aria-hidden="true">
          <CmsImage media={photo} fill preload sizes="100vw" alt="" />
          <div className="backdrop-veil" style={{ opacity: Math.min(95, Math.max(0, backdrop?.fade ?? 85)) / 100 }} />
        </div>
      ) : null}
      {children}
    </div>
  )
}
