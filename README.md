# The Mico Foundation website

Public website, donation system and content studio for The Mico Foundation (Kingston, Jamaica).

- Production: https://themicofoundationja.org
- Staging: https://mico.themicofoundationja.org (test data, hidden from search engines)
- Content studio: `/studio` on either address

## Stack

| Area | Tool |
|---|---|
| Framework | Next.js 16 (App Router), React 19, plain JavaScript |
| Content | Sanity (project `348z9r03`, datasets `production` and `staging`), Studio embedded at `/studio` |
| Payments | PowerTranz card gateway with 3-D Secure |
| Email | Nodemailer over Gmail SMTP |
| Hosting | Vercel (project `themicofoundation`) |
| Styling | Tailwind CSS 4, inline styles, CSS variables in `src/app/globals.css` |
| Animation / icons | framer-motion, lucide-react |
| Bot protection | Vercel BotID (`botid` package) |

## Quick start

Requires Node.js 22 or newer.

```bash
git clone https://github.com/akutonsol/themicofoundation.git
cd themicofoundation
npm install
cp .env.example .env.local    # then fill in the values (see docs/02-setup-and-environments.md)
npm run dev                   # http://localhost:3000
```

Work against the staging dataset when developing locally so you never touch live content:

```bash
NEXT_PUBLIC_SANITY_DATASET=staging npm run dev
```

## Branches and deploys

| Branch | Deploys to | Sanity dataset |
|---|---|---|
| `staging` | Vercel preview, served at mico.themicofoundationja.org | `staging` |
| `main` | Vercel production, served at themicofoundationja.org | `production` |

All work goes to `staging` first. When it has been checked on the staging site, merge `staging` into `main`.

## Documentation

Read these in order if you are new to the project.

1. [Architecture](docs/01-architecture.md): how the site is put together and where things live
2. [Setup and environments](docs/02-setup-and-environments.md): environment variables, staging vs production, deploying
3. [Content management](docs/03-content-management.md): the Studio, content types and which page uses what
4. [Donations and payments](docs/04-donations-and-payments.md): the card flow, receipts, emails
5. [Brick campaigns and Mucfa gifts](docs/05-brick-campaigns.md): the Buxton-style campaigns and the Wall of Honour
6. [Forms](docs/06-forms.md): contact, newsletter, pledge, endowment, sponsorship, community
7. [Security](docs/07-security.md): private records, bot checks, rate limits, headers
8. [SEO](docs/08-seo.md): metadata, sitemap, robots
9. [Operations](docs/09-operations.md): monitoring, routine tasks, launch and DNS
10. [Known issues and cleanup](docs/10-known-issues.md): open bugs, dead code, suggested next steps
11. [Design conventions](docs/11-design-conventions.md): corner radii, type, spacing, colour and motion rules to follow when adding UI

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build (run this before pushing) |
| `npm run lint` | ESLint |
| `npm run refresh-staging` | Copies production content into the staging dataset (never the other way). See docs/09-operations.md |
| `npm run import:*` | Original one-off content importers. Do not run them against live data; see docs/03-content-management.md |

## Contacts

- Website and hosting: Akuton Solutions (https://akutonsolutions.com)
- Content: The Mico Foundation office, 1A Marescaux Road, Kingston 5, Jamaica
