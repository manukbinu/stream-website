'use client'

import React from 'react'
import { FieldDescription, FieldError, FieldLabel, useField, withCondition } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'

import { inkOn, isColour, isDarkColour } from '@/lib/textStyles'

import { ColourPicker } from './ColourPicker'
import './fields.css'

/** A background colour. Words on it turn white or navy by themselves; it warns about colours too close to both. */
const Colour = ({ field, path, readOnly }: TextFieldClientProps) => {
  const { value, setValue, showError, disabled } = useField<string | null>({ potentiallyStalePath: path })
  const ink = isColour(value) ? inkOn(value) : '#0b1f3a'
  const label = typeof field.label === 'string' ? field.label : 'Colour'

  return (
    <div className={`field-type sh-field${showError ? ' error' : ''}`}>
      <FieldLabel label={field.label} path={path} />
      <FieldError path={path} showError={showError} />
      <ColourPicker
        label={label}
        value={value}
        disabled={readOnly || disabled}
        readOn={{
          colour: ink,
          ratio: 4.5,
          warning: `Words are hard to read on this colour. Try a ${isColour(value) && isDarkColour(value) ? 'darker' : 'lighter'} one.`,
        }}
        onChange={(colour) => setValue(colour)}
      />
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}

export const ColourField = withCondition(Colour)
