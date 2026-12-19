# 3. Content management

All editable content is in Sanity. Editors work in the Studio at `/studio` on the live or staging site; there is no separate Sanity hosting.

## Where the Studio is configured

| File | Purpose |
|---|---|
| `sanity.config.js` | Studio setup: schema, menu, plugins (structure tool, Vision), the global paste helper, the custom Publish action for Mucfa gifts, and the branded sign-in screen (`auth` and `subtitle`) |
| `src/sanity/env.js` | Project ID, dataset and API version for the Studio |
| `src/sanity/schemaTypes/index.js` | Every registered content type, plus the "Mucfa gift for this campaign" template |
| `src/sanity/lib/structure.js` | The Studio menu. This is the only menu file in use. |
| `src/sanity/lib/sanity.js` | The site's Sanity client, `urlFor()` image helper, and the `queries` object with every named GROQ query |
| `src/sanity/lib/workflowFields.js` | The shared `approved` field (see below) |
| `src/sanity/components/` | `smartPasteInput` (joins hard-wrapped lines when text is pasted), `MucfaImportPane` (spreadsheet import), `privateMucfaPublish` (publish Mucfa gifts under private IDs), `MicoLoginScreen.jsx` (the Foundation note wrapped around Sanity's own sign-in screen; the sign-in itself is unchanged) |

To add a new content type: create the schema in `schemaTypes/`, add it to `index.js`, add it to the menu in `lib/structure.js`, add a named query in `lib/sanity.js`, then read it from a component. A type that is registered but not in the menu cannot be found by editors.

## Approval workflow

Projects, team messages, news and events, team members, resource categories, the Year 1981 page and the donate page hero have an **Approved** switch. The site only shows items where it is on.

Only Sanity users with the **Administrator** role can change it. Staff accounts should have the **Editor** role: they can write and publish, but an administrator has to approve before anything appears.

## Studio menu and what each item controls

| Menu | Item | Type | Shown on |
|---|---|---|---|
| Home | Hero | `hero` | Home page top section, the totals and progress bar |
| | Trusted By | `trustedBy` | Logo strip |
| | Mission & Vision | `mission` | Home foundation section: Mission and Vision statements |
| | Legacy Impact | `legacyImpact` | Home foundation section: headline, milestones, closing quote and the "What is The Mico Foundation?" pop-up |
| | Projects | `project` | Home, Projects, Project Overview, project pages, donate form, Pledge page, campaigns |
| | Community Impact | `communityImpact` | Home foundation section: supporting line, Join the Community button and the four photos |
| | Messages Section Settings | `messagesSection` | Headings for messages on Home and `/messages` |
| | Team Messages / Archived Messages | `teamMessage` | Home, `/messages`, `/messages/archived`, `/messagesdetail/...` |
| | People Impact | `peopleImpact` | Home quotes |
| | News & Events (Featured) | `newsEvent` | Home news block |
| | Publications | `publication` | Not shown (see Known issues) |
| | FAQ | `faq` | Home and Contact |
| | Newsletter Subscribers | `newsletterSubscriber` | Read only. Sign-ups from the site. |
| Website Popup | | `anniversaryPopup` | Site-wide anniversary popup and `/anniversary` |
| Block Campaign Popup | | `blockCampaignPopup` | Site-wide campaign video popup |
| About | Our History Text | `aboutContent` | `/about` |
| | Foundation Video & Decks | `foundationVideo` | `/about` |
| | Our Mission & Values | `ourMission` | Not shown |
| | Magazine | `magazine` | `/about` |
| | Chairmans / Secretary Managers | `historicalPerson` | `/about` |
| | Narratives | `leadershipNarratives` | `/about` |
| History | History Page Content | `historyPage` | `/history` |
| Year 1981 Page | | `year1981Page` | `/year1981` |
| Team | Board of Directors / Staff | `teamMember` | `/team` |
| Trustees | Legacy, Lead Trustee, Historical Perspective, Gallery, Current, Former | `trusteeLegacy`, `trusteeLeader`, `historicalPerspective`, `trusteeGallery`, `teamMember`, `formerTrustee` | `/trustees` |
| Projects | Active / Completed / All | `project` | as above |
| | Project Overview Page | `projectOverview` | `/project-overview` |
| | Project Initiatives | `projectInitiative` | `/projects` accordion |
| News & Events | News / Upcoming / Announcements / All | `newsEvent` | `/news` and detail pages |
| Resource Center | | `resourceCategory` | `/resourcecenter` |
| Work With Us | Hero & Cards / Sponsorship Submissions | `workWithUs`, `sponsorshipSubmission` | `/workwithus` |
| Endowments | Page Content / Submissions | `endowment`, `endowmentSubmission` | `/endowments` |
| Pledge | Pledge Project / Submissions | `endowmentproject`, `pledgeSubmission` | Pledge Project is not used; the Pledge page lists normal projects |
| Community | Page / Sign-ups | `communityPage`, `communitySignup` | `/community` |
| Contact | Settings / Submissions | `contactSettings`, `contactSubmission` | `/contact` |
| Donations | Donate Page Hero | `donateHero` | `/donate` |
| | Donation Records | `donation` | Card donations that are not brick gifts |
| Brick Campaigns | one folder per campaign | `donation`, `mucfaDonation` | See [Brick campaigns](05-brick-campaigns.md) |
| Settings | Site Email | `donationEmailSettings` | The one email shown across the site and in thank-you emails and receipts |
| | Legal Pages | `legalPage` | `/privacy`, `/refund`, `/terms` |
| | Testimonials | `testimonial` | Not shown |
| | Site Statistics | `siteStats` | Footer visitor counter. One document with the fixed ID `siteStats`. Counts home page visits (once per browser session) on the live production site only; staging and previews neither count nor show it. |
| | Health Check Runs | `healthCheck` | `/controlcenter` history |
| | Traffic by Location | `trafficDay` | A Studio page (`src/sanity/components/TrafficPane.jsx`) showing home page visits by country: last 7 days, last 30 days or all time. Fed by `/api/visit-counter`, which adds 1 to a per-day record (`private.trafficDay-YYYY-MM-DD`, days in Jamaica time) using Vercel's `x-vercel-ip-country` header. Only the two-letter country code is stored; visits with no country are grouped as "Unknown". Counts sessions, not people, and only on the live site. |

### News, events and announcements

All of these are one type, `newsEvent`, with a **Type** field: `news`, `upcoming`, `event`, `newsroom` or `announcement`. The type decides the link:

| Type | Page |
|---|---|
| `upcoming` | `/upcomingevents/<slug>` |
| `event` | `/pasteventdetails?slug=<slug>` |
| `announcement` | `/announcement/<slug>` |
| `news`, `newsroom` | `/newsdetail/<slug>` |

### Projects

`project` is the most widely used type. Notes:

- **Status** (`active` / `completed`) decides which list it appears in. Only active projects are offered in the donate form.
- There are separate image fields for the home slider, the Projects page and the project page. If one is empty the main image is used (`pickProjectImage` in `lib/sanity.js`).
- **Target Amount** and **Amount Donated** drive the progress bars. They are typed in by hand. Card donations do not update them. Keep them current.
- The **Brick Campaign** group turns a project into a brick campaign. See [Brick campaigns](05-brick-campaigns.md). Its **Campaign Subtext** field (up to 160 characters) is the gold line under the campaign page headline.
- **Search Result Title** (up to 60 characters) and **Search Result Description** (up to 170) are optional. When filled in they replace the generated title and description of the campaign page in Google results. Leave them empty to use the defaults (see [SEO](08-seo.md)).

### Home page totals

The Hero document holds the figures under the home page video: total donated, number of donations, completed projects, and the target and amount for the progress bar. These are also typed in by hand.

The three photo lists on the Hero (left, right and bottom cards) have a focus point (hotspot). When a photo is cropped to the shape of its card, the focus point decides which part stays in view. The site asks Sanity for each photo at about twice the size it is shown, cropped to the card's shape, so it stays sharp on high-density screens (`toUrls` in `src/components/home/Hero.js`). Upload photos at least 1200 pixels wide for the side cards and 1600 for the bottom card.

### Legal pages

Each legal page is one `legalPage` document with a title, last-updated date, intro and sections. In the text:

- a blank line starts a new paragraph
- a line starting with `- ` becomes a bullet
- `{email}` is replaced with the site email from Settings → Site Email

### Site email

Settings → Site Email (`donationEmailSettings`, field `contactEmail`) is the single address shown in:

- the footer, FAQ, donate form, announcements and legal pages
- the contact page, unless Contact Settings has its own email
- donor thank-you emails (as the reply-to address) and PDF receipts

If it is empty or invalid the code uses `donations@themicofoundation.org`. The value is stored in each dataset, so staging and production each have their own copy. Both currently hold themicofoundation@gmail.com.

The website text is rendered by a client hook (`useSiteEmail.js`), so the page source and the first paint show the built-in default for an instant before the Studio value replaces it. Emails and receipts are built on the server and always use the Studio value.

The same Settings document holds the **Tax / charity registration number** printed on donation receipts. Leave it empty to keep it off the receipt.

## Singletons

Some types are meant to have exactly one document. The menu opens them by fixed ID:

| Type | Document ID |
|---|---|
| `blockCampaignPopup` | `blockCampaignPopup` |
| `leadershipNarratives` | `leadershipNarratives` |
| `year1981Page` | `year1981Page` |
| `trusteeGallery` | `trusteeGallery` |
| `communityPage` | `communityPage` |
| `donateHero` | `donateHero` |
| `donationEmailSettings` | `donationEmailSettings` |
| `anniversaryPopup` | `ee943e45-813a-4834-8f07-064ab7503bf7` |

Others (`hero`, `mission`, `aboutContent` and similar) are read with `[0]`, so only the first document of that type is used. Do not create a second one.

## Private documents

The datasets are public, so anyone can query published content. Personal records are kept out of reach by giving them an `_id` that contains a dot, such as `private.donation-MICO-1A2B3C4D`. Sanity only returns those to signed-in Studio users and requests made with a token.

| Type | ID pattern | Created by |
|---|---|---|
| `donation` | `private.donation-<orderId>` | `/api/donate` |
| `mucfaDonation` | `private.mucfa-<projectId>-<hash>` (import) or `private.mucfa-<uuid>` (manual) | Studio import / custom Publish |
| `contactSubmission`, `newsletterSubscriber`, `communitySignup`, `pledgeSubmission`, `endowmentSubmission`, `sponsorshipSubmission` | `private.<type>-<uuid>` | the form API routes |

Any new type that stores personal data must follow the same rule. `scripts/makeRecordsPrivate.mjs` migrates older records that were saved with public IDs:

```bash
node --env-file=.env.local scripts/makeRecordsPrivate.mjs            # report only
node --env-file=.env.local scripts/makeRecordsPrivate.mjs --apply    # move them
```

## Images

Images are uploaded in the Studio and served from `cdn.sanity.io`. Components build URLs with `urlFor(image).width(n).url()`. Allowed remote image hosts are set in `next.config.js` (`cdn.sanity.io`, `themico.edu.jm`). If you add another host, also add it to the `img-src` line of the Content Security Policy in the same file.

## Import scripts

`scripts/import*.js` were used once to seed the CMS from the original static site. They create or replace documents directly and some of them delete existing content first. Do not run them against `production`. `importMessages.js` writes an old type (`message`) that no longer exists.
