'use client'

import React, { useState } from 'react'
import { useField, useFormFields } from '@payloadcms/ui'
import type { JSONFieldClientProps } from 'payload'

import { fontVariables } from '@/lib/fonts'
import {
  cleanTextStyles,
  FONTS,
  GROUPS,
  inkOn,
  isColour,
  isDarkColour,
  MAX_SIZE,
  MIN_SIZE,
  PAGE_PARTS,
  PAGE_TEXTS,
  photoTone,
  WEIGHTS,
  type FontKey,
  type PageName,
  type PageText,
  type TextStyle,
  type TextStyles,
} from '@/lib/textStyles'

import { ColourPicker } from './ColourPicker'
import './fields.css'

const NAVY = '#0b1f3a'

type SizeProps = { label: string; percent: number; px?: number; max: number; disabled: boolean; onChange: (percent: number) => void }

/** A slider and a number: in pixels for one text, in percent for a group of texts. */
const Size = ({ label, percent, px, max, disabled, onChange }: SizeProps) => {
  // What is being typed, until it is a size we can use.
  const [typed, setTyped] = useState<string | null>(null)
  const low = px ? Math.ceil((px * MIN_SIZE) / 100) : MIN_SIZE
  const high = px ? Math.floor((px * max) / 100) : max
  const shown = Math.round(px ? (px * percent) / 100 : percent)
  const set = (n: number) => {
    const within = Math.min(high, Math.max(low, n))
    onChange(px ? (within === px ? 100 : Math.round((within / px) * 1000) / 10) : within)
  }
  return (
    <div className="sh-size">
      <input
        type="range"
        aria-label={`${label}: size`}
        aria-valuetext={`${shown} ${px ? 'pixels' : 'percent'}`}
        min={low}
        max={high}
        step={px ? 1 : 5}
        value={shown}
        disabled={disabled}
        onChange={(e) => set(Number(e.target.value))}
      />
      <span className="sh-number">
        <input
          type="number"
          className="sh-input"
          aria-label={`${label}: size in ${px ? 'pixels' : 'percent'}`}
          min={low}
          max={high}
          value={typed ?? shown}
          disabled={disabled}
          onChange={(e) => {
            setTyped(e.target.value)
            const n = Number(e.target.value)
            if (e.target.value && n >= low && n <= high) set(n)
          }}
          onBlur={() => {
            if (typed) set(Number(typed))
            setTyped(null)
          }}
        />
        {px ? 'px' : '%'}
      </span>
    </div>
  )
}

type RowProps = {
  title: string
  kind: PageText['kind']
  own: TextStyle
  /** What applies while something is not set here. */
  inherited?: TextStyle
  inheritedName: string
  px?: number
  max?: number
  /** The colour paints the button or label behind the words. */
  fill?: boolean
  /** The colour behind this text, to warn about hard-to-read choices. */
  behind: string | null
  open?: boolean
  disabled: boolean
  onChange: (style: TextStyle) => void
}

/** Words on a chosen colour are white or navy, whichever reads better. Some colours are too close to both. */
const onFill = (colour?: string) =>
  colour ? { colour: inkOn(colour), ratio: 4.5, warning: `Words are hard to read on this colour. Try a ${isDarkColour(colour) ? 'darker' : 'lighter'} one.` } : null

