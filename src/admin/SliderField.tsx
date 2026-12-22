'use client'

import React from 'react'
import { FieldDescription, FieldError, FieldLabel, useField, withCondition } from '@payloadcms/ui'
import type { NumberFieldClientProps } from 'payload'

import './fields.css'

type Props = NumberFieldClientProps & {
  /** Shows the warning while the value is lower than this. */
  warnBelow?: number
  warning?: string
}

/** A percentage, set with a slider. */
const Slider = ({ field, path, readOnly, warnBelow, warning }: Props) => {
  const { value, setValue, showError, disabled } = useField<number | null>({ potentiallyStalePath: path })
  const { min = 0, max = 100 } = field
  const shown = value ?? min

  return (
    <div className={`field-type sh-field${showError ? ' error' : ''}`}>
      <FieldLabel label={field.label} path={path} />
      <FieldError path={path} showError={showError} />
      <div className="sh-slider">
        <input
          type="range"
          id={`field-${path.replace(/\./g, '__')}`}
          min={min}
          max={max}
          step={5}
          value={shown}
          disabled={readOnly || disabled}
          aria-valuetext={`${shown}%`}
          onChange={(e) => setValue(Number(e.target.value))}
        />
        <output>{shown}%</output>
      </div>
      {warning && warnBelow !== undefined && shown < warnBelow ? (
        <p className="sh-warning" role="status">
          {warning}
        </p>
      ) : null}
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}

export const SliderField = withCondition(Slider)
