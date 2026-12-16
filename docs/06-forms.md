# 6. Forms

Every form posts to an API route under `src/app/api`. All of them:

- run the BotID check (`blockBots()`) before anything else
- save the submission to Sanity under a private ID (`privateId()`)
- are covered by the Vercel Firewall rate limit (see [Security](07-security.md))

Submissions are read in the Studio under the matching menu.

| Form | Component | Route | Saved as | Emails |
|---|---|---|---|---|
| Contact | `Contact/Contact.js` | `/api/contact` | `contactSubmission` | none |
| Newsletter | `home/Newsletter.js` | `/api/newsletter` | `newsletterSubscriber` | none |
| Join the community | `community/JoinCommunity.js` | `/api/community` | `communitySignup` | none |
| Pledge | `pledge/PledgePage.js` | `/api/pledge` | `pledgeSubmission` | confirmation to the donor, notice to `ADMIN_EMAIL` |
| Sponsorship | `WorkwithUs/SponsorhshipForm.js` | `/api/sponsorship` | `sponsorshipSubmission` | none |
| Endowment | `endowments/EndowmentTypes.js` | `/api/endowment` | `endowmentSubmission` | confirmation to the donor, notice to `ADMIN_EMAIL` |

Route details:

- **Contact, sponsorship**: require name, email and message. Text is trimmed but there is no email format check.
- **Newsletter**: lowercases the email and returns "already subscribed" (409) for repeats.
- **Community**:
  - Has a hidden honeypot field (`website`). If it is filled in, the route pretends to succeed and saves nothing.
  - All fields are required and length-limited.
- **Pledge**: requires a valid single email and an amount. If sending the email fails, the route returns an error even though the pledge was already saved.
- **Endowment**: requires a name and a valid email. Email failures are logged and do not affect the response.

Nobody is emailed when a new contact, sponsorship, community or newsletter record arrives. Staff check the Studio. Adding a notice is a small change: copy the admin email pattern from `api/endowment/route.js`.

## Adding a new form

1. Create `src/app/api/<name>/route.js`. Copy an existing route for the pattern:
   - `blockBots()` first
   - validate and trim input
   - `writeClient.create({ _id: privateId('<type>'), _type: '<type>', ... })`
2. Add the route to the `protect` list in `src/instrumentation-client.js`, or BotID will treat every real visitor as a bot.
3. Add the path to the Vercel Firewall rate-limit rule (Vercel dashboard → Firewall).
4. Add the schema and a Studio menu entry so staff can read submissions.
5. Escape any user text that goes into an email with `escapeFields()` from `src/lib/escapeHtml.js`.
