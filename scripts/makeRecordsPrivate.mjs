// Moves existing personal records to "private." ids so the public cannot read them.
//
//   node --env-file=.env.local scripts/makeRecordsPrivate.mjs           (preview only)
//   node --env-file=.env.local scripts/makeRecordsPrivate.mjs --apply   (move them)
//
// Each record is copied and the original removed in one transaction, so a record
// is never lost or duplicated. Safe to run again.

import { createClient } from '@sanity/client'

const TYPES = [
  'donation', 'contactSubmission', 'pledgeSubmission', 'endowmentSubmission',
  'sponsorshipSubmission', 'communitySignup', 'newsletterSubscriber', 'mucfaDonation',
]
const apply = process.argv.includes('--apply')
const unquote = v => (v || '').replace(/^["']|["']$/g, '')

const base = {
  projectId:  unquote(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID),
  dataset:    unquote(process.env.NEXT_PUBLIC_SANITY_DATASET) || 'production',
  apiVersion: '2024-01-01',
  useCdn:     false,
}
const client = createClient({ ...base, token: unquote(process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN), perspective: 'raw' })
const anonymous = createClient(base)

const isPublic = id => !id.replace(/^drafts\./, '').startsWith('private.')
const newId = id => id.startsWith('drafts.') ? `drafts.private.${id.slice(7)}` : `private.${id}`

const docs = (await client.fetch('*[_type in $types]', { types: TYPES })).filter(d => isPublic(d._id))
const perType = docs.reduce((a, d) => ({ ...a, [d._type]: (a[d._type] || 0) + 1 }), {})
console.log(`${docs.length} record(s) to move:`, perType)

if (apply) {
  let moved = 0
  for (const doc of docs) {
    const { _rev, _updatedAt, ...copy } = doc
    try {
      await client.transaction().createIfNotExists({ ...copy, _id: newId(doc._id) }).delete(doc._id).commit()
      moved++
    } catch (e) {
      console.error('Could not move', doc._id, '-', e.message)
    }
  }
  console.log(`Moved ${moved} of ${docs.length}.`)
}

const visible = await anonymous.fetch('count(*[_type in $types])', { types: TYPES })
console.log(`Personal records readable without logging in: ${visible}`)
