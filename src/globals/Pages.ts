import { eyebrowField, linkGroup, pageGlobal } from './shared'

export const HomeFacts = pageGlobal({
  slug: 'homeFacts',
  label: 'Home: key facts',
  admin: { group: 'Website', description: 'The four figures along the bottom of the Home page.' },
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
})

export const AboutPage = pageGlobal({
  slug: 'aboutPage',
  label: 'About page',
  admin: { group: 'Website' },
  fields: [
    eyebrowField,
    { name: 'headline', type: 'text', required: true },
    {
      name: 'paragraphs',
      type: 'array',
      minRows: 1,
      labels: { singular: 'Paragraph', plural: 'Paragraphs' },
      fields: [{ name: 'text', type: 'textarea', required: true }],
    },
    { name: 'photo', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'image' } } },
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
  ],
})

export const PortfolioPage = pageGlobal({
  slug: 'portfolioPage',
  label: 'Portfolio page',
  admin: { group: 'Website', description: 'Sectors and companies are edited under Content.' },
  fields: [
    {
      name: 'sectors',
      type: 'group',
      label: 'Sectors section',
      fields: [eyebrowField, { name: 'headline', type: 'text' }, { name: 'text', type: 'textarea' }],
    },
    {
      name: 'portfolio',
      type: 'group',
      label: 'Portfolio section',
      fields: [eyebrowField, { name: 'headline', type: 'text' }],
    },
    {
      name: 'cta',
      type: 'group',
      label: 'Call to action',
      fields: [{ name: 'title', type: 'text' }, { name: 'text', type: 'text' }, linkGroup('button', 'Button')],
    },
  ],
})

export const MediaPage = pageGlobal({
  slug: 'mediaPage',
  label: 'Media page',
  admin: { group: 'Website', description: 'Gallery photos are chosen in Photos and videos: tick "Show in the Media page gallery".' },
  fields: [
    eyebrowField,
    { name: 'headline', type: 'text', required: true },
    { name: 'featuredVideo', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'video' } } },
    {
      name: 'featuredPoster',
      type: 'upload',
      relationTo: 'media',
      label: 'Featured photo',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: { description: 'Shown before the video plays, or on its own when there is no video.' },
    },
    { name: 'featuredTitle', type: 'text', label: 'Featured title' },
    { name: 'galleryTitle', type: 'text', defaultValue: 'Photo gallery' },
  ],
})

export const ContactPage = pageGlobal({
  slug: 'contactPage',
  label: 'Contact page',
  admin: { group: 'Website', description: 'Office details are edited under Content, Offices.' },
  fields: [
    eyebrowField,
    { name: 'headline', type: 'text', required: true },
    { name: 'formTitle', type: 'text', defaultValue: 'Send us a message' },
    { name: 'successMessage', type: 'text', defaultValue: 'Thank you. Your message has been sent and we will reply soon.' },
    {
      name: 'privacyNote',
      label: 'Note under the form',
      type: 'text',
      defaultValue: 'We use these details only to reply to you.',
      admin: { description: 'Shown under the Send button, followed by a link to the privacy policy.' },
    },
  ],
})

export const Navigation = pageGlobal({
  slug: 'navigation',
  label: 'Menu and footer',
  admin: { group: 'Settings' },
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
  ],
})

export const SiteSettings = pageGlobal({
  slug: 'siteSettings',
  label: 'Site settings',
  ownerEditsOnly: true,
  admin: { group: 'Settings' },
  fields: [
    { name: 'siteName', type: 'text', required: true, defaultValue: 'Stream Holding' },
    { name: 'logo', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'image' } } },
    { name: 'metaTitle', type: 'text', label: 'Default page title for search engines' },
    { name: 'metaDescription', type: 'textarea', label: 'Default description for search engines' },
    { name: 'shareImage', type: 'upload', relationTo: 'media', label: 'Image for social sharing', filterOptions: { mimeType: { contains: 'image' } } },
    { name: 'alertEmail', type: 'email', label: 'Send contact form alerts to' },
    { name: 'foundingYear', type: 'number', defaultValue: 2013 },
  ],
})
