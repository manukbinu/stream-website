/** Sectors and Portfolio used to share one page. Menu links saved back then still open the right page. */
const MOVED: Record<string, string> = {
  '/portfolio#sectors': '/sectors',
  '/portfolio#portfolio': '/portfolio',
}

export const currentHref = (href: string) => MOVED[href.trim().replace('/#', '#')] ?? href
