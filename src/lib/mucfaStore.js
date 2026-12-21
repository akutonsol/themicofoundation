// Server-only: the reads and writes behind the Mucfa upload page.
// It reads campaign names and prices, and writes Mucfa donation records.
// It never returns donor records to the browser.

import { createClient } from '@sanity/client'

const sanity = createClient({
  projectId:  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset:    process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token:      process.env.SANITY_API_WRITE_TOKEN,
  useCdn:     false,
  perspective: 'published',
})

const DEFAULT_PRICE = 190

// Brick campaigns that are switched on.
export async function getCampaigns() {
  const list = await sanity.fetch(
    `*[_type == "project" && blockCampaign.enabled == true] | order(title asc){
      _id, title, "name": blockCampaign.campaignName, "price": blockCampaign.pricePerBlock
    }`
  )
  return list.map((p) => ({
    id: p._id,
    name: p.name?.trim() || `${p.title} Campaign`,
    price: p.price > 0 ? p.price : DEFAULT_PRICE,
  }))
}

export async function getCampaign(id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(id)) return null
  return (await getCampaigns()).find((c) => c.id === id) || null
}

const FIELDS = ['donorName', 'amount', 'blockCount', 'processedAt', 'engravingName', 'wallAnonymous', 'wallApproved', 'email', 'phone', 'notes', 'reference']

// Same rules as the Studio import: new gifts are added, gifts already on file
// (same id) are updated with the file's details, unchanged ones are left alone.
export async function saveMucfaDocs(docs) {
  const ids = docs.map((d) => d._id)
  const existing = ids.length ? await sanity.fetch(`*[_id in $ids]{_id, _type, ${FIELDS.join(', ')}}`, { ids }) : []
  const byId = new Map(existing.map((d) => [d._id, d]))

  const toCreate = []
  const toUpdate = []
  const changedDocs = []
  let unchanged = 0
  for (const doc of docs) {
    if (doc._type !== 'mucfaDonation' || !doc._id.startsWith('private.mucfa-')) throw new Error('Refusing to write a non-Mucfa record')
    const old = byId.get(doc._id)
    if (!old) { toCreate.push(doc); continue }
    if (old._type !== 'mucfaDonation') throw new Error('Refusing to change a non-Mucfa record')
    const changed = FIELDS.some((f) => (old[f] ?? null) !== (doc[f] ?? null))
    if (!changed) { unchanged += 1; continue }
    const set = {}
    const unset = []
    FIELDS.forEach((f) => { if (doc[f] !== undefined) set[f] = doc[f]; else if (old[f] !== undefined) unset.push(f) })
    toUpdate.push({ id: doc._id, set, unset })
    changedDocs.push(doc)
  }

  const ops = [
    ...toCreate.map((d) => (tx) => tx.createIfNotExists(d)),
    ...toUpdate.map((u) => (tx) => tx.patch(u.id, (p) => (u.unset.length ? p.set(u.set).unset(u.unset) : p.set(u.set)))),
  ]
  let done = 0
  // What has been committed so far: new gifts are written first, then changes.
  const committed = () => ({
    added: toCreate.slice(0, done),
    updated: changedDocs.slice(0, Math.max(0, done - toCreate.length)),
  })
  try {
    while (done < ops.length) {
      const chunk = ops.slice(done, done + 100)
      const tx = sanity.transaction()
      chunk.forEach((op) => op(tx))
      await tx.commit()
      done += chunk.length
    }
  } catch (err) {
    err.committed = committed()
    throw err
  }
  return { added: toCreate.length, updated: toUpdate.length, unchanged, committed: committed() }
}
