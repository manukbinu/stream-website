import React from 'react'
import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="wrap not-found">
      <p className="eyebrow">Page not found</p>
      <h1>We could not find that page.</h1>
      <p className="lede">It may have moved when the website was updated.</p>
      <Link href="/" className="btn btn-dark">
        Go to the home page
      </Link>
    </section>
  )
}
