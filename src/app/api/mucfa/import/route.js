import { NextResponse, after } from 'next/server'
import { blockBots } from '@/lib/blockBots'
import { hasSession, sameOrigin } from '@/lib/mucfaAuth'
import { getCampaign, saveMucfaDocs } from '@/lib/mucfaStore'
import { sendMucfaSummary } from '@/lib/mucfaEmail'
import { buildDocs, MAX_ROWS } from '@/sanity/lib/mucfaImport'

export const dynamic = 'force-dynamic'

const MAX_BODY_CHARS = 3 * 1024 * 1024
const MAX_COLUMNS = 40
const MAX_CELL_CHARS = 1000

// Only plain spreadsheet values are accepted; anything else is refused.
function validRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > MAX_ROWS + 1) return false
  return rows.every((row) =>
    Array.isArray(row) && row.length <= MAX_COLUMNS &&
    row.every((c) => c === null || typeof c === 'number' || typeof c === 'boolean' ||
      (typeof c === 'string' && c.length <= MAX_CELL_CHARS))
  )
}

// Emails the admin after the reply has gone, so a mail problem never fails an upload.
function notifyAdmin(summary) {
  after(() => sendMucfaSummary(summary).catch((e) => console.error('[mucfa/import] email:', e.message)))
}

// Mucfa uploads a spreadsheet's rows. Everything is checked again here with the
// same rules as the Studio import; the browser's own preview is not trusted.
export async function POST(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Not allowed.' }, { status: 403 })
  if (!hasSession(request)) return NextResponse.json({ error: 'Your session has ended. Please sign in again.' }, { status: 401 })
  const blocked = await blockBots({ strict: true })
  if (blocked) return blocked

  const text = await request.text()
  if (text.length > MAX_BODY_CHARS) return NextResponse.json({ error: 'That file is too large. Please split it into smaller files.' }, { status: 413 })
  let body
  try { body = JSON.parse(text) } catch { return NextResponse.json({ error: 'The upload could not be read.' }, { status: 400 }) }

  const campaign = await getCampaign(body?.campaignId)
  if (!campaign) return NextResponse.json({ error: 'Please choose a campaign.' }, { status: 400 })
  if (!validRows(body?.rows)) return NextResponse.json({ error: `The file could not be read, or it has more than ${MAX_ROWS} rows.` }, { status: 400 })

  const batch = `mucfa-upload-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`
  const built = buildDocs(body.rows, { projectId: campaign.id, price: campaign.price, batch })
  if (built.tooMany) return NextResponse.json({ error: `That file has more than ${MAX_ROWS} rows.` }, { status: 400 })
  if (built.missing.length) return NextResponse.json({ error: 'The first row must be a heading row with at least a "Donor Name" column and an "Amount" column.' }, { status: 400 })

  const good = built.rows.filter((r) => r.doc).map((r) => r.doc)
  const problems = built.rows.filter((r) => !r.doc).slice(0, 50).map((r) => ({ line: r.line, errors: r.errors }))
  const failed = built.rows.length - good.length

  try {
    const { committed, ...saved } = good.length ? await saveMucfaDocs(good) : { added: 0, updated: 0, unchanged: 0 }
    if (committed) notifyAdmin({ campaignName: campaign.name, ...committed })
    console.log('[mucfa/import]', campaign.id, batch, JSON.stringify({ ...saved, failed }))
    return NextResponse.json({ ...saved, failed, problems })
  } catch (err) {
    console.error('[mucfa/import]', campaign.id, batch, err.message)
    if (err.committed) notifyAdmin({ campaignName: campaign.name, ...err.committed, stoppedEarly: true })
    return NextResponse.json({ error: 'The upload stopped part way. Rows already saved are kept; upload the same file again to add the rest (nothing is duplicated).' }, { status: 502 })
  }
}
