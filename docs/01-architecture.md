# 1. Architecture

## Overview

The site is a single Next.js application. It serves three things from one codebase:

1. The public website (pages under `src/app`).
2. The content studio at `/studio`, an embedded Sanity Studio configured in `sanity.config.js`.
3. A small set of API routes under `src/app/api` for donations, forms, receipts and monitoring.

All content lives in Sanity. Personal records (donations, form submissions, Mucfa gifts) are also stored in Sanity, under private document IDs that the public API cannot read (see [Security](07-security.md)).

```
Browser ──► Vercel (Next.js)
              ├─ pages (server shell + client sections)
              ├─ /studio (Sanity Studio)
              └─ /api/* ──► Sanity (read/write with server token)
                         ──► PowerTranz (card payments, 3-D Secure)
                         ──► Gmail SMTP (receipts, notices)
```

## Folder layout

```
src/
  app/                 Routes. Each folder is a URL. api/ holds the server endpoints.
  components/          UI, grouped by page or feature
    layout/            Navbar, Footer
    shared/            Used on several pages: DonationForm, popups, DonateHero, etc.
    campaign/          Brick campaign pieces: hero, brick selector, Wall of Honour
    live/              Live donor feed panel and toasts
    legal/             Privacy / Refund / Terms renderer
    home/, about/, projects/, news/, ...   page sections
  lib/                 Server and shared helpers (payments, campaigns, SEO, security)
  sanity/
    schemaTypes/       Content model. index.js lists every registered type.
    lib/sanity.js      The Sanity client and the named GROQ queries the site uses
    lib/structure.js   The Studio menu
    components/        Custom Studio pieces (Mucfa import, paste helper, private publish)
  instrumentation-client.js   Registers BotID on the form endpoints
scripts/               Maintenance scripts (staging refresh, one-off importers, migrations)
public/images/         Static images bundled with the site
docs/                  This documentation
```

The import alias `@/` points at `src/` (see `jsconfig.json`).

## How pages render

Most pages follow the same pattern:

- `src/app/<route>/page.js` is a small server component. It sets the page metadata through `pageMeta()` from `src/lib/seo.js`, then renders the Navbar, one or more section components and the Footer.
- Each section component in `src/components` is a client component (`"use client"`). It loads its own content from Sanity in the browser with `client.fetch(queries.someQuery)` inside `useEffect`.
- The client in `src/sanity/lib/sanity.js` uses `useCdn: false` and `perspective: 'published'`, so editors see their changes as soon as they publish. There is no tag-based revalidation or webhook.
- Many sections keep a small set of fallback content in the component file. It shows while loading, or if the CMS has nothing yet.

A few routes do their data work on the server instead. They matter for SEO and for 404s:

| Route | Server data | Cache |
|---|---|---|
| `/campaign/[slug]` | campaign settings, totals | `revalidate = 30` |
| `/campaign/[slug]/wall` | Wall of Honour | `revalidate = 60` |
| `/projectdetail/[slug]` | metadata only | `revalidate = 60` |
| `/newsdetail`, `/upcomingevents`, `/announcement`, `/messagesdetail` `[slug]` | metadata, and `notFound()` when the item does not exist | default |
| `/privacy`, `/refund`, `/terms` | full page | `revalidate = 300` |
| `/project-overview` | full page | `force-dynamic` |
| `/embed/campaign/[slug]`, `/embed/wall/[slug]` | widgets framed on the Wix site | 60 s / per request |
| `sitemap.xml` | CMS slugs | `revalidate = 3600` |

## Routes

