'use client'

import React, { useActionState, useEffect, useRef } from 'react'
import Link from 'next/link'

import { sendMessage } from '@/app/(frontend)/contact/actions'
import type { ContactField, ContactState } from '@/lib/contact'

const initial: ContactState = { status: 'idle' }

type FieldProps = {
  name: ContactField
  label: string
  state: ContactState
  type?: string
  autoComplete?: string
  required?: boolean
  multiline?: boolean
}

const Field = ({ name, label, state, type = 'text', autoComplete, required, multiline }: FieldProps) => {
  const error = state.errors?.[name]
  const common = {
    id: `contact-${name}`,
    name,
    required,
    autoComplete,
    defaultValue: state.status === 'error' ? state.values?.[name] : undefined,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `contact-${name}-error` : undefined,
  }
  return (
    <label className="field" htmlFor={common.id}>
      <span>
        {label}
        {required ? null : <span style={{ color: '#4a5868', fontWeight: 400 }}> (optional)</span>}
      </span>
      {multiline ? <textarea {...common} rows={5} maxLength={5000} /> : <input {...common} type={type} />}
      {error ? (
        <span id={`contact-${name}-error`} className="field-error">
          {error}
        </span>
      ) : null}
    </label>
  )
}

type FormProps = { title?: string | null; successMessage?: string | null; privacyNote?: string | null }

export const ContactForm = ({ title, successMessage, privacyNote }: FormProps) => {
  const [state, action, pending] = useActionState(sendMessage, initial)
  const formRef = useRef<HTMLFormElement>(null)
  const statusRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (state.status === 'ok') formRef.current?.reset()
    if (state.status !== 'idle') statusRef.current?.focus()
  }, [state])

  return (
    <form ref={formRef} action={action} className="contact-form" id="message" noValidate aria-labelledby="form-title">
      <h2 id="form-title">{title || 'Send us a message'}</h2>
      {state.status === 'ok' ? (
        <p ref={statusRef} tabIndex={-1} className="form-status ok" role="status">
          {successMessage || 'Thank you. Your message has been sent.'}
        </p>
      ) : state.status === 'error' ? (
        <p ref={statusRef} tabIndex={-1} className="form-status error" role="alert">
          {state.message}
        </p>
      ) : null}
      <div className="field-row">
        <Field name="name" label="Full name" state={state} autoComplete="name" required />
        <Field name="email" label="Email" type="email" state={state} autoComplete="email" required />
      </div>
      <div className="field-row">
        <Field name="phone" label="Phone" type="tel" state={state} autoComplete="tel" />
        <Field name="subject" label="Subject" state={state} />
      </div>
      <Field name="message" label="Message" state={state} required multiline />
      <div className="hp" aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button type="submit" className="btn btn-primary" disabled={pending} style={{ alignSelf: 'flex-start' }}>
        {pending ? 'Sending…' : 'Send message'}
      </button>
      <p className="form-note">
        {privacyNote ? `${privacyNote} ` : ''}
        <Link href="/privacy">Privacy policy</Link>
      </p>
    </form>
  )
}
