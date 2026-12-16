// Turns rows from a Mucfa spreadsheet (CSV or Excel) into "mucfaDonation" documents.
// Pure functions (no Studio imports) so they can be tested on their own.

export const TEMPLATE_CSV =
  'Donor Name,Amount,Bricks,Date,Name on Wall,Anonymous,Show on Wall,Reference,Email,Phone,Notes\n' +
  'Jane Brown,190,1,2026-12-10,Jane Brown,No,Yes,MUC-0001,,,\n' +
  'John & Mary Smith,380,2,2026-12-11,The Smith Family,No,Yes,MUC-0002,,,\n' +
  'Anonymous Friend,570,3,2026-12-12,,Yes,Yes,MUC-0003,,,\n'

// Header text → field. Matching ignores case, spaces and punctuation.
const ALIASES = {
  donorName: ['donorname', 'donor', 'name', 'fullname', 'givername', 'contributor'],
  amount: ['amount', 'amountusd', 'total', 'donation', 'amountpaid', 'value'],
  blockCount: ['bricks', 'brick', 'blocks', 'block', 'blockcount', 'brickcount', 'numberofbricks', 'quantity', 'qty'],
  date: ['date', 'datereceived', 'processedat', 'donationdate', 'received'],
  engravingName: ['nameonwall', 'engravingname', 'engraving', 'wallname', 'nameengraved', 'nameonbrick', 'engravedname'],
  anonymous: ['anonymous', 'anon', 'wallanonymous'],
  showOnWall: ['showonwall', 'wall', 'onwall', 'wallapproved', 'showonthewall'],
  reference: ['reference', 'ref', 'receipt', 'receiptnumber', 'transactionid', 'transaction', 'referencenumber', 'id'],
  email: ['email', 'emailaddress'],
  phone: ['phone', 'phonenumber', 'telephone', 'mobile'],
  notes: ['notes', 'note', 'comment', 'comments'],
}

export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const MAX_ROWS = 2000
const MAX_AMOUNT = 1000000
const LIMITS = { donorName: 100, engravingName: 100, reference: 60, email: 120, phone: 30, notes: 500 }

// Plain text only: drops control characters, collapses spaces, and removes a leading
// = + @ (or - before a letter) so a cell can never act as a spreadsheet formula
// if this data is ever exported to Excel again.
function cleanText(v) {
  let t = String(v ?? '').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim()
  t = t.replace(/^[=+@]+\s*/, '').replace(/^-(?=\D)/, '')
  return t
}
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/
const PHONE_RE = /^[0-9+()\-.\s]{5,30}$/

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')

export function mapHeaders(headerRow) {
  const map = {}
  headerRow.forEach((h, i) => {
    const key = norm(h)
    if (!key) return
    for (const [field, names] of Object.entries(ALIASES)) {
      if (map[field] === undefined && names.includes(key)) { map[field] = i; break }
    }
  })
  return map
}

const YES = new Set(['yes', 'y', 'true', '1', 'x', 'on'])
const NO = new Set(['no', 'n', 'false', '0', 'off'])
const asBool = (v, dflt) => {
  const s = String(v ?? '').trim().toLowerCase()
  if (!s) return dflt
  if (YES.has(s)) return true
  if (NO.has(s)) return false
  return dflt
}

const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']

