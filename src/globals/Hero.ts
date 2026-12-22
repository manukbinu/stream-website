import { textStylesTab } from './design'
import { eyebrowField, linkGroup, pageGlobal } from './shared'

export const Hero = pageGlobal({
  slug: 'hero',
  label: 'Home: hero',
  admin: {
    group: 'Website',
    description: 'The first screen of the Home page. Changes save as a draft; press Publish to put them live.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Background',
          fields: [
            {
              name: 'background',
              type: 'radio',
              required: true,
              defaultValue: 'earth',
              admin: { layout: 'horizontal' },
              options: [
                { label: '3D Earth', value: 'earth' },
                { label: 'Video', value: 'video' },
                { label: 'Photo', value: 'photo' },
                { label: 'Plain colour', value: 'colour' },
              ],
            },
            {
              name: 'video',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'video' } },
              admin: {
                condition: (_, siblingData) => siblingData?.background === 'video',
                description: 'MP4 or WebM, 10 to 20 seconds, under 15 MB, with no text in the footage. It plays muted on a loop.',
              },
            },
            {
              name: 'photo',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'image' } },
              admin: {
                description: 'The background for Photo, the backdrop behind the 3D Earth, and what shows while a video loads.',
              },
            },
            {
              name: 'darkness',
              type: 'number',
              min: 0,
              max: 80,
              defaultValue: 45,
              admin: { description: 'Darkens the background so the text stays readable: 0 (none) to 80 (very dark).' },
            },
            {
              name: 'showClocks',
              type: 'checkbox',
              label: 'Show live clocks for the first three offices',
              defaultValue: true,
            },
          ],
        },
        {
          label: 'Text',
          fields: [
            eyebrowField,
            { name: 'headline', type: 'text', required: true },
            { name: 'text', type: 'textarea', label: 'Supporting text' },
            linkGroup('primaryButton', 'First button'),
            linkGroup('secondaryButton', 'Second button'),
          ],
        },
        textStylesTab('home'),
      ],
    },
  ],
})
