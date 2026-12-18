/** The public address of the website, without a trailing slash. */
export const siteURL = () => (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
