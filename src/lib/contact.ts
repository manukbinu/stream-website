export type ContactField = 'name' | 'email' | 'phone' | 'subject' | 'message'

export type ContactState = {
  status: 'idle' | 'ok' | 'error'
  message?: string
  errors?: Partial<Record<ContactField, string>>
  values?: Partial<Record<ContactField, string>>
}

export type ContactData = { name: string; email: string; phone?: string; subject?: string; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const text = (form: FormData, key: ContactField) => String(form.get(key) ?? '').trim()

/** Checks the contact form. Shared by the server action and the tests. */
export const checkContact = (
  form: FormData,
): { ok: true; data: ContactData; values: Record<ContactField, string> } | { ok: false; errors: ContactState['errors']; values: Record<ContactField, string> } => {
  const values = {
    name: text(form, 'name'),
    email: text(form, 'email'),
    phone: text(form, 'phone'),
    subject: text(form, 'subject'),
    message: text(form, 'message'),
  }
  const errors: NonNullable<ContactState['errors']> = {}

  if (!values.name) errors.name = 'Please enter your name.'
  else if (values.name.length > 120) errors.name = 'Please use 120 characters or fewer.'

  if (!values.email) errors.email = 'Please enter your email address.'
  else if (values.email.length > 200 || !EMAIL.test(values.email)) errors.email = 'Please enter a valid email address, like name@company.com.'

  if (values.phone && (values.phone.length > 40 || !/^[+()\d\s.-]{5,}$/.test(values.phone)))
    errors.phone = 'Please enter a phone number using digits, spaces and + only.'

  if (values.subject.length > 160) errors.subject = 'Please use 160 characters or fewer.'

  if (values.message.length < 10) errors.message = 'Please write a little more (at least 10 characters).'
  else if (values.message.length > 5000) errors.message = 'Please keep your message under 5,000 characters.'

  if (Object.keys(errors).length) return { ok: false, errors, values }
  return {
    ok: true,
    values,
    data: {
      name: values.name,
      email: values.email,
      phone: values.phone || undefined,
      subject: values.subject || undefined,
      message: values.message,
    },
  }
}
