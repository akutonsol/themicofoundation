// Content-Security-Policy: the browser blocks anything outside this list (an injected script
// from another site, a form posting somewhere unexpected, a plugin). Violations are still sent
// to /api/csp-report so a blocked legitimate resource shows up in the logs as [csp-report].
// When a page needs a new outside source (a new video or image host), add it here.
const preview = process.env.VERCEL_ENV === 'preview'
const csp = [
  "default-src 'self'",
  // Next.js adds small inline scripts, so 'unsafe-inline' is needed until nonces are used.
  `script-src 'self' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com${preview ? ' https://vercel.live' : ''}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://cdn.sanity.io https://themico.edu.jm https://i.ytimg.com",
  "media-src 'self' blob: https://cdn.sanity.io",
  `connect-src 'self' https://*.sanity.io${preview ? ' https://vercel.live wss://ws-us3.pusher.com' : ''}`,
  // https: because the cardholder's bank shows its own verification page in a frame.
  'frame-src https:',
  "object-src 'none'",
  "base-uri 'self'",
  // https: because the card-verification form is posted to the bank.
  "form-action 'self' https:",
  'report-uri /api/csp-report',
].join('; ')

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Easy address for staff to reach the CMS (Sanity Studio) sign-in.
    return [
      { source: '/login', destination: '/studio', permanent: false },
      // Scanners add a trailing backslash to addresses; send them to the real page instead of an error.
      { source: '/:path*%5C', destination: '/:path*', permanent: false },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Staging / preview deployments are for testing only: keep them out of Google.
          ...(process.env.VERCEL_ENV === 'preview' ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // Stops other sites framing ours. The card-verification return pages are
        // left out because a bank's verification screen may frame them.
        source: '/((?!studio|api/donate-callback|api/complete|embed).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
        ],
      },
      {
        // Not applied to the Studio (needs a much wider policy), the embeddable wall, or the API.
        source: '/((?!studio|embed|api).*)',
        headers: [{ key: 'Content-Security-Policy', value: csp }],
      },
      {
        // The Wall of Honour widget is a read-only public page made to be framed
        // by the Foundation's Wix site.
        source: '/embed/:path*',
        headers: [{ key: 'Content-Security-Policy', value: 'frame-ancestors *' }],
      },
      {
        // Sanity's dashboard opens the Studio inside a frame.
        source: '/studio/:path*',
        headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'self' https://*.sanity.io" }],
      },
    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        pathname: '/images/**',
      },
      {
        protocol: 'https',
        hostname: 'themico.edu.jm',
      },
    ],
  },
}

export default nextConfig
