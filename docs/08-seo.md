# 8. SEO

## Site address

`src/lib/siteUrl.js` exports `SITE_URL`. It comes from `NEXT_PUBLIC_SITE_URL`. If that is missing, it is `https://themicofoundationja.org` on production deploys and `https://mico.themicofoundationja.org` everywhere else. Canonical links, Open Graph URLs, the sitemap and emails all use it.

## Page metadata

- `src/app/layout.js` sets the defaults:
  - title template `%s | The Mico Foundation`
  - default description
  - Open Graph locale `en_JM`
  - large Twitter card
  - organisation JSON-LD (an NGO with a donate action)
- Static pages export `metadata = pageMeta({ title, description, path })` from `src/lib/seo.js`. That fills in the canonical URL, Open Graph and Twitter tags.
  - Pass the title without the site name; the template adds it.
  - Keep descriptions under about 158 characters (`clip()` trims at a word boundary).
- Detail pages (`newsdetail`, `upcomingevents`, `announcement`, `messagesdetail`, `projectdetail`, `campaign`) use `generateMetadata` with the server lookups in `src/lib/seoData.js`.
  - Those lookups return `null` when the item does not exist, and the page calls `notFound()`. `/projectdetail` does not do this yet (see [Known issues](10-known-issues.md)).
  - They return `undefined` when Sanity could not be reached, so a temporary outage does not turn real pages into 404s.
- News articles and upcoming events also output JSON-LD (`NewsArticle`, `Event`).
- The default share image is `public/images/home-static/mico-frontgate.jpg`.

## Sitemap and robots

- `src/app/sitemap.js` lists the static pages plus every approved project, campaign, news item, announcement and message from the CMS. It is rebuilt at most once an hour.
- `src/app/robots.js`:
  - On production: allows everything except `/studio`, `/controlcenter`, `/api/` and `/embed/`, and points to the sitemap.
  - On preview deploys: disallows everything.
- Staging is kept out of search results by both the robots file and the `X-Robots-Tag` header.

## After launch

- Add the domain to Google Search Console and submit `https://themicofoundationja.org/sitemap.xml`.
- Check share previews with the Facebook Sharing Debugger and LinkedIn Post Inspector.
- When adding a page: export `pageMeta()` from its `page.js` and add the path to the `STATIC` list in `sitemap.js`.
