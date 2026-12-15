'use client'

import { useCallback, useEffect, useState } from 'react'
import { useClient } from 'sanity'
import { Box, Button, Card, Flex, Stack, Text, Heading } from '@sanity/ui'
import Papa from 'papaparse'
import { readSheet } from 'read-excel-file/browser'
import { buildDocs, TEMPLATE_CSV, MAX_FILE_BYTES, MAX_ROWS } from '../lib/mucfaImport'

const ACCEPT = '.csv,.xlsx'

function downloadTemplate() {
  const blob = new Blob([TEMPLATE_CSV], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'mucfa-donations-template.csv'
  a.click()
  URL.revokeObjectURL(url)
}

async function readRows(file) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.xlsx')) return readSheet(file)
  if (name.endsWith('.csv')) {
    const text = await file.text()
    const res = Papa.parse(text.replace(/^﻿/, ''), { skipEmptyLines: 'greedy' })
    return res.data
  }
  throw new Error('Please choose an .xlsx (Excel) or .csv file. Older .xls files: open them in Excel and use Save As → Excel Workbook (.xlsx).')
}

export default function MucfaImportPane({ options }) {
  const projectId = options?.projectId
  const client = useClient({ apiVersion: '2024-01-01' })
  const [price, setPrice] = useState(190)
  const [fileName, setFileName] = useState('')
  const [parsed, setParsed] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    let live = true
    client.fetch('*[_id == $id][0].blockCampaign.pricePerBlock', { id: projectId })
      .then((p) => { if (live && p > 0) setPrice(p) })
      .catch(() => {})
    return () => { live = false }
  }, [client, projectId])

  const onFile = useCallback(async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    setResult(null); setError(''); setParsed(null)
    if (!file) return
    setFileName(file.name)
    if (file.size > MAX_FILE_BYTES) { setError('That file is too large (limit 5 MB). Please split it into smaller files.'); return }
    try {
      const rows = await readRows(file)
      const batch = `import-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`
      const built = buildDocs(rows, { projectId, price, batch })
      if (built.tooMany) { setError(`That file has more than ${MAX_ROWS} rows. Please split it into smaller files.`); return }
      if (built.missing.length) {
        setError('The first row must be a heading row with at least a "Donor Name" column and an "Amount" column. Download the template to see the layout.')
        return
      }
      if (!built.rows.length) { setError('No donation rows were found in that file.'); return }
      setParsed(built.rows)
    } catch (err) {
      setError(err?.message || 'That file could not be read.')
    }
  }, [projectId, price])

  const good = (parsed || []).filter((r) => r.doc)
  const bad = (parsed || []).filter((r) => !r.doc)
  const totalAmount = good.reduce((s, r) => s + r.doc.amount, 0)
  const totalBricks = good.reduce((s, r) => s + r.doc.blockCount, 0)

  const runImport = async () => {
    setBusy(true); setError('')
    try {
      const ids = good.map((r) => r.doc._id)
      const existing = await client.fetch('*[_id in $ids]', { ids })
      const byId = new Map(existing.map((d) => [d._id, d]))
      const FIELDS = ['donorName', 'amount', 'blockCount', 'processedAt', 'engravingName', 'wallAnonymous', 'wallApproved', 'email', 'phone', 'notes', 'reference']
      const toCreate = []
      const toUpdate = []
      let unchanged = 0
      for (const r of good) {
        const old = byId.get(r.doc._id)
        if (!old) { toCreate.push(r.doc); continue }
        const changed = FIELDS.some((f) => (old[f] ?? null) !== (r.doc[f] ?? null))
        if (!changed) { unchanged += 1; continue }
        const set = {}
        const unset = []
        FIELDS.forEach((f) => { if (r.doc[f] !== undefined) set[f] = r.doc[f]; else if (old[f] !== undefined) unset.push(f) })
        toUpdate.push({ id: r.doc._id, set, unset })
      }
      const ops = [
        ...toCreate.map((d) => (tx) => tx.createIfNotExists(d)),
        ...toUpdate.map((u) => (tx) => tx.patch(u.id, (pt) => (u.unset.length ? pt.set(u.set).unset(u.unset) : pt.set(u.set)))),
      ]
      for (let i = 0; i < ops.length; i += 100) {
        const tx = client.transaction()
        ops.slice(i, i + 100).forEach((op) => op(tx))
        await tx.commit()
      }
      setResult({ added: toCreate.length, updated: toUpdate.length, unchanged, failed: bad.length })
      setParsed(null); setFileName('')
    } catch (err) {
      setError(`The import stopped: ${err?.message || 'unknown error'}. Rows already saved are kept; run it again to add the rest (nothing is duplicated).`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Box padding={4} style={{ maxWidth: 900 }}>
      <Stack space={4}>
        <Heading size={2}>Import Mucfa donations</Heading>
        <Text size={1} muted>
          Upload an Excel (.xlsx) or CSV file of the gifts Mucfa received for this campaign. Every donor is added to the
          Mucfa list, counted in the campaign totals and shown on the Wall of Honour. Uploading a file again will not create
          duplicates: gifts with the same Reference are updated with the latest details from the file.
        </Text>

        <Card padding={3} radius={2} tone="primary" border>
          <Stack space={2}>
            <Text size={1} weight="semibold">Columns</Text>
            <Text size={1}>Required: <b>Donor Name</b>, <b>Amount</b>. Optional: Bricks (worked out from the amount at ${price} each if left out), Date (use YYYY-MM-DD), Name on Wall, Anonymous (Yes/No), Show on Wall (Yes/No), Reference, Email, Phone, Notes.</Text>
          </Stack>
        </Card>

        <Flex gap={3} wrap="wrap" align="center">
          <Button text="Download template (CSV)" mode="ghost" onClick={downloadTemplate} />
          <label style={{ cursor: 'pointer' }}>
            <input type="file" accept={ACCEPT} onChange={onFile} style={{ display: 'none' }} />
            <Card as="span" padding={3} radius={2} tone="positive" border style={{ display: 'inline-block', fontWeight: 600 }}>
              Choose Excel or CSV file…
            </Card>
          </label>
          {fileName && <Text size={1} muted>{fileName}</Text>}
        </Flex>

        {error && <Card padding={3} radius={2} tone="critical" border><Text size={1}>{error}</Text></Card>}

        {result && (
          <Card padding={3} radius={2} tone="positive" border>
            <Text size={1}>
              Done. <b>{result.added}</b> donation{result.added === 1 ? '' : 's'} added.
              {result.updated > 0 && <> <b>{result.updated}</b> existing donation{result.updated === 1 ? ' was' : 's were'} updated with the new details from the file.</>}
              {result.unchanged > 0 && <> {result.unchanged} already matched and {result.unchanged === 1 ? 'was' : 'were'} left as they are.</>}
              {result.failed > 0 && <> {result.failed} row{result.failed === 1 ? '' : 's'} had problems and {result.failed === 1 ? 'was' : 'were'} not added.</>}
              {' '}Open “All Mucfa Donations” to see them.
            </Text>
          </Card>
        )}

        {parsed && (
          <Stack space={3}>
            <Card padding={3} radius={2} tone={bad.length ? 'caution' : 'positive'} border>
              <Text size={1}>
                <b>{good.length}</b> ready to import — <b>{totalBricks}</b> brick{totalBricks === 1 ? '' : 's'}, <b>${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>.
                {bad.length > 0 && <> <b>{bad.length}</b> row{bad.length === 1 ? ' has' : 's have'} problems and will be left out (fix the file and upload again — rows already added are never duplicated).</>}
              </Text>
            </Card>

            {bad.length > 0 && (
              <Card padding={3} radius={2} tone="critical" border>
                <Stack space={2}>
                  {bad.slice(0, 50).map((r) => (
                    <Text key={r.line} size={1}>Row {r.line}: {r.errors.join('; ')}</Text>
                  ))}
                  {bad.length > 50 && <Text size={1} muted>…and {bad.length - 50} more.</Text>}
                </Stack>
              </Card>
            )}

            <Card border radius={2} style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #ccc' }}>
                    {['Row', 'Donor', 'Amount', 'Bricks', 'Date', 'On wall as', 'Notes'].map((h) => <th key={h} style={{ padding: '8px 10px' }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {good.slice(0, 100).map((r) => (
                    <tr key={r.line} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '6px 10px' }}>{r.line}</td>
                      <td style={{ padding: '6px 10px' }}>{r.doc.donorName}</td>
                      <td style={{ padding: '6px 10px' }}>${r.doc.amount.toFixed(2)}</td>
                      <td style={{ padding: '6px 10px' }}>{r.doc.blockCount}</td>
                      <td style={{ padding: '6px 10px' }}>{new Date(r.doc.processedAt).toLocaleDateString('en-US', { timeZone: 'America/Jamaica', year: 'numeric', month: 'short', day: 'numeric' })}</td>
                      <td style={{ padding: '6px 10px' }}>{r.doc.wallApproved ? r.doc.engravingName : '(hidden)'}</td>
                      <td style={{ padding: '6px 10px', color: '#a60' }}>{r.warnings.join('; ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {good.length > 100 && <Box padding={3}><Text size={1} muted>Showing the first 100 of {good.length}.</Text></Box>}
            </Card>

            <Flex gap={3}>
              <Button text={busy ? 'Importing…' : `Import ${good.length} donation${good.length === 1 ? '' : 's'}`} tone="positive" disabled={busy || good.length === 0} onClick={runImport} />
              <Button text="Cancel" mode="ghost" disabled={busy} onClick={() => { setParsed(null); setFileName('') }} />
            </Flex>
          </Stack>
        )}
      </Stack>
    </Box>
  )
}
