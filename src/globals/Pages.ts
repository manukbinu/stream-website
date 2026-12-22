import { pageTabs, photoField, textStylesTab } from './design'
import { eyebrowField, linkGroup, pageGlobal } from './shared'

export const HomeFacts = pageGlobal({
  slug: 'homeFacts',
  label: 'Home: key facts',
  admin: { group: 'Website', description: 'The four figures along the bottom of the Home page.' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'facts',
              type: 'array',
              minRows: 1,
              maxRows: 4,
              labels: { singular: 'Fact', plural: 'Facts' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, admin: { description: 'For example 2013 or 100%' } },
                    { name: 'unit', type: 'text', admin: { description: 'Optional small word after the value, such as sectors' } },
                  ],
                },
                { name: 'label', type: 'text', required: true },
              ],
            },
          ],
        },
        textStylesTab('homeFacts'),
      ],
    },
  ],
})

export const AboutPage = pageGlobal({
  slug: 'aboutPage',
  label: 'About page',
  admin: { group: 'Website' },
  fields: pageTabs('about', 'About us', [
    eyebrowField,
    { name: 'headline', type: 'text', required: true },
    {
      name: 'paragraphs',
      type: 'array',
      minRows: 1,
      labels: { singular: 'Paragraph', plural: 'Paragraphs' },
      fields: [{ name: 'text', type: 'textarea', required: true }],
    },
    photoField({ name: 'photo', label: 'Photo beside the text' }),
    {
      type: 'row',
      fields: [
        {
          name: 'highlight',
          type: 'group',
          label: 'Highlight card',
          fields: [
            { name: 'value', type: 'text' },
            { name: 'label', type: 'text' },
          ],
        },
        {
          name: 'badge',
          type: 'group',
          label: 'Small badge',
          fields: [
            { name: 'title', type: 'text' },
            { name: 'text', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'pillars',
      type: 'array',
      label: 'Vision, mission and values',
      minRows: 1,
      maxRows: 3,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', required: true },
            {
              name: 'icon',
              type: 'select',
              defaultValue: 'eye',
              options: [
                { label: 'Eye (vision)', value: 'eye' },
                { label: 'Target (mission)', value: 'target' },
                { label: 'Shield (values)', value: 'shield' },
              ],
            },
          ],
        },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
  ]),
})

export const SectorsPage = pageGlobal({
  slug: 'sectorsPage',
  label: 'Sectors page',
  admin: { group: 'Website', description: 'The sectors themselves are edited under Content, Sectors.' },
  fields: pageTabs('sectors', 'Sectors', [
    eyebrowField,
    { name: 'headline', type: 'text', required: true },
    { name: 'text', type: 'textarea', label: 'Introduction' },
  ]),
})

export const PortfolioPage = pageGlobal({
  slug: 'portfolioPage',
  label: 'Portfolio page',
  admin: { group: 'Website', description: 'The companies themselves are edited under Content, Portfolio companies and partners.' },
  fields: pageTabs('portfolio', 'Portfolio', [
    {
      name: 'portfolio',
      type: 'group',
      label: 'Top of the page',
      fields: [eyebrowField, { name: 'headline', type: 'text' }],
    },
    {
      name: 'cta',
      type: 'group',
      label: 'Call to action',
      fields: [{ name: 'title', type: 'text' }, { name: 'text', type: 'text' }, linkGroup('button', 'Button')],
    },
    {
      type: 'row',
      fields: [
        { name: 'groupWord', type: 'text', label: 'Under a group company without a website', defaultValue: 'Group company' },
        { name: 'partnerWord', type: 'text', label: 'Under a partner without a website', defaultValue: 'Partner' },
      ],
    },
  ]),
})

export const MediaPage = pageGlobal({
  slug: 'mediaPage',
  label: 'Media page',
  admin: { group: 'Website', description: 'Gallery photos are chosen in Photos and videos: tick "Show in the Media page gallery".' },
  fields: pageTabs('media', 'Media', [
    eyebrowField,
    { name: 'headline', type: 'text', required: true },
    { name: 'featuredVideo', type: 'upload', relationTo: 'media', label: 'Film', filterOptions: { mimeType: { contains: 'video' } } },
    photoField({ name: 'featuredPoster', label: 'Film photo', description: 'Shown before the film plays, or on its own when there is no film.' }),
    {
      type: 'row',
      fields: [
        { name: 'featuredLabel', type: 'text', label: 'Small line on the film', defaultValue: 'Featured' },
        { name: 'featuredTitle', type: 'text', label: 'Film title' },
        { name: 'comingSoon', type: 'text', label: 'Shown while there is no film', defaultValue: 'Film coming soon' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'galleryTitle', type: 'text', defaultValue: 'Photo gallery' },
        { name: 'emptyGallery', type: 'text', label: 'Shown while the gallery is empty', defaultValue: 'Photos and videos will appear here soon.' },
      ],
    },
  ]),
})

const formWord = (name: string, label: string, defaultValue: string) => ({ name, label, type: 'text' as const, defaultValue })

export const ContactPage = pageGlobal({
  slug: 'contactPage',
  label: 'Contact page',
  admin: { group: 'Website', description: 'Office details are edited under Content, Offices.' },
  fields: pageTabs('contact', 'Contact', [
    eyebrowField,
    { name: 'headline', type: 'text', required: true },
    { name: 'timeNote', type: 'text', label: 'Words after each office’s time', defaultValue: 'local time' },
    { name: 'formTitle', type: 'text', defaultValue: 'Send us a message' },
    {
      name: 'formWords',
      type: 'group',
      label: 'Words in the form',
      fields: [
        { type: 'row', fields: [formWord('name', 'Name field', 'Full name'), formWord('email', 'Email field', 'Email')] },
        { type: 'row', fields: [formWord('phone', 'Phone field', 'Phone'), formWord('subject', 'Subject field', 'Subject')] },
        { type: 'row', fields: [formWord('message', 'Message field', 'Message'), formWord('optional', 'After fields that may stay empty', '(optional)')] },
        { type: 'row', fields: [formWord('button', 'Send button', 'Send message'), formWord('sending', 'Send button while sending', 'Sending…')] },
      ],
    },
    { name: 'successMessage', type: 'text', defaultValue: 'Thank you. Your message has been sent and we will reply soon.' },
    {
      name: 'privacyNote',
      label: 'Note under the form',
      type: 'text',
      defaultValue: 'We use these details only to reply to you.',
      admin: { description: 'Shown under the Send button, followed by a link to the privacy policy.' },
    },
  ]),
})

export const Navigation = pageGlobal({
  slug: 'navigation',
  label: 'Menu and footer',
  admin: { group: 'Settings' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'links',
              type: 'array',
              label: 'Menu links',
              maxRows: 8,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'href', type: 'text', label: 'Link', required: true },
                  ],
                },
              ],
            },
            linkGroup('cta', 'Menu button'),
            { name: 'footerBlurb', type: 'textarea', label: 'Footer text' },
            {
              name: 'footerGroups',
              type: 'array',
              label: 'Footer link groups',
              maxRows: 3,
              fields: [
                { name: 'title', type: 'text', required: true },
                {
                  name: 'links',
                  type: 'array',
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'label', type: 'text', required: true },
                        { name: 'href', type: 'text', label: 'Link', required: true },
                      ],
                    },
                  ],
                },
              ],
            },
            { name: 'copyright', type: 'text', defaultValue: 'Stream Holding. All rights reserved.' },
            {
              type: 'row',
              fields: [
                { name: 'contactTitle', type: 'text', label: 'Contact column: title', defaultValue: 'Contact' },
                { name: 'officesLink', type: 'text', label: 'Contact column: link to the offices', defaultValue: 'All offices' },
                { name: 'privacyLink', type: 'text', label: 'Link to the privacy policy', defaultValue: 'Privacy policy', admin: { description: 'In the footer and under the contact form.' } },
              ],
            },
          ],
        },
        textStylesTab('menu'),
      ],
    },
  ],
})

