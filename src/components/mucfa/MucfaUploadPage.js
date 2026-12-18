'use client'

import { useCallback, useEffect, useState } from 'react'
import { buildDocs, MAX_FILE_BYTES, MAX_ROWS } from '@/sanity/lib/mucfaImport'
import { ACCEPT, downloadTemplate, readRows } from '@/sanity/lib/mucfaFile'

const font = { fontFamily: "'Manrope', -apple-system, sans-serif" }
const NAVY = '#0B1B36'
const GOLD = '#F3AF19'

const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

// Dates from Excel arrive as Date objects; send them as plain text.
const toPlain = (rows) => rows.map((r) => r.map((c) => (c instanceof Date ? c.toISOString() : c ?? null)))

function Notice({ tone, children }) {
  const tones = {
    error: { bg: '#FEF2F2', border: '#FCA5A5', color: '#991B1B' },
    good: { bg: '#F0FDF4', border: '#86EFAC', color: '#166534' },
    warn: { bg: '#FFFBEB', border: '#FCD34D', color: '#92400E' },
    info: { bg: '#F5F7FB', border: '#D6DCE8', color: NAVY },
  }[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} style={{ background: tones.bg, border: `1px solid ${tones.border}`, color: tones.color, borderRadius: 12, padding: '12px 16px', fontSize: 15, lineHeight: 1.5 }}>
      {children}
    </div>
  )
}

const button = (primary, disabled) => ({
  ...font, fontSize: 15, fontWeight: 700, borderRadius: 10, padding: '12px 20px', cursor: disabled ? 'not-allowed' : 'pointer',
  border: primary ? 'none' : `1px solid ${NAVY}33`, background: primary ? GOLD : '#fff', color: NAVY, opacity: disabled ? 0.6 : 1,
})

function SignIn({ onSignedIn, configured }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/mucfa/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.signedIn) { setPassword(''); onSignedIn() }
      else setError(data.error || 'Sign in failed. Please try again.')
    } catch {
      setError('Sign in failed. Please check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (!configured) return <Notice tone="warn">This upload page has not been set up yet. Please contact The Mico Foundation.</Notice>

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
      <label htmlFor="mucfa-password" style={{ fontSize: 15, fontWeight: 600, color: NAVY }}>Password</label>
      <input
        id="mucfa-password" type="password" autoComplete="current-password" required value={password}
        onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error} aria-describedby={error ? 'mucfa-signin-error' : undefined}
        style={{ ...font, fontSize: 16, padding: '12px 14px', borderRadius: 10, border: '1px solid #CBD2E0', color: NAVY }}
      />
      {error && <div id="mucfa-signin-error"><Notice tone="error">{error}</Notice></div>}
      <button type="submit" disabled={busy || !password} style={button(true, busy || !password)}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  )
}

