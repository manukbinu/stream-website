import {
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { pageTabs } from './design'
import { pageGlobal } from './shared'

/** What the policy text can contain: paragraphs, two heading sizes, bold, italic, lists, and links. */
export const policyFeatures = [
  ParagraphFeature(),
  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
  BoldFeature(),
  ItalicFeature(),
  UnorderedListFeature(),
  OrderedListFeature(),
  // Links to web, email and phone addresses only: records in the admin portal have no public page.
  LinkFeature({ enabledCollections: [] }),
  FixedToolbarFeature(),
  InlineToolbarFeature(),
]

export const PrivacyPage = pageGlobal({
  slug: 'privacyPage',
  label: 'Privacy policy page',
  admin: {
    group: 'Website',
    description:
      'Linked from the footer and under the contact form. The first text was written from how the website works; have changes checked before publishing.',
  },
  fields: pageTabs('privacy', 'Privacy policy', [
    { name: 'headline', type: 'text', required: true, defaultValue: 'Privacy policy' },
    {
      name: 'lastUpdated',
      label: 'Last updated',
      type: 'date',
      required: true,
      admin: {
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
        description: 'Shown under the headline. Change it whenever the policy changes.',
      },
    },
    { name: 'updatedWords', type: 'text', label: 'Words before the date', defaultValue: 'Last updated' },
    {
      name: 'body',
      label: 'Policy text',
      type: 'richText',
      required: true,
      editor: lexicalEditor({ features: policyFeatures }),
    },
  ]),
})
