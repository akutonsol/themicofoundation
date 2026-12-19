# 10. Known issues and cleanup

Last reviewed December 2026. Items are roughly in order of importance.

## To fix

| # | Issue | Where | Suggested fix |
|---|---|---|---|
| 1 | The Foundation's tax / charity number is not entered yet, so receipts leave it off | Studio → Settings → Site Email | Enter the number. No code change is needed. |
| 2 | Project progress bars and the home page totals are typed in by hand and do not move when people donate | `project.amountDonated`, `hero` | Calculate them from completed donations, as brick campaigns already do (`getCampaignTotals` in `src/lib/blockCampaign.js`) |
| 3 | The daily health check needs `CRON_SECRET` set for Production in Vercel before it can run | Vercel → Settings → Environment Variables | Add a long random value, then redeploy (see [Operations](09-operations.md)) |
| 4 | `/messages/archived` has the site name twice in its title | `src/app/messages/archived/page.js` | Use `pageMeta()` and drop the suffix |
| 5 | If a frictionless 3-D Secure attempt fails, the donor waits until the 5-minute timeout before seeing a message | `DonationForm.js` `AuthStep`, `/api/donate-callback` | Have the callback mark the record `declined` so the status poll picks it up |
| 6 | The pledge form returns an error if the email fails even though the pledge was saved, which invites duplicate submissions | `src/app/api/pledge/route.js` | Treat email as best effort, like the endowment route |
| 7 | Mucfa gifts entered by hand with a blank engraving name show as "Anonymous" on the wall instead of the donor's name | `getWallData` in `src/lib/blockCampaign.js` | Fall back to `donorName` unless `wallAnonymous` is set |
| 8 | The contact page shows different phone numbers from the footer | `Contact/Contact.js` fallback, `layout/Footer.js` | Move phone numbers to Studio Settings, the same way as the site email |
| 9 | The footer's Twitter, YouTube, Instagram and LinkedIn icons are greyed out and not clickable because there are no real profiles yet | `socials` list in `layout/Footer.js` | Put the profile URL in place of `href: null`; better still, move the links to Studio Settings |
| 10 | `health check` records are saved with public IDs | `/api/health/cron` | Use `privateId('healthCheck')` |
| 13 | The anniversary popup can appear over `/studio` and `/controlcenter` when enabled | `shared/AnniversaryPopup.js` | Skip those paths like the campaign popup does |
| 14 | A fixed-size brick wall can be slightly oversold if two people buy the last bricks at once | `resolveBlockDonation` | Reserve bricks while a payment is pending, if a fixed wall is ever used |
| 15 | The Foundation's bank has not yet confirmed which PCI DSS self-assessment form applies to card entry on the site's own form | [Security](07-security.md#card-data-and-pci) | Ask the bank. The alternative is a PowerTranz-hosted payment page. |
| 16 | The two `$1` live test charges made during go-live were not yet refunded, and PowerTranz had not been emailed about them | PowerTranz dashboard | Refund both in the dashboard (or ask PowerTranz how) and confirm that no earlier test was charged |
| 17 | The Hobby plan keeps logs for about one hour and has a single firewall rate-limit rule | Vercel | Move to Pro before a large fundraising push |
| 18 | `npm audit` reports 19 findings (2 high, 17 moderate), all inside Sanity's command-line tooling (YAML, TOML and file-pattern parsers). They do not run on the live site. Sanity 7 and next-sanity 13 do not clear them and break the Studio build (`createAuthStore` and `useValidationStatus` were removed) | `package.json` | Re-run `npm audit` every few months. Upgrade when Sanity patches its tooling, and update the custom Studio code (`src/sanity`) at the same time. Do not run `npm audit fix --force`: it downgrades Sanity |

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
