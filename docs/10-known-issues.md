# 10. Known issues and cleanup

Last reviewed December 2026. Items are roughly in order of importance.

## To fix

| # | Issue | Where | Suggested fix |
|---|---|---|---|
| 1 | The receipt shows a placeholder tax ID (`XX-XXXXXXX`). Its footer uses `themicofoundation.org` while the site is `themicofoundationja.org`. | `src/app/api/receipt/route.js` | Put in the real tax/charity number and the right web address |
| 2 | Project progress bars and the home page totals are typed in by hand and do not move when people donate | `project.amountDonated`, `hero` | Calculate them from completed donations, as brick campaigns already do (`getCampaignTotals` in `src/lib/blockCampaign.js`) |
| 3 | The scheduled health check has no schedule | `/api/health/cron` | Add the cron and `CRON_SECRET` (see [Operations](09-operations.md)) |
| 4 | `/projectdetail/<unknown-slug>` returns 200 with an empty page instead of 404 | `src/app/projectdetail/[slug]/page.js` | Call `notFound()` when `getProject()` returns `null`, like the other detail pages |
| 5 | The navbar "History" link is relative (`'history'`), so it breaks on nested pages | `src/components/layout/Navbar.js` | Change to `'/history'` |
| 6 | `/messages/archived` has the site name twice in its title | `src/app/messages/archived/page.js` | Use `pageMeta()` and drop the suffix |
| 7 | If a frictionless 3-D Secure attempt fails, the donor waits until the 5-minute timeout before seeing a message | `DonationForm.js` `AuthStep`, `/api/donate-callback` | Have the callback mark the record `declined` so the status poll picks it up |
| 8 | The pledge form returns an error if the email fails even though the pledge was saved, which invites duplicate submissions | `src/app/api/pledge/route.js` | Treat email as best effort, like the endowment route |
| 9 | Mucfa gifts entered by hand with a blank engraving name show as "Anonymous" on the wall instead of the donor's name | `getWallData` in `src/lib/blockCampaign.js` | Fall back to `donorName` unless `wallAnonymous` is set |
| 10 | The contact page shows different phone numbers from the footer | `Contact/Contact.js` fallback, `layout/Footer.js` | Move phone numbers to Studio Settings, the same way as the site email |
| 11 | The footer's Twitter, YouTube, Instagram and LinkedIn icons link to the services' home pages | `layout/Footer.js` | Add the Foundation's real profiles or remove the icons |
| 12 | `health check` records are saved with public IDs | `/api/health/cron` | Use `privateId('healthCheck')` |
| 13 | `/api/visit-counter` has no bot check and uses the older `SANITY_API_TOKEN` | route file | Add `blockBots()` and switch to the write token |
| 14 | The newsletter route says "already subscribed", which reveals whether an address is on the list | `/api/newsletter` | Return the same success message either way |
| 15 | The control center passcode endpoint has no rate limit | `/api/controlcenter/verify` | Add it to the firewall rule |
| 16 | The anniversary popup can appear over `/studio` and `/controlcenter` when enabled | `shared/AnniversaryPopup.js` | Skip those paths like the campaign popup does |
| 17 | A fixed-size brick wall can be slightly oversold if two people buy the last bricks at once | `resolveBlockDonation` | Reserve bricks while a payment is pending, if a fixed wall is ever used |

## Unused code

These files and settings are not used by the site. They can be removed in a cleanup commit after a quick search to confirm nothing has started using them.

**Files**

- `src/sanity/structure.js`: old Studio menu; the live one is `src/sanity/lib/structure.js`
- `src/sanity/lib/client.js`, `image.js`, `live.js`: left over from the Sanity starter; the site uses `src/sanity/lib/sanity.js`
- `src/sanity/schemaTypes/siteSettings.js`: not registered; replaced by Site Email and Contact Settings
- `src/sanity/schemaTypes/importMessages.js`: a copy of a script, not a schema
- `src/components/trustees/formerTrustee.js`, `src/components/trustees/teamMember.js`: schema files in the wrong folder
- `scripts/projects-schema.js`
- `src/lib/generateReceipt.js`: the receipt route builds its own PDF
- `src/components/home/Messages.js`, `src/components/home/Publications.js` (commented out on the home page)
- `src/app/mobile.css`
- `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`

**Content types and code paths**

- Studio types with no page: `publication`, `testimonial`, `ourMission`, `endowmentproject` (the Pledge page lists normal projects)
- In `DonationForm.js`:
  - the PayPal panel is unreachable until the tab is enabled
  - "monthly" giving cannot be selected
  - `address2` is collected but never sent
- npm packages not imported anywhere: `pdfkit`, `@types/pdfkit`, `styled-components`

**Repository and naming**

- `.gitignore` has two stray lines at the top and bottom (`.gitignore << 'EOF'` and `EOF`). They do no harm but should be deleted.
- `scripts/importHero.js` reads `SANITY_WRITE_TOKEN`, a name nothing else uses.

## Suggested improvements

- Move the remaining hard-coded contact details (phones, address, office hours, bank deposit details) into Studio Settings so the Foundation can edit them.
- Replace browser-side content fetching on the main pages with server components. That would improve load speed and search indexing, and stop each visit hitting the Sanity API directly.
- Add Vercel Web Analytics if the Foundation wants visitor numbers beyond the footer counter.
- Make the brick share text and default price come from the campaign settings before a second campaign runs.
- Switch the Content Security Policy from report-only to enforced once production reports are clean.