// Returns an ISO string (noon Jamaica time for date-only values) or { error }.
export function parseDate(v) {
  if (v === null || v === undefined || v === '') return { value: null }
  const noon = (y, m, d) => {
    if (m < 1 || m > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return { error: `Date "${v}" is not valid` }
    const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const dt = new Date(`${iso}T12:00:00-05:00`)
    if (Number.isNaN(dt.getTime()) || dt.getUTCDate() !== d) return { error: `Date "${v}" is not valid` }
    return { value: dt.toISOString() }
  }
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return { error: 'Date is not valid' }
    return noon(v.getUTCFullYear(), v.getUTCMonth() + 1, v.getUTCDate())
  }
  const s = String(v).trim()
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/)
  if (m) return noon(+m[1], +m[2], +m[3])
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/)
  if (m) {
    const a = +m[1], b = +m[2], y = +m[3]
    if (a > 12) return noon(y, b, a)          // 25/12/2026
    if (b > 12) return noon(y, a, b)          // 12/25/2026
    if (a === b) return noon(y, a, b)
    return { error: `Date "${s}" could be day/month or month/day — please write it as YYYY-MM-DD (for example 2026-12-10)` }
  }
  m = s.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/)            // December 10, 2026
  if (m && MONTHS.includes(m[1].slice(0, 3).toLowerCase())) return noon(+m[3], MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, +m[2])
  m = s.match(/^(\d{1,2})\s+([A-Za-z]+)\.?,?\s+(\d{4})$/)            // 10 December 2026
  if (m && MONTHS.includes(m[2].slice(0, 3).toLowerCase())) return noon(+m[3], MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, +m[1])
  return { error: `Date "${s}" was not understood — please use YYYY-MM-DD (for example 2026-12-10)` }
}

const parseMoney = (v) => {
  if (typeof v === 'number') return v
  const s = String(v ?? '').replace(/[^0-9.\-]/g, '')
  return s ? Number(s) : NaN
}

// Small stable hash → short id fragment.
function hash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

/**
 * rows: array of arrays (first non-empty row = headers).
 * Returns { rows: [{ line, doc?, errors[], warnings[] }], missing: [fieldNames] }
 * doc is the full document (with deterministic _id) ready for createIfNotExists.
 */
