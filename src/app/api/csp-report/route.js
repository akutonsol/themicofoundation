// Receives the browser's Content-Security-Policy reports (report-only mode) and writes
// one short line per request to the deployment logs, so we can see what the policy
// would block before it is switched on. Nothing is stored.
const REPORT_TYPES = ['application/csp-report', 'application/reports+json']

export async function POST(request) {
  const type = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  if (!REPORT_TYPES.includes(type)) return new Response(null, { status: 204 })
  try {
    const data = JSON.parse((await request.text()).slice(0, 4000))
    const item = Array.isArray(data) ? data[0] : data
    const r = item?.['csp-report'] || item?.body || item || {}
    console.warn(
      '[csp-report]',
      JSON.stringify({
        directive: String(r['effective-directive'] || r.effectiveDirective || r['violated-directive'] || '').slice(0, 60),
        blocked: String(r['blocked-uri'] || r.blockedURL || '').slice(0, 200),
        page: String(r['document-uri'] || r.documentURL || '').slice(0, 200),
      }),
    )
  } catch {
    // ignore malformed reports
  }
  return new Response(null, { status: 204 })
}
