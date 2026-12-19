# 9. Operations

## Accounts and services

| Service | Used for | Notes |
|---|---|---|
| GitHub `akutonsol/themicofoundation` | Source code | `staging` and `main` branches |
| Vercel project `themicofoundation` | Hosting, environment variables, firewall, logs | Hobby plan at the time of writing. Pro gives longer log retention and more firewall rules. |
| Sanity project `348z9r03` | Content and records | Manage members and tokens at sanity.io/manage |
| PowerTranz | Card payments | Separate staging and live merchant credentials |
| Gmail (`EMAIL_USER`) | Outgoing email | The Foundation's Gmail account, with an app password and a recovery phone. To change it, see [Setup](02-setup-and-environments.md#changing-the-sending-email-address). |
| Google Search Console | Search performance and indexing | Domain property, verified by a DNS TXT record |
| InterServer | DNS for themicofoundationja.org | Also hosts the Foundation's email (the `mail` record and MX) |

## Health checks and the control center

`/controlcenter` is a passcode-protected dashboard (passcode = `CONTROLCENTER_KEY`). It shows:

- whether Sanity answers
- whether 13 key pages load, and how fast
- which required environment variables are missing (names only)
- a history of scheduled runs

"Run check now" calls `GET /api/health`.

The checks themselves are in `src/lib/health.js`. Results:

- **down**: a critical check failed (Sanity not answering, the home page not loading, or the Sanity environment variables missing)
- **degraded**: any other check failed, or a page took more than 3.5 seconds
- **healthy**: everything passed

`/api/health/cron` runs the same checks, saves them as a `healthCheck` document and deletes records older than 30 days. It expects `Authorization: Bearer <CRON_SECRET>`.

`vercel.json` schedules it once a day at 11:00 UTC (6 a.m. in Jamaica):

```json
{ "crons": [{ "path": "/api/health/cron", "schedule": "0 11 * * *" }] }
```

- Vercel only runs crons on production deployments, and it sends the `CRON_SECRET` header automatically.
- Without `CRON_SECRET` set for Production, the endpoint refuses every call and no runs are recorded.
- The Hobby plan allows one run per day. Do not schedule it more often unless the project is on Pro, or deploys will fail.

## Logs

- Runtime logs: Vercel → project → Logs. On Hobby they are kept for about an hour, so check soon after a problem.
- Useful search terms:
  - `[csp-report]` (Content Security Policy reports)
  - `[getContactEmail]`
  - `PowerTranz`
  - `review` (payments held for review)

## Routine tasks

| When | Task |
|---|---|
| After donations come in | Update project "Amount Donated" and the home Hero totals in the Studio |
| Weekly during a campaign | Approve waiting wall names (if auto-approve is off); import Mucfa gifts |
| Weekly | Read new contact, sponsorship, community and newsletter records in the Studio |
| Monthly | `npm outdated`, update Next.js, Sanity and `botid` on `staging`, build, check, release |
| Monthly | Delete old `pending` donation records from abandoned checkouts if they get cluttered |
| When someone leaves | Remove them from Sanity, Vercel and GitHub; rotate any token they had |
| Before a big content change | `npm run refresh-staging` and try it on staging first |

## Releasing

1. Everything is checked on staging.
2. Merge `staging` into `main` on GitHub (or `git checkout main && git merge staging && git push`).
3. Watch the production build in Vercel.
4. Spot-check the home page, a project page, the campaign page, `/donate` and the legal pages.

To roll back, open the previous production deployment in Vercel and use "Promote to Production" or "Instant Rollback". Then fix forward on `staging`.

## Domain and DNS

The domain `themicofoundationja.org` is registered with DNS at InterServer.

To point the site at Vercel:

1. In Vercel, add `themicofoundationja.org` and `www.themicofoundationja.org` to the project. Vercel then shows the DNS values it expects.
2. At InterServer, change **only** the `@` and `www` records to those values.
3. Do not touch `mail`, the MX records or the TXT records. They run the Foundation's email.
   - The TXT record whose value starts `google-site-verification=` proves ownership to Google Search Console. Keep it.
4. The staging address `mico.themicofoundationja.org` is a separate record pointing at Vercel. Leave it as it is.

## Wix site

The older Wix site shows the campaign brick card and Wall of Honour through iframes:

- `https://themicofoundationja.org/embed/campaign/<slug>`
- `https://themicofoundationja.org/embed/wall/<slug>`

If the domain or campaign slug changes, update the Wix embed codes.