export function buildDocs(rows, { projectId, price, batch }) {
  if (rows.length > MAX_ROWS + 1) return { rows: [], missing: [], tooMany: true }
  const grid = rows.filter((r) => r && r.some((c) => String(c ?? '').trim() !== ''))
  if (!grid.length) return { rows: [], missing: ['donorName', 'amount'] }
  const map = mapHeaders(grid[0])
  const missing = ['donorName', 'amount'].filter((f) => map[f] === undefined)
  if (missing.length) return { rows: [], missing }

  const seen = new Map()
  const out = []
  grid.slice(1).forEach((r, idx) => {
    const line = idx + 2
    const get = (f) => (map[f] === undefined ? '' : r[map[f]])
    const errors = []
    const warnings = []

    const donorName = cleanText(get('donorName'))
    if (donorName.length < 2) errors.push('Donor name is missing')
    else if (donorName.length > LIMITS.donorName) errors.push(`Donor name is longer than ${LIMITS.donorName} characters`)
    else if (/[<>]/.test(donorName)) errors.push('Donor name contains the characters < or >, which are not allowed')

    const amount = parseMoney(get('amount'))
    if (!Number.isFinite(amount) || amount < 0) errors.push('Amount is missing or not a number')
    else if (amount > MAX_AMOUNT) errors.push(`Amount is over $${MAX_AMOUNT.toLocaleString('en-US')} — please check it`)

    let blockCount = parseMoney(get('blockCount'))
    if (!Number.isFinite(blockCount) || String(get('blockCount')).trim() === '') {
      if (Number.isFinite(amount) && amount <= MAX_AMOUNT && price > 0) {
        blockCount = Math.max(1, Math.round(amount / price))
        warnings.push(`Bricks worked out as ${blockCount} from the amount (at $${price} each)`)
      } else {
        errors.push('Number of bricks is missing')
      }
    } else if (!Number.isInteger(blockCount) || blockCount < 1 || blockCount > 10000) {
      errors.push('Bricks must be a whole number of 1 or more')
    } else if (Number.isFinite(amount) && price > 0 && Math.abs(amount - blockCount * price) > 0.005) {
      warnings.push(`Amount $${amount} does not match ${blockCount} × $${price} — please check`)
    }

    const dt = parseDate(get('date'))
    let processedAt = dt.value
    if (dt.error) errors.push(dt.error)
    else if (processedAt && Date.parse(processedAt) > Date.now() + 36 * 3600 * 1000) errors.push('Date is in the future')
    else if (!processedAt) {
      processedAt = new Date().toISOString()
      warnings.push('No date given — today’s date will be used')
    }

    const anonymous = asBool(get('anonymous'), false)
    const wallApproved = asBool(get('showOnWall'), true)
    const nameOnWall = cleanText(get('engravingName'))
    if (nameOnWall.length > LIMITS.engravingName) errors.push(`Name on Wall is longer than ${LIMITS.engravingName} characters`)
    else if (/[<>]/.test(nameOnWall)) errors.push('Name on Wall contains the characters < or >, which are not allowed')
    const engravingName = anonymous ? 'Anonymous' : (nameOnWall || donorName)
    const reference = cleanText(get('reference'))
    if (reference.length > LIMITS.reference) errors.push(`Reference is longer than ${LIMITS.reference} characters`)
    const email = cleanText(get('email'))
    if (email && (email.length > LIMITS.email || !EMAIL_RE.test(email))) errors.push('Email address is not valid')
    const phone = cleanText(get('phone'))
    if (phone && !PHONE_RE.test(phone)) errors.push('Phone number is not valid (digits, spaces, + ( ) - . only)')
    const notes = cleanText(get('notes'))
    if (notes.length > LIMITS.notes) errors.push(`Notes are longer than ${LIMITS.notes} characters`)

    if (errors.length) { out.push({ line, errors, warnings }); return }

    const pid = String(projectId).replace(/^drafts\./, '').replace(/[^A-Za-z0-9]/g, '')
    let key
    if (reference) key = `ref|${reference.toLowerCase()}|${donorName.toLowerCase()}`
    else {
      const base = `${processedAt.slice(0, 10)}|${donorName.toLowerCase()}|${amount}|${blockCount}`
      const n = (seen.get(base) || 0) + 1
      seen.set(base, n)
      key = `${base}|${n}`
    }
    const doc = {
      // "private." keeps donor emails/phones unreadable without logging in (see src/lib/privateId.js).
      _id: `private.mucfa-${pid}-${hash(key)}`,
      _type: 'mucfaDonation',
      project: { _type: 'reference', _ref: projectId, _weak: true },
      donorName,
      amount: Math.round(amount * 100) / 100,
      blockCount,
      processedAt,
      engravingName,
      wallAnonymous: anonymous,
      wallApproved,
      status: 'completed',
      source: 'import',
      importBatch: batch,
    }
    if (email) doc.email = email
    if (phone) doc.phone = phone
    if (notes) doc.notes = notes
    if (reference) doc.reference = reference
    out.push({ line, doc, errors, warnings })
  })

  // The same gift twice in one file (same id) would count twice: keep the first only.
  const ids = new Map()
  for (const r of out) {
    if (!r.doc) continue
    if (ids.has(r.doc._id)) {
      r.errors.push(`Same gift as row ${ids.get(r.doc._id)} (same Reference and donor) — left out so it is not counted twice`)
      r.doc = undefined
    } else ids.set(r.doc._id, r.line)
  }
  // One Reference used by different donors is usually a spreadsheet mistake.
  const refs = new Map()
  for (const r of out) {
    if (!r.doc?.reference) continue
    const k = r.doc.reference.toLowerCase()
    if (!refs.has(k)) refs.set(k, [])
    refs.get(k).push(r)
  }
  for (const list of refs.values()) {
    const names = new Set(list.map((r) => r.doc.donorName.toLowerCase()))
    if (names.size > 1) list.forEach((r) => r.warnings.push(`Reference ${r.doc.reference} is used for ${names.size} different donors — check it`))
  }
  return { rows: out, missing: [] }
}