export const SiteSettings = pageGlobal({
  slug: 'siteSettings',
  label: 'Site settings',
  ownerEditsOnly: true,
  admin: { group: 'Settings' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'siteName', type: 'text', required: true, defaultValue: 'Stream Holding' },
            { name: 'logo', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'image' } } },
            { name: 'metaTitle', type: 'text', label: 'Default page title for search engines' },
            { name: 'metaDescription', type: 'textarea', label: 'Default description for search engines' },
            { name: 'shareImage', type: 'upload', relationTo: 'media', label: 'Image for social sharing', filterOptions: { mimeType: { contains: 'image' } } },
            { name: 'alertEmail', type: 'email', label: 'Send contact form alerts to' },
            { name: 'foundingYear', type: 'number', defaultValue: 2013 },
          ],
        },
        textStylesTab('site', 'Fonts and colours'),
        {
          label: 'Page not found',
          description: 'What visitors see when they open an address that does not exist.',
          fields: [
            {
              name: 'notFound',
              type: 'group',
              label: false,
              admin: { hideGutter: true },
              fields: [
                { ...eyebrowField, defaultValue: 'Page not found' } as typeof eyebrowField,
                { name: 'headline', type: 'text', defaultValue: 'We could not find that page.' },
                { name: 'text', type: 'text', defaultValue: 'It may have moved when the website was updated.' },
                { name: 'button', type: 'text', label: 'Button to the Home page', defaultValue: 'Go to the home page' },
              ],
            },
          ],
        },
      ],
    },
  ],
})
