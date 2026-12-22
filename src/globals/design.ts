import type { Field, Tab } from 'payload'

import { cleanTextStyles, isColour, type PageName } from '@/lib/textStyles'

/** A photo chosen from the library. */
export const photoField = (field: { name: string; label?: string; description?: string; condition?: (data: unknown, sibling: Record<string, unknown>) => boolean }): Field => ({
  name: field.name,
  label: field.label,
  type: 'upload',
  relationTo: 'media',
  filterOptions: { mimeType: { contains: 'image' } },
  admin: { description: field.description, condition: field.condition },
})

const hasPhoto = (_: unknown, backdrop: Record<string, unknown>) => Boolean(backdrop?.photo)

/** What sits behind a page: a photo, a colour, or nothing (the original design). PageFrame.tsx draws it. */
const backgroundTab: Tab = {
  label: 'Background',
  description: 'What shows behind this page. With nothing chosen, the page keeps its original background.',
  fields: [
    {
      name: 'backdrop',
      type: 'group',
      label: false,
      admin: { hideGutter: true },
      fields: [
        photoField({ name: 'photo', label: 'Background photo', description: 'Best at least 1600 pixels wide. Remove it to go back to the original background.' }),
        {
          name: 'fade',
          type: 'number',
          label: 'Fade the photo',
          min: 0,
          max: 95,
          defaultValue: 85,
          admin: {
            condition: hasPhoto,
            description: '0% shows the photo fully; 95% almost hides it. Around 85% keeps the text easy to read on most photos.',
            components: {
              Field: {
                path: '@/admin/SliderField#SliderField',
                clientProps: { warnBelow: 60, warning: 'With this little fading, words can be hard to read on the photo. Check the preview in both themes.' },
              },
            },
          },
        },
        {
          name: 'area',
          type: 'radio',
          enumName: 'enum_backdrop_area',
          label: 'Where it shows',
          defaultValue: 'page',
          options: [
            { label: 'Behind the whole page', value: 'page' },
            { label: 'Only at the top, fading out', value: 'top' },
          ],
          admin: { condition: hasPhoto, layout: 'horizontal' },
        },
        {
          name: 'look',
          type: 'radio',
          enumName: 'enum_backdrop_look',
          label: 'Colours on top of it',
          defaultValue: 'theme',
          options: [
            { label: 'Follow the visitor’s light or dark theme', value: 'theme' },
            { label: 'Always dark, with white text', value: 'dark' },
          ],
          admin: { condition: hasPhoto, layout: 'horizontal' },
        },
        {
          name: 'colour',
          type: 'text',
          label: 'Background colour',
          validate: (value: unknown) => !value || isColour(value) || 'Use a colour code such as #f3f6fa.',
          admin: {
            condition: (_, backdrop) => !backdrop?.photo,
            description:
              'Instead of a photo. A light colour shows in the light theme only. A dark colour shows in both themes, with white text.',
            components: { Field: '@/admin/ColourField#ColourField' },
          },
        },
      ],
    },
  ],
}

/** Fonts, sizes, weights and colours of the texts on a page. textStyles.ts lists them; TextStylesField.tsx draws the panel. */
export const textStylesField = (page: PageName | 'site'): Field => ({
  name: 'textStyles',
  type: 'json',
  label: false,
  validate: (value: unknown) => {
    if (value === null || value === undefined) return true
    const known = Object.keys(cleanTextStyles(value, page))
    const saved = typeof value === 'object' && !Array.isArray(value) ? Object.keys(value) : ['?']
    return saved.every((key) => known.includes(key)) || 'These text settings contain something the website does not know.'
  },
  admin: { components: { Field: { path: '@/admin/TextStylesField#TextStylesField', clientProps: { page } } } },
})

export const textStylesTab = (page: PageName | 'site', label = 'Fonts, sizes and colours'): Tab => ({
  label,
  fields: [textStylesField(page)],
})

/** The page's name in browser tabs and search results. */
const searchTab = (title: string): Tab => ({
  label: 'Search engines',
  description: 'What Google and browser tabs show for this page.',
  fields: [
    {
      name: 'search',
      type: 'group',
      label: false,
      admin: { hideGutter: true },
      fields: [
        { name: 'title', type: 'text', label: 'Page title', admin: { description: `When empty: “${title}”.` } },
        { name: 'description', type: 'textarea', maxLength: 300, admin: { description: 'One or two sentences. When empty, the website writes one.' } },
      ],
    },
  ],
})

/** The tabs every page has: its content, its background, its text styles and its search engine texts. */
export const pageTabs = (page: PageName, title: string, content: Field[]): Field[] => [
  { type: 'tabs', tabs: [{ label: 'Content', fields: content }, backgroundTab, textStylesTab(page), searchTab(title)] },
]
