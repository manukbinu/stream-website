'use client'

import React from 'react'

/**
 * A script that runs while the page is being read, before anything is drawn. React warns when it meets a script
 * while drawing in the browser, where it would never run, so there it becomes plain text (Next's own advice:
 * "Preventing flash before hydration").
 */
export const InlineScript = ({ html }: { html: string }) => (
  <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
)
