'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useClient } from 'sanity'
import { Box, Button, Card, Flex, Stack, Text, Heading } from '@sanity/ui'

const RANGES = [
  { key: '7', label: 'Last 7 days', days: 7 },
  { key: '30', label: 'Last 30 days', days: 30 },
  { key: 'all', label: 'All time', days: null },
]

const names = typeof Intl !== 'undefined' && Intl.DisplayNames ? new Intl.DisplayNames(['en'], { type: 'region' }) : null
function countryName(code) {
  if (code === 'XX') return 'Unknown'
  try { return names?.of(code) || code } catch { return code }
}

// Jamaica's calendar date, the same one the counter uses to start a new day.
const todayJamaica = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Jamaica' })
function daysAgo(n) {
  const d = new Date(todayJamaica() + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() - (n - 1))
  return d.toISOString().slice(0, 10)
}

export default function TrafficPane() {
  const client = useClient({ apiVersion: '2024-01-01' })
  const [days, setDays] = useState(null)
  const [error, setError] = useState('')
  const [range, setRange] = useState('30')

  const load = useCallback(() => {
    client
      .fetch('*[_type == "trafficDay"] | order(date desc){ date, total, countries }')
      .then((d) => { setError(''); setDays(d) })
      .catch(() => setError('Could not load the traffic figures. Try again in a moment.'))
  }, [client])
  useEffect(() => { load() }, [load])

  const { rows, total, since } = useMemo(() => {
    const r = RANGES.find((x) => x.key === range)
    const from = r?.days ? daysAgo(r.days) : null
    const sel = (days || []).filter((d) => !from || d.date >= from)
    const byCountry = {}
    let sum = 0
    for (const d of sel) {
      for (const [code, n] of Object.entries(d.countries || {})) {
        byCountry[code] = (byCountry[code] || 0) + (Number(n) || 0)
        sum += Number(n) || 0
      }
    }
    const list = Object.entries(byCountry)
      .map(([code, n]) => ({ code, name: countryName(code), n }))
      .sort((a, b) => b.n - a.n)
    const first = (days || []).length ? days[days.length - 1].date : null
    return { rows: list, total: sum, since: first }
  }, [days, range])

  return (
    <Box padding={4} style={{ maxWidth: 720 }}>
      <Stack space={5}>
        <Heading size={2}>Traffic by Location</Heading>

        <Text size={2} muted>
          Where visits to the home page come from. A visit is counted once each time someone opens
          the home page in a new browser tab or session, so one person can appear more than once.
          Only the country is recorded, nothing about the visitor. Counting is on the live website
          only{since ? `, and started on ${since}` : ''}.
        </Text>

        <Flex gap={2} wrap="wrap">
          {RANGES.map((r) => (
            <Button key={r.key} text={r.label} mode={range === r.key ? 'default' : 'ghost'} tone={range === r.key ? 'primary' : 'default'} onClick={() => setRange(r.key)} />
          ))}
          <Button text="Refresh" mode="bleed" onClick={load} />
        </Flex>

        {error ? <Card padding={3} tone="critical" radius={2}><Text size={2}>{error}</Text></Card> : null}

        {days === null && !error ? <Text size={2} muted>Loading…</Text> : null}

        {days !== null ? (
          <Stack space={3}>
            <Text size={3} weight="semibold">{total.toLocaleString()} visit{total === 1 ? '' : 's'}</Text>
            {rows.length === 0 ? (
              <Text size={2} muted>No visits recorded for this period yet.</Text>
            ) : (
              rows.map((r) => {
                const pct = total ? (r.n / total) * 100 : 0
                return (
                  <Card key={r.code} padding={3} radius={2} border>
                    <Stack space={2}>
                      <Flex justify="space-between">
                        <Text size={2} weight="semibold">{r.name}</Text>
                        <Text size={2}>{r.n.toLocaleString()} · {pct.toFixed(1)}%</Text>
                      </Flex>
                      <div style={{ height: 6, borderRadius: 3, background: 'rgba(128,128,128,0.2)' }}>
                        <div style={{ width: `${Math.max(pct, 1)}%`, height: '100%', borderRadius: 3, background: '#F3AF19' }} />
                      </div>
                    </Stack>
                  </Card>
                )
              })
            )}
          </Stack>
        ) : null}
      </Stack>
    </Box>
  )
}
