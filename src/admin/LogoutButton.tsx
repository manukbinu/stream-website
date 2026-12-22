'use client'

import React from 'react'
import { Link, useConfig, useTranslation } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'

import './fields.css'

/** Log out, in words, at the top right of every admin page. */
export const LogoutButton = () => {
  const { config } = useConfig()
  const { t } = useTranslation()

  return (
    <Link
      className="sh-logout"
      href={formatAdminURL({ adminRoute: config.routes.admin, path: config.admin.routes.logout })}
      prefetch={false}
    >
      {t('authentication:logOut')}
    </Link>
  )
}
