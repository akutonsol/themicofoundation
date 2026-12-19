# 2. Setup and environments

## Local setup

1. Install Node.js 22 or newer.
2. `npm install`
3. Copy `.env.example` to `.env.local` and fill in the values below. Ask the site owner for the tokens; they are kept in Vercel and are never committed.
4. `NEXT_PUBLIC_SANITY_DATASET=staging npm run dev`, then open http://localhost:3000. The Studio is at http://localhost:3000/studio.

The Next.js dev server writes an `AGENTS.md` file into the project root each time it starts. It is not part of the site and is not needed. Delete it before committing, or leave it out of `git add`.

Anything that sends email while you run locally goes out through the real Gmail account in `.env.local`. Use `@example.com` addresses when testing forms.

Run `npm run build` before pushing. Vercel runs the same build, and a failed build means no deploy.

## Environment variables

| Name | Required | Used for |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | yes | Sanity project (`348z9r03`) |
| `NEXT_PUBLIC_SANITY_DATASET` | yes | `production` or `staging`. Decides which content the site and the Studio use. |
| `NEXT_PUBLIC_SANITY_API_VERSION` | no | Studio API version. Defaults to `2026-05-12`. |
| `SANITY_API_WRITE_TOKEN` | yes | Server-side reads and writes: donations, form records, private documents. Must have Editor rights. |
| `SANITY_API_TOKEN` | yes | Older token still used by the import scripts. |
| `NEXT_PUBLIC_SITE_URL` | yes on Vercel | Absolute site address. Used in emails, receipt links, canonical URLs, the sitemap and the 3-D Secure return URL. If missing, the site falls back to the production address on production deploys and the staging address everywhere else (`src/lib/siteUrl.js`). |
| `EMAIL_USER` | yes | Gmail address the site sends from. At the time of writing this is the Foundation's own Gmail account, themicofoundation@gmail.com. It must be a Gmail or Google Workspace account, because the code uses Nodemailer's `gmail` service. |
| `EMAIL_PASSWORD` | yes | Gmail app password for that account (not the normal login password) |
| `ADMIN_EMAIL` | yes | Where new-donation, pledge, endowment and payment-review notices go |
| `POWERTRANZ_ID` | yes | PowerTranz merchant ID |
| `POWERTRANZ_PASSWORD` | yes | PowerTranz processing password |
| `POWERTRANZ_BASE_URL` | yes | `https://staging.ptranz.com` for testing. Production uses the live address PowerTranz gives the merchant. |
| `RECEIPT_SECRET` | yes | Signs receipt download links. Changing it breaks every receipt link already emailed. If it is missing the code falls back to the Sanity token, which is not wanted. |
| `CONTROLCENTER_KEY` | production | Passcode for `/controlcenter`. Without it the page is open locally and closed in production. |
| `MUCFA_UPLOAD_PASSWORD` | for `/mucfa` | Password Mucfa uses on the `/mucfa` upload page. At least 8 characters. Without it the page stays locked. Changing it signs out anyone already signed in. |
| `CRON_SECRET` | if the cron is enabled | Bearer token for `/api/health/cron` |

Vercel sets `VERCEL`, `VERCEL_ENV` and `VERCEL_URL` itself. The code uses `VERCEL_ENV === 'preview'` to keep staging out of search engines.

### What is set where in Vercel

| Variable | Production | Preview (staging) |
|---|---|---|
| `NEXT_PUBLIC_SANITY_DATASET` | `production` | `staging` |
| `NEXT_PUBLIC_SITE_URL` | `https://themicofoundationja.org` | `https://mico.themicofoundationja.org` |
| Sanity, email, PowerTranz, `RECEIPT_SECRET` | set | set |
| `CONTROLCENTER_KEY` | set | not set |
| `MUCFA_UPLOAD_PASSWORD` | set | set (can differ) |
| `CRON_SECRET` | not set | not set |

Before going live with real cards, the Production values of the three `POWERTRANZ_*` variables must be switched to the live merchant account. Preview should stay on the PowerTranz staging gateway.

## Changing the sending email address

Every email the site sends (donation receipts, pledge, endowment, contact and sponsorship notices) uses the two variables `EMAIL_USER` and `EMAIL_PASSWORD`. No code change is needed to switch accounts.

1. Sign in to the new Gmail account. Turn on 2-Step Verification (Google Account → Security), then create an app password at https://myaccount.google.com/apppasswords. Google shows it once. Add a recovery phone to the account so it cannot be locked out.
2. In Vercel → Settings → Environment Variables, set `EMAIL_USER` to the new address and `EMAIL_PASSWORD` to the app password. Apply both to **Production** and to **Preview** (staging). A Sensitive value cannot be viewed again, only replaced.
3. Redeploy. Vercel reads environment variables when a deployment is built, so the change does nothing until a new deployment exists. Redeploy the latest Production deployment, and the latest deployment of the `staging` branch.
4. Update `.env.local` if you send mail from your own machine.
5. Check it. Submit one pledge on staging with an `@example.com` donor address, then look in Vercel → Logs for "Pledge emails sent" and for any "authentication" error. Delete the test record from the Studio afterwards.
6. Revoke the old account's app password in its Google account.

The address people see on the website, in the footer and on receipts, is separate. It is set in the Studio under Settings → Site Email (see [Content management](03-content-management.md#site-email)) and is stored per dataset, so set it in both `production` and `staging`.

## Environments

| | Staging | Production |
|---|---|---|
| Git branch | `staging` | `main` |
| Vercel target | Preview | Production |
| Address | mico.themicofoundationja.org | themicofoundationja.org |
| Sanity dataset | `staging` | `production` |
| Search engines | blocked (robots.txt disallow + `X-Robots-Tag: noindex`) | allowed |
| Card payments | PowerTranz staging gateway, test cards only | live gateway |

Both datasets live in the same Sanity project, so Sanity tokens work on both. Signing in to `/studio` on the staging site edits staging content. Signing in on the production site edits live content.

## Working on a change

1. Branch from `staging` or commit to it directly for small fixes.
2. `npm run build` locally.
3. Push to `staging`. Vercel builds a preview and the staging address updates in about a minute.
4. Check the change on mico.themicofoundationja.org.
5. Merge `staging` into `main` to release. Production redeploys automatically.

Content changes do not need a deploy. Editors publish in the Studio and pages pick up the change on the next load. The cached server routes listed in [Architecture](01-architecture.md) can take up to their revalidate time.

## Testing payments

- Use the staging gateway (`POWERTRANZ_BASE_URL=https://staging.ptranz.com`) and PowerTranz test card numbers only.
- Test on a local copy or on staging. Never test on production with a real card unless it is a deliberate live check that you refund.
- Delete test donations afterwards. In the Studio they are under Donations, or under the campaign's folder for brick gifts. Then check that any manually entered totals are still right.

## Copying live content to staging

`npm run refresh-staging` copies every content document and image from `production` to `staging`. It also deletes staging content that no longer exists in production, so anything created only on staging (a test page, a draft campaign) is lost. It never copies donations, Mucfa gifts, form submissions or health-check records, and it never writes to production. Useful flags:

```bash
npm run refresh-staging -- --dry-run                 # show what would change
npm run refresh-staging -- --clear-test-donations    # also delete staging donations and Mucfa gifts
```

It needs `SANITY_API_WRITE_TOKEN` in `.env.local`.
