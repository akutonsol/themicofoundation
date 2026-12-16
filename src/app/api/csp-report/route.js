// Receives the browser's Content-Security-Policy reports (report-only mode) and writes
// one short line per report to the deployment logs, so we can see what the policy
// would block before it is switched on. Nothing is stored.
export async function POST(request) {
  try {
    const text = (await request.text()).slice(0, 4000)
    const data = JSON.parse(text)
    const list = Array.isArray(data) ? data : [data]
    for (const item of list.slice(0, 5)) {
      const r = item['csp-report'] || item.body || item
      console.warn(
        '[csp-report]',
        JSON.stringify({
          directive: r['effective-directive'] || r.effectiveDirective || r['violated-directive'],
          blocked: String(r['blocked-uri'] || r.blockedURL || '').slice(0, 200),
          page: String(r['document-uri'] || r.documentURL || '').slice(0, 200),
        }),
      )
    }
  } catch {
    // ignore malformed reports
  }
  return new Response(null, { status: 204 })
}