| URL | Component(s) | Notes |
|---|---|---|
| `/` | `home/*` (Hero, TrustedBy, FeaturedMessage, FoundationStory, CoreValues, Projects, WaysToDonate, PeopleImpact, NewsEvents, Newsletter, FAQ) | |
| `/about` | `about/AboutUs`, FoundationVideo, Chairmen, SecretaryManager, MagazineSection | |
| `/history` | `history/HistoryPage` | |
| `/year1981` | `shared/Year1981Page` | |
| `/anniversary` | `shared/AnniversaryPage` | |
| `/team` | `team/BoardOfDirectorsSection`, StaffSection | |
| `/trustees` | `trustees/*` | |
| `/messages`, `/messages/archived` | `messages/Messages` | |
| `/messagesdetail/[slug]` | `messages/MessageDetail` | |
| `/project-overview` | `projects/ProjectOverview` | The navbar "Projects" link |
| `/projects` | `projects/FoundationProjectsDeck`, CompletedProjectsSection, ProjectSponsorsSection | |
| `/projectdetail/[slug]` | `projects/ProjectDetailPage` + DonationForm | |
| `/campaign/[slug]` | campaign hero, brick selector, DonationForm in brick mode, live feed | |
| `/campaign/[slug]/wall` | Wall of Honour | |
| `/donate` | `shared/DonatePageClient` (DonationForm in a sheet + live feed) | |
| `/pledge` | `pledge/PledgePage` | |
| `/endowments`, `/endowments/fund-management` | `endowments/*` | |
| `/news` | `news/NewsEventsPage` | |
| `/newsdetail/[slug]`, `/upcomingevents/[slug]`, `/announcement/[slug]` | `news/*` | |
| `/pasteventdetails?slug=` | `news/EventDetailPage` | Uses a query string, not a path |
| `/resourcecenter` | `ResourceCenter/*` | |
| `/workwithus` | `WorkwithUs/HeroSection`, SponsorhshipForm | File name is misspelt in the repo |
| `/community` | `community/JoinCommunity` | |
| `/contact` | `Contact/Contact` + FAQ | |
| `/privacy`, `/refund`, `/terms` | `legal/LegalPage` | Text comes from the Studio |
| `/controlcenter` | health dashboard | Passcode protected, see [Operations](09-operations.md) |
| `/studio` | Sanity Studio | `/login` redirects here |
| `/mucfa` | `mucfa/MucfaUploadPage` | Password-protected upload page for Mucfa staff, see [Brick campaigns](05-brick-campaigns.md). Not indexed. |
| `/embed/campaign/[slug]`, `/embed/wall/[slug]` | widgets for the Wix site | Allowed to be framed by any site |

`src/app/layout.js` loads the fonts (Manrope and Sora from Google Fonts), sets the default metadata and the organisation JSON-LD, and mounts three site-wide client components:

- `AnniversaryPopup`
- `BlockCampaignPopup` (the campaign video popup)
- `LiveDonationToasts`

## Styling

- Tailwind 4 through `@tailwindcss/postcss`. There is no `tailwind.config` file.
- `src/app/globals.css` defines the brand and design variables: `--mico-gold-bright #F3AF19`, `--mico-ink #040617`, spacing, radius, shadow, easing and duration scales. It also holds the site-wide defaults for heading tracking, hover and press transitions and the keyboard focus ring.
- Corner radii, headline weights and spacing follow the rules in [Design conventions](11-design-conventions.md).
- Most components use inline `style={{}}` objects with those values. Many files declare a local `const inter = { fontFamily: "'Manrope', sans-serif" }`. The name is historical; the font is Manrope.
- Keep new work consistent with the file you are editing rather than mixing approaches within one component.

## Redirects

`next.config.js` sends `/login` to `/studio`. It also redirects any address ending in a backslash (scanners add one) to the same address without it, instead of returning an error.

## Key helpers in `src/lib`

| File | Purpose |
|---|---|
| `completePayment.js` | Saves pending donations, confirms payments with PowerTranz, sends donor and admin emails |
| `blockCampaign.js` | Brick campaign settings, live totals, Wall of Honour data, server-side brick pricing |
| `liveFeed.js` | Recent donor feed and campaign milestones |
| `campaignPopup.js` | Decides whether and where the campaign popup shows |
| `receiptLink.js` | Signs and verifies receipt download links |
| `contactEmail.js`, `useSiteEmail.js` | The site email from Studio Settings (server and browser) |
| `privateId.js` | Builds `private.` document IDs |
| `blockBots.js` | BotID check for API routes |
| `escapeHtml.js` | HTML escaping and email validation for emails |
| `seo.js`, `seoData.js`, `siteUrl.js` | Metadata, server lookups for detail pages, the site address |
| `health.js`, `controlCenterAuth.js` | Health checks and the control center passcode |