/** One kind of text: its font, size, weight and colour. */
const Row = ({ title, kind, own, inherited = {}, inheritedName, px, max = MAX_SIZE, fill, behind, open, disabled, onChange }: RowProps) => {
  const set = (patch: Partial<TextStyle>) => {
    const next = { ...own, ...patch }
    // The original size needs no setting, unless it stands against a size set for the whole group.
    if (next.size === 100 && inherited.size === undefined) delete next.size
    onChange(Object.fromEntries(Object.entries(next).filter(([, v]) => v !== undefined)) as TextStyle)
  }
  const percent = Math.min(own.size ?? inherited.size ?? 100, max)
  const font = own.font ?? inherited.font ?? (kind === 'heading' ? 'grotesk' : 'inter')
  const changed = Object.keys(own).length > 0
  const summary = [
    own.font && FONTS[own.font].label,
    own.size !== undefined && (px ? `${Math.round((px * percent) / 100)} px` : `${percent}%`),
    own.weight && WEIGHTS[own.weight],
  ].filter(Boolean)

  return (
    <details className="sh-row" open={open}>
      <summary>
        <span className="sh-sample" style={{ fontFamily: FONTS[font].css, fontWeight: own.weight ?? inherited.weight ?? (kind === 'heading' ? 700 : 400) }}>
          {title}
        </span>
        <span className="sh-summary">
          {own.colour ? <span className="sh-dot" style={{ background: own.colour }} /> : null}
          {changed ? summary.join(', ') || 'Colour' : 'Not changed'}
        </span>
      </summary>
      <div className="sh-controls">
        <label>
          <span>Font</span>
          <select
            className="sh-input"
            aria-label={`${title}: font`}
            value={own.font ?? ''}
            disabled={disabled}
            onChange={(e) => set({ font: (e.target.value || undefined) as FontKey | undefined })}
          >
            <option value="">{inheritedName}</option>
            {Object.entries(FONTS).map(([key, f]) => (
              <option key={key} value={key}>
                {f.label} ({f.note})
              </option>
            ))}
          </select>
        </label>
        <div>
          <span>Size</span>
          <Size label={title} percent={percent} px={px} max={max} disabled={disabled} onChange={(size) => set({ size })} />
        </div>
        <label>
          <span>Weight</span>
          <select
            className="sh-input"
            aria-label={`${title}: weight`}
            value={own.weight ?? ''}
            disabled={disabled}
            onChange={(e) => set({ weight: e.target.value ? (Number(e.target.value) as TextStyle['weight']) : undefined })}
          >
            <option value="">{inheritedName}</option>
            {Object.entries(WEIGHTS).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span>{fill ? 'Background colour' : 'Colour'}</span>
          <ColourPicker
            label={title}
            value={own.colour}
            disabled={disabled}
            readOn={
              fill
                ? onFill(own.colour)
                : behind
                  ? {
                      colour: behind,
                      ratio: kind === 'heading' ? 3 : 4.5,
                      warning: `Hard to read here. Try a ${isDarkColour(behind) ? 'lighter' : 'darker'} colour.`,
                    }
                  : null
            }
            onChange={(colour) => set({ colour: colour ?? undefined })}
          />
        </div>
      </div>
      {changed && !disabled ? (
        <button type="button" className="sh-link" onClick={() => onChange({})}>
          Undo the changes to {title}
        </button>
      ) : null}
    </details>
  )
}

type Props = JSONFieldClientProps & { page: PageName | 'site' }

/** The panel for the fonts, sizes, weights and colours of a page (or, for "site", of the whole website). */
export const TextStylesField = ({ path, page, readOnly }: Props) => {
  const { value, setValue, disabled: busy } = useField<TextStyles | null>({ potentiallyStalePath: path })
  const disabled = Boolean(readOnly || busy)
  const texts: readonly PageText[] = page === 'site' ? [] : PAGE_TEXTS[page]
  const parts = PAGE_PARTS[page]
  const styles = cleanTextStyles(value, page)

  // The colour behind the page's words. Null on a dark photo, where the website lightens colours itself.
  const backdrop = useFormFields(([fields]) => {
    const photo = fields['backdrop.photo']?.value
    const colour = fields['backdrop.colour']?.value
    if (photo) return fields['backdrop.look']?.value === 'dark' ? null : '#ffffff'
    return isColour(colour) ? colour : '#ffffff'
  })

  /** The colour a text sits on. */
  const behind = (on: PageText['on'], own?: string) => {
    if (!on) return backdrop
    if (on === 'photo') return photoTone(own)
    return styles[on]?.colour ?? (on === 'cards' || on === 'header' ? '#ffffff' : NAVY)
  }

  const change = (key: string, style: TextStyle) => {
    const next = { ...styles, [key]: style }
    if (!Object.keys(style).length) delete next[key]
    setValue(Object.keys(next).length ? next : null)
  }

  return (
    <div className={`field-type sh-panel ${fontVariables}`}>
      <p className="sh-intro">
        {page === 'site'
          ? 'These apply to every page, the menu and the footer. A page can still have its own, under its “Fonts, sizes and colours” tab.'
          : 'Anything you leave alone keeps its original look. Open the preview with the eye button to see each change on the page.'}
      </p>

      <h3>{page === 'site' ? 'Whole website' : page === 'menu' ? 'Menu and footer' : 'Whole page'}</h3>
      {(Object.keys(GROUPS) as (keyof typeof GROUPS)[])
        .filter((group) => !texts.length || texts.some((t) => t.kind === (group === 'headings' ? 'heading' : 'text')))
        .map((group) => (
          <Row
            key={group}
            title={GROUPS[group]}
            kind={group === 'headings' ? 'heading' : 'text'}
            own={styles[group] ?? {}}
            inheritedName={page === 'site' ? 'Original' : 'As on the whole website'}
            // On coloured areas the website adjusts a colour for the whole group by itself, so only white can clash.
            behind={backdrop === '#ffffff' && !(texts.length && texts.every((t) => t.on)) ? backdrop : null}
            open
            disabled={disabled}
            onChange={(style) => change(group, style)}
          />
        ))}

      {texts.length ? (
        <>
          <h3>One by one</h3>
          {texts.map((text) => {
            const group = text.kind === 'heading' ? 'headings' : 'texts'
            return (
              <Row
                key={text.key}
                title={text.label}
                kind={text.kind}
                own={styles[text.key] ?? {}}
                inherited={styles[group]}
                inheritedName={`Same as “${GROUPS[group]}”`}
                px={text.px}
                max={text.max}
                fill={text.fill}
                behind={behind(text.on, styles[text.key]?.colour)}
                disabled={disabled}
                onChange={(style) => change(text.key, style)}
              />
            )
          })}
        </>
      ) : null}

      {parts.length ? (
        <>
          <h3>Other colours</h3>
          <p className="sh-intro">
            Words on these turn white or dark by themselves. A light colour shows in the light theme only; a dark one shows in both.
          </p>
          <div className="sh-parts">
            {parts.map(({ key, label }) => {
              const colour = styles[key]?.colour
              const under = behind(page === 'menu' ? 'header' : undefined)
              return (
                <div key={key}>
                  <span>{label}</span>
                  <ColourPicker
                    label={label}
                    value={colour}
                    disabled={disabled}
                    readOn={
                      key === 'accent'
                        ? under
                          ? { colour: under, ratio: 3, warning: `Hard to see here. Try a ${isDarkColour(under) ? 'lighter' : 'darker'} colour.` }
                          : null
                        : onFill(colour)
                    }
                    onChange={(next) => change(key, next ? { colour: next } : {})}
                  />
                </div>
              )
            })}
          </div>
        </>
      ) : null}

      <button type="button" className="sh-reset" disabled={disabled || !Object.keys(styles).length} onClick={() => setValue(null)}>
        {page === 'site' ? 'Go back to the original fonts and colours' : 'Go back to the original fonts, sizes and colours'}
      </button>
    </div>
  )
}
