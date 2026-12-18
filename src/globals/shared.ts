import type { Field, GlobalConfig } from 'payload'

import { canEdit, ownerOnly, publishedOrSignedIn, signedIn } from '@/access'
import { publishRuleGlobal } from '@/hooks/publishRule'
import { refreshOnPublishGlobal } from '@/hooks/revalidate'

/** Settings shared by every page global: drafts with autosave, 50 versions, the publish rule. */
export const pageGlobal = (
  config: Omit<GlobalConfig, 'access' | 'versions'> & { ownerEditsOnly?: boolean },
): GlobalConfig => {
  const { ownerEditsOnly, hooks, ...rest } = config
  return {
    ...rest,
    access: {
      read: publishedOrSignedIn,
      readVersions: signedIn,
      update: ownerEditsOnly ? ownerOnly : canEdit,
    },
    versions: { drafts: { autosave: { interval: 1500 } }, max: 50 },
    hooks: {
      ...hooks,
      beforeChange: [publishRuleGlobal, ...(hooks?.beforeChange ?? [])],
      afterChange: [refreshOnPublishGlobal, ...(hooks?.afterChange ?? [])],
    },
  }
}

/** A button: label plus link. */
export const linkGroup = (name: string, label: string): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'href', type: 'text', label: 'Link', admin: { description: 'A page address such as /portfolio, or a full web address.' } },
      ],
    },
  ],
})

export const eyebrowField: Field = {
  name: 'eyebrow',
  type: 'text',
  label: 'Small line above the headline',
}
