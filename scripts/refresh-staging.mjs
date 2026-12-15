// Refreshes the Sanity "staging" dataset with the current content of "production".
//
//   npm run refresh-staging                       copy content (safe to run any time)
//   npm run refresh-staging -- --dry-run          show what would change, change nothing
//   npm run refresh-staging -- --clear-test-donations
//                                                 also delete test donations / Mucfa gifts in staging
//
// - Only ever WRITES to "staging". Production is read-only here.
// - Never copies private records (donations, contact messages, subscribers, pledge /
//   endowment submissions, health logs) from production.
// - Copies any images / files staging is missing, re-linking them correctly.
// - Removes content from staging that was deleted in production.
// Needs SANITY_API_WRITE_TOKEN (or SANITY_API_TOKEN) in .env.local.

import { createClient } from '@sanity/client'
import fs from 'fs'

const PROJECT = '348z9r03'
const SOURCE = 'production'
const TARGET = 'staging'
const PRIVATE_TYPES = ['donation', 'mucfaDonation', 'contactSubmission', 'newsletterSubscriber',
  'endowmentSubmission', 'pledgeSubmission', 'sponsorshipSubmission', 'communitySignup', 'healthCheck']
const dryRun = process.argv.includes('--dry-run')
const clearTests = process.argv.includes('--clear-test-donations')

const envText = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : ''
const env = Object.fromEntries(envText.split('\n').filter((l) => l.includes('=') && !l.startsWith('#'))
  .map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')] }))
const token = process.env.SANITY_API_WRITE_TOKEN || env.SANITY_API_WRITE_TOKEN || env.SANITY_API_TOKEN
if (!token) { console.error('No Sanity token found in .env.local'); process.exit(1) }

const mk = (dataset) => createClient({ projectId: PROJECT, dataset, apiVersion: '2024-01-01', useCdn: false, token, timeout: 600000 })
const src = mk(SOURCE)
const dst = mk(TARGET)
if (SOURCE === TARGET) process.exit(1) // never write to the source

const ASSETS = '*[_type in ["sanity.imageAsset","sanity.fileAsset"]]{_id,_type,url,originalFilename,mimeType,size}'
const suffix = (id) => id.split('-').slice(2).join('-')

// 1) Make sure every asset exists in staging; remember id changes.
const [srcAssets, dstAssets] = await Promise.all([src.fetch(ASSETS), dst.fetch(ASSETS)])
const have = new Set(dstAssets.map((a) => a._id))
const idMap = new Map()
const missing = srcAssets.filter((a) => !have.has(a._id))
console.log(`Assets: ${srcAssets.length} in ${SOURCE}, ${missing.length} missing in ${TARGET}`)
for (const a of missing) {
  // an earlier run may already have stored it under a different id
  const prior = dstAssets.find((d) => d._type === a._type && d.originalFilename === a.originalFilename && suffix(d._id) === suffix(a._id) && d._id !== a._id)
  if (prior) { idMap.set(a._id, prior._id); continue }
  if (dryRun) { console.log('  would copy', a.originalFilename, Math.round((a.size || 0) / 1048576) + ' MB'); continue }
  const kind = a._type === 'sanity.imageAsset' ? 'images' : 'files'
  const res = await fetch(a.url)
  if (!res.ok) { console.log('  download failed', a.originalFilename, res.status); continue }
  const body = Buffer.from(await res.arrayBuffer())
  const up = await fetch(`https://${PROJECT}.api.sanity.io/v2024-01-01/assets/${kind}/${TARGET}?filename=${encodeURIComponent(a.originalFilename || 'file')}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': a.mimeType || 'application/octet-stream' }, body,
  })
  if (!up.ok) { console.log('  upload failed', a.originalFilename, up.status, (await up.text()).slice(0, 120)); continue }
  const newId = (await up.json()).document?._id
  if (newId && newId !== a._id) idMap.set(a._id, newId)
  console.log('  copied', a.originalFilename)
}
const remap = (doc) => { if (!idMap.size) return doc; let s = JSON.stringify(doc); for (const [o, n] of idMap) s = s.split(`"${o}"`).join(`"${n}"`); return JSON.parse(s) }

// 2) Copy content documents (never private records, never system documents).
const isContent = '!(_type match "sanity.*") && !(_type match "system.*") && !(_type in $priv)'
const docs = await src.fetch(`*[${isContent}]`, { priv: PRIVATE_TYPES })
console.log(`Documents: ${docs.length} to copy from ${SOURCE}`)

// 3) Staging documents that no longer exist in production.
const srcIds = new Set(docs.map((d) => d._id))
const stale = (await dst.fetch(`*[${isContent}]{_id}`, { priv: PRIVATE_TYPES })).map((d) => d._id).filter((id) => !srcIds.has(id))
const tests = clearTests ? (await dst.fetch('*[_type in ["donation","mucfaDonation"]]._id')) : []
console.log(`Removing from ${TARGET}: ${stale.length} outdated content document(s)${clearTests ? `, ${tests.length} test donation(s)` : ''}`)

if (dryRun) { console.log('Dry run: nothing was changed.'); process.exit(0) }

for (let i = 0; i < docs.length; i += 20) {
  const tx = dst.transaction()
  docs.slice(i, i + 20).forEach((d) => tx.createOrReplace(remap(d)))
  await tx.commit()
}
const del = [...stale, ...tests]
for (let i = 0; i < del.length; i += 50) {
  const tx = dst.transaction()
  del.slice(i, i + 50).forEach((id) => tx.delete(id))
  await tx.commit()
}

// 4) Check that every image / file link in staging points at something that exists.
const all = await dst.fetch('*[!(_type match "sanity.*") && !(_type match "system.*")]')
const ids = new Set(await dst.fetch('*[_type in ["sanity.imageAsset","sanity.fileAsset"]]._id'))
const refs = new Set()
const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (typeof v._ref === 'string' && /^(image|file)-/.test(v._ref)) refs.add(v._ref); Object.values(v).forEach(walk) } }
all.forEach(walk)
const dangling = [...refs].filter((r) => !ids.has(r))
console.log(`Done. ${TARGET} now has ${all.length} documents; ${refs.size} image/file links, ${dangling.length} broken.`)
if (dangling.length) { console.log('Broken links:', dangling.slice(0, 10)); process.exit(2) }
