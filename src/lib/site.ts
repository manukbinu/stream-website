/** The public address of the website, without a trailing slash. */
export const siteURL = () => (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')

/** NOINDEX=true keeps a copy of the site, such as a preview address, out of search engines. */
export const hiddenFromSearch = () => process.env.NOINDEX === 'true'