function Uploader({ onSignedOut }) {
  const [campaigns, setCampaigns] = useState(null)
  const [campaignId, setCampaignId] = useState('')
  const [fileName, setFileName] = useState('')
  const [rows, setRows] = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    fetch('/api/mucfa/campaigns', { cache: 'no-store' })
      .then(async (res) => {
        if (res.status === 401) return onSignedOut()
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        setCampaigns(data.campaigns)
        if (data.campaigns.length === 1) setCampaignId(data.campaigns[0].id)
      })
      .catch((err) => setError(err.message || 'Campaigns could not be loaded. Please refresh the page.'))
  }, [onSignedOut])

  const campaign = campaigns?.find((c) => c.id === campaignId)

  const reset = () => { setRows(null); setPreview(null); setFileName('') }

  const onFile = useCallback(async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    setResult(null); setError(''); reset()
    if (!file || !campaign) return
    setFileName(file.name)
    if (file.size > MAX_FILE_BYTES) { setError('That file is too large (limit 5 MB). Please split it into smaller files.'); return }
    try {
      const raw = await readRows(file)
      const built = buildDocs(raw, { projectId: campaign.id, price: campaign.price, batch: 'preview' })
      if (built.tooMany) { setError(`That file has more than ${MAX_ROWS} rows. Please split it into smaller files.`); return }
      if (built.missing.length) { setError('The first row must be a heading row with at least a "Donor Name" column and an "Amount" column. Download the template to see the layout.'); return }
      if (!built.rows.length) { setError('No donation rows were found in that file.'); return }
      setRows(toPlain(raw))
      setPreview(built.rows)
    } catch (err) {
      setError(err?.message || 'That file could not be read.')
    }
  }, [campaign])

  const upload = async () => {
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/mucfa/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ campaignId, rows }) })
      const data = await res.json().catch(() => ({}))
      if (res.status === 401) { onSignedOut(); return }
      if (!res.ok) throw new Error(data.error || 'The upload failed. Please try again.')
      setResult(data)
      reset()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const signOut = async () => {
    await fetch('/api/mucfa/session', { method: 'DELETE' }).catch(() => {})
    onSignedOut()
  }

  const good = (preview || []).filter((r) => r.doc)
  const bad = (preview || []).filter((r) => !r.doc)
  const totalAmount = good.reduce((s, r) => s + r.doc.amount, 0)
  const totalBricks = good.reduce((s, r) => s + r.doc.blockCount, 0)

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" onClick={signOut} style={{ ...button(false, false), padding: '8px 14px', fontSize: 14 }}>Sign out</button>
      </div>

      {!campaigns && !error && <p aria-live="polite" style={{ margin: 0 }}>Loading campaigns…</p>}

      {campaigns && campaigns.length === 0 &&<Notice tone="warn">There is no brick campaign open at the moment.</Notice>}

      {campaigns && campaigns.length > 0 && (
        <div style={{ display: 'grid', gap: 8 }}>
          <label htmlFor="mucfa-campaign" style={{ fontSize: 15, fontWeight: 600, color: NAVY }}>Campaign</label>
          <select
            id="mucfa-campaign" value={campaignId} onChange={(e) => { setCampaignId(e.target.value); reset(); setResult(null) }}
            style={{ ...font, fontSize: 16, padding: '12px 14px', borderRadius: 10, border: '1px solid #CBD2E0', color: NAVY, background: '#fff' }}
          >
            <option value="">Choose a campaign…</option>
            {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name} (${c.price} a brick)</option>)}
          </select>
        </div>
      )}

      {campaign && (
        <>
          <Notice tone="info">
            <strong>Columns.</strong> Required: <strong>Donor Name</strong> and <strong>Amount</strong>. Optional: Bricks (worked out from the amount at ${campaign.price} a brick if left out), Date (YYYY-MM-DD), Name on Wall, Anonymous (Yes/No), Show on Wall (Yes/No), Reference, Email, Phone, Notes.
            Uploading the same file again does not create duplicates: gifts with the same Reference are updated.
          </Notice>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" onClick={downloadTemplate} style={button(false, false)}>Download template (CSV)</button>
            <label htmlFor="mucfa-file" style={{ ...button(true, false), display: 'inline-block' }}>Choose Excel or CSV file…</label>
            <input id="mucfa-file" type="file" accept={ACCEPT} onChange={onFile} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
            {fileName && <span style={{ fontSize: 14, color: '#4B5563' }}>{fileName}</span>}
          </div>
        </>
      )}

      {error && <Notice tone="error">{error}</Notice>}

      {result && (
        <Notice tone="good">
          Done. <strong>{plural(result.added, 'donation')}</strong> added.
          {result.updated > 0 && <> {plural(result.updated, 'donation')} already on file {result.updated === 1 ? 'was' : 'were'} updated.</>}
          {result.unchanged > 0 && <> {plural(result.unchanged, 'row')} already matched and {result.unchanged === 1 ? 'was' : 'were'} left as {result.unchanged === 1 ? 'it was' : 'they were'}.</>}
          {result.failed > 0 && <> {plural(result.failed, 'row')} had problems and {result.failed === 1 ? 'was' : 'were'} not added.</>}
          {result.problems?.length > 0 && (
            <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
              {result.problems.map((p) => <li key={p.line}>Row {p.line}: {p.errors.join('; ')}</li>)}
            </ul>
          )}
        </Notice>
      )}

      {preview && (
        <div style={{ display: 'grid', gap: 16 }}>
          <Notice tone={bad.length ? 'warn' : 'good'}>
            <strong>{good.length}</strong> ready to upload: <strong>{plural(totalBricks, 'brick')}</strong>, <strong>${money(totalAmount)}</strong>.
            {bad.length > 0 && <> <strong>{bad.length}</strong> {bad.length === 1 ? 'row has' : 'rows have'} problems and will be left out. Fix the file and upload it again; rows already added are never duplicated.</>}
          </Notice>

          {bad.length > 0 && (
            <Notice tone="error">
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {bad.slice(0, 50).map((r) => <li key={r.line}>Row {r.line}: {r.errors.join('; ')}</li>)}
              </ul>
              {bad.length > 50 && <div>…and {bad.length - 50} more.</div>}
            </Notice>
          )}

          {good.length > 0 && (
            <div style={{ overflowX: 'auto', border: '1px solid #E5E7EB', borderRadius: 12 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, color: NAVY }}>
                <caption style={{ textAlign: 'left', padding: '10px 12px', fontWeight: 600 }}>Preview{good.length > 100 ? ` (first 100 of ${good.length})` : ''}</caption>
                <thead>
                  <tr style={{ textAlign: 'left', background: '#F5F7FB' }}>
                    {['Row', 'Donor', 'Amount', 'Bricks', 'Date', 'On the wall as', 'Notes'].map((h) => <th key={h} scope="col" style={{ padding: '8px 12px' }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {good.slice(0, 100).map((r) => (
                    <tr key={r.line} style={{ borderTop: '1px solid #EEF0F4' }}>
                      <td style={{ padding: '6px 12px' }}>{r.line}</td>
                      <td style={{ padding: '6px 12px' }}>{r.doc.donorName}</td>
                      <td style={{ padding: '6px 12px' }}>${money(r.doc.amount)}</td>
                      <td style={{ padding: '6px 12px' }}>{r.doc.blockCount}</td>
                      <td style={{ padding: '6px 12px' }}>{new Date(r.doc.processedAt).toLocaleDateString('en-US', { timeZone: 'America/Jamaica', year: 'numeric', month: 'short', day: 'numeric' })}</td>
                      <td style={{ padding: '6px 12px' }}>{r.doc.wallApproved ? r.doc.engravingName : '(not shown)'}</td>
                      <td style={{ padding: '6px 12px', color: '#92400E' }}>{r.warnings.join('; ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" onClick={upload} disabled={busy || good.length === 0} style={button(true, busy || good.length === 0)}>
              {busy ? 'Uploading…' : `Upload ${plural(good.length, 'donation')}`}
            </button>
            <button type="button" onClick={reset} disabled={busy} style={button(false, busy)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function MucfaUploadPage() {
  const [state, setState] = useState({ loading: true, signedIn: false, configured: true })

  const refresh = useCallback(() => {
    fetch('/api/mucfa/session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setState({ loading: false, signedIn: !!d.signedIn, configured: d.configured !== false }))
      .catch(() => setState({ loading: false, signedIn: false, configured: true }))
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const signedOut = useCallback(() => setState((s) => ({ ...s, signedIn: false })), [])

  return (
    <div style={{ ...font, minHeight: '100vh', background: '#F5F7FB', color: NAVY }}>
      <header style={{ background: NAVY, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <img src="/images/brand/mico-m-icon.png" alt="" width={40} height={40} style={{ borderRadius: 8 }} />
        <div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>The Mico Foundation</div>
          <div style={{ color: GOLD, fontSize: 14 }}>Mucfa donor upload</div>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '32px 20px 64px' }}>
        <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 8px 30px rgba(11,27,54,0.08)', padding: 'clamp(20px, 4vw, 36px)', display: 'grid', gap: 20 }}>
          <h1 style={{ fontSize: 'clamp(26px, 4vw, 34px)', fontWeight: 800, margin: 0 }}>Upload Mucfa campaign donors</h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: '#4B5563' }}>
            Upload the Excel or CSV list of gifts Mucfa received for a brick campaign. Each donor is added to the campaign
            totals and, unless marked otherwise, shown on the Miconians Legacy Wall.
          </p>
          {state.loading
            ? <p aria-live="polite">Loading…</p>
            : state.signedIn
              ? <Uploader onSignedOut={signedOut} />
              : <SignIn configured={state.configured} onSignedIn={refresh} />}
        </div>
      </main>
    </div>
  )
}
