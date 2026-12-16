import { useState } from 'react'
import { useClient, useValidationStatus } from 'sanity'

// Mucfa gifts hold donor emails and phone numbers, so they must never be publicly
// readable. Sanity only keeps a document private if its id contains a "." (the site
// uses a "private." prefix). Gifts made with the "+" button get a random id with no ".",
// so this replaces "Publish" for them: it saves the gift under a private id instead.
// Gifts that already have a private id (everything from the Excel import) publish normally.
export function privateMucfaPublish(originalPublishAction) {
  return function PrivateMucfaPublish(props) {
    const original = originalPublishAction(props)
    const client = useClient({ apiVersion: '2024-01-01' })
    const [busy, setBusy] = useState(false)
    const { validation } = useValidationStatus(props.id, props.type)

    if (props.id.startsWith('private.')) return original

    const hasErrors = (validation || []).some((v) => v.level === 'error')
    return {
      ...original,
      label: busy ? 'Saving…' : 'Publish',
      disabled: !props.draft || busy || hasErrors,
      title: hasErrors ? 'Fix the highlighted fields first' : undefined,
      onHandle: async () => {
        setBusy(true)
        try {
          const { _id, _rev, _createdAt, _updatedAt, ...rest } = props.draft
          const tx = client.transaction().create({ ...rest, _id: `private.mucfa-${crypto.randomUUID()}` }).delete(props.draft._id)
          if (props.published) tx.delete(props.published._id)
          await tx.commit()
        } finally {
          setBusy(false)
          props.onComplete()
        }
      },
    }
  }
}
