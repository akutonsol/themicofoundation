# 7. Security

## Personal data

Donor details, form submissions and Mucfa gifts are stored in Sanity under document IDs that contain a dot (`private.…`). The public Sanity API never returns those. Only the server (with `SANITY_API_WRITE_TOKEN`) and signed-in Studio users can read them. See [Content management](03-content-management.md#private-documents).

Card numbers are never stored. They pass through `/api/donate` straight to PowerTranz. Only the card brand, transaction ID, authorisation code and reference number that PowerTranz returns are saved.

## Card data and PCI

Card numbers are entered on the site's own donation form and pass through the server to PowerTranz, so they are not collected on a hosted payment page. This usually puts the merchant under the longest PCI DSS self-assessment questionnaire (SAQ D). It was not yet confirmed which form the Foundation's bank requires, so ask the bank. The alternative is to move card entry to a PowerTranz-hosted page, which normally brings a shorter form but changes the donation flow.

## Mucfa upload page

`/mucfa` is protected by one shared password (`MUCFA_UPLOAD_PASSWORD`). Without the variable the page stays locked.

- A correct password sets an 8-hour signed cookie (`mucfa_session`).
- Eight failed attempts from one IP in 15 minutes block that IP for the rest of the window.
- Requests must come from the same site (origin check).
- The routes can only create or update `mucfaDonation` records with IDs that start `private.mucfa-`. They cannot read or delete other records.
- The page is noindex, disallowed in `robots.txt`, and the campaign popups are hidden on it.

Code: `src/lib/mucfaAuth.js`, `src/lib/mucfaStore.js`, `src/app/api/mucfa/`.

## Secrets

All secrets are Vercel environment variables, marked Sensitive, and are never committed. `.env.local` is in `.gitignore`. Treat these as the most sensitive:

| Secret | If it leaks |
|---|---|
| `SANITY_API_WRITE_TOKEN` | Full read/write access to both datasets, including private records. Rotate it in Sanity → API → Tokens, then update Vercel and redeploy. |
| `POWERTRANZ_PASSWORD` | Can create charges. Contact PowerTranz. |
| `EMAIL_PASSWORD` | Gmail app password. Revoke it in the Google account and create a new one. |
| `RECEIPT_SECRET` | Lets someone forge receipt links. Changing it invalidates all existing receipt links. |

## Bot protection (Vercel BotID)

- `src/instrumentation-client.js` registers these POST endpoints with BotID:
  - `/api/donate`, `/api/contact`, `/api/newsletter`, `/api/endowment`, `/api/pledge`, `/api/sponsorship`, `/api/community`
- Each of those routes calls `blockBots()` from `src/lib/blockBots.js`, which returns 403 to bots.
- If the BotID service itself fails, ordinary forms let the request through. `/api/donate` uses strict mode on Vercel and refuses it.
- Requests from `curl` or Postman to these endpoints get 403. That is expected. Test them from the site itself.
- Locally, BotID always reports a human.

## Rate limiting

This is a Vercel Firewall rule ("Limit form submissions"), not code:

- 20 POST requests per 10 minutes per IP
- covers the seven form and donate paths above
- the form shows a "please wait" message when it is hit

On the Hobby plan only one rate-limit rule is allowed. After upgrading to Pro, add a tighter firewall rule for `/api/donate` alone (for example 5 per 10 minutes), which holds across server instances. Firewall changes are made in the Vercel dashboard and take effect when published there.

`/api/donate` also has its own limit in code, to slow card testing: 5 payment attempts per 10 minutes from one IP address, counted whether or not the card is accepted. Requests that fail validation are not counted. It uses the same in-memory limiter as below, so the count is per server instance and resets on a new deployment.

## Passcode attempts

The control center passcode check (`/api/controlcenter/verify`) and the health endpoint's key check (`/api/health`) share a small limiter in `src/lib/failureLimit.js`. After 8 wrong attempts from one IP address within 15 minutes, further attempts get a 429 until the window passes. A correct passcode clears the count, and the page's empty check on load is not counted. The counter lives in server memory, so it is a brake on guessing, not a hard guarantee; the firewall rule above remains the main protection.

## HTTP headers

Set in `next.config.js`:

| Header | Applies to |
|---|---|
| `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone and location off) | everything |
| `X-Frame-Options: SAMEORIGIN` + `frame-ancestors 'self'` | everything except the Studio, the embeds and the two payment return routes |
| `frame-ancestors *` | `/embed/*` (so the Wix site can show the widgets) |
| `X-Robots-Tag: noindex, nofollow` | preview (staging) deploys only |
| `Content-Security-Policy` | all pages except the Studio, embeds and API |

### Content Security Policy

The policy is **enforced**: the browser blocks anything outside the lists below. Violations are still sent to `/api/csp-report`, which writes one line per report to the Vercel runtime logs (`[csp-report]`). If a new image, video or script source stops working after a change, look for that line and add the source in `next.config.js`. In `next dev` the browser also reports a blocked `eval`; that comes from React's development mode and does not happen in a production build.

Allowed sources:

| Directive | Allowed |
|---|---|
| scripts | the site, YouTube |
| styles | the site, Google Fonts |
| fonts | Google Fonts |
| images | Sanity CDN, themico.edu.jm, YouTube thumbnails |
| connections | Sanity API |
| frames | any `https:` (needed for bank 3-D Secure pages and YouTube) |
| form posts | any `https:` (3-D Secure) |

On preview deploys, `vercel.live` is added so the Vercel toolbar works.

To enforce it:
1. Run production for a week or two.
2. Search the runtime logs for `[csp-report]`.
3. Add anything legitimate to the policy.
4. Rename the header to `Content-Security-Policy`.

When you add a third-party script, font, image host or embed, add it to the policy at the same time.

## Payment safeguards

- The amount for brick gifts is calculated on the server.
- The confirmed payment is matched against the stored pending record by order ID, amount and currency. Mismatches go to review, not to "completed".
- The 3-D Secure return URL carries only the order ID.
- Receipt links are signed. Receipts are generated only for completed donations.
- PowerTranz callbacks (`/api/donate-callback`, `/api/complete`) are allowed to be framed and are not behind BotID, because the bank and PowerTranz call them.

## Studio access

- Give staff the Sanity **Editor** role. Only administrators can approve content and wall names.
- Remove people from the Sanity project when they leave.
- Turn on two-step sign-in for every account that can reach Vercel, Sanity, GitHub, the DNS host, PowerTranz and the Gmail account.

## Dependencies

`npm audit` still reports a few high-severity items. All of them are in Sanity's build tooling, not in code that runs for visitors. Do not run `npm audit fix --force`; it downgrades Sanity. Update `sanity` and `@sanity/*` when a release fixes them.
