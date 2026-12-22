'use client'

import React, { useState } from 'react'

import { contrast, isColour } from '@/lib/textStyles'

/** The brand's colours, one click away. */
const BRAND = [
  { name: 'Navy', colour: '#0b1f3a' },
  { name: 'Blue', colour: '#1769b5' },
  { name: 'Sky', colour: '#7cc4f5' },
  { name: 'Gold', colour: '#e0b872' },
  { name: 'Grey', colour: '#4a5868' },
  { name: 'White', colour: '#ffffff' },
]

type Props = {
  /** What the colour is for, read out by screen readers. */
  label: string
  value?: string | null
  disabled?: boolean
  /** Warn when the colour is hard to read on (or, for a background, under) this one. */
  readOn?: { colour: string; ratio: number; warning: string } | null
  onChange: (colour: string | null) => void
}

export const ColourPicker = ({ label, value, disabled, readOn, onChange }: Props) => {
  // What is being typed, until it is a full colour code.
  const [typed, setTyped] = useState<string | null>(null)
  const type = (text: string) => {
    setTyped(text)
    const code = text.trim().startsWith('#') ? text.trim() : `#${text.trim()}`
    if (isColour(code)) onChange(code.toLowerCase())
  }
  const hard = readOn && isColour(value) && contrast(value, readOn.colour) < readOn.ratio

  return (
    <div className="sh-colour">
      <div className="sh-colour-line">
        <input
          type="color"
          className={value ? undefined : 'is-empty'}
          aria-label={`${label}: choose any colour`}
          value={value || '#0b1f3a'}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          type="text"
          className="sh-input"
          aria-label={`${label}: colour code`}
          placeholder="Original"
          maxLength={7}
          value={typed ?? value ?? ''}
          disabled={disabled}
          onChange={(e) => type(e.target.value)}
          onBlur={() => {
            if (typed === '') onChange(null)
            setTyped(null)
          }}
        />
      </div>
      <div className="sh-swatches">
        {BRAND.map((b) => (
          <button
            key={b.colour}
            type="button"
            title={b.name}
            aria-label={`${label}: ${b.name}`}
            aria-pressed={value === b.colour}
            style={{ background: b.colour }}
            disabled={disabled}
            onClick={() => onChange(b.colour)}
          />
        ))}
        {value ? (
          <button type="button" className="sh-link" disabled={disabled} onClick={() => onChange(null)}>
            Clear
          </button>
        ) : null}
      </div>
      {hard ? (
        <p className="sh-warning" role="status">
          {readOn.warning}
        </p>
      ) : null}
    </div>
  )
}
