# 5. Brick campaigns and Mucfa gifts

A brick campaign lets donors buy engraved bricks at a fixed price. Their names then appear on an online Wall of Honour. Project Buxton Restore is the first one: $190 per brick, Dec 15 2026 to Jan 15 2027.

## Turning a project into a campaign

In the Studio, open the project and fill in the **Brick Campaign** group:

| Field | Meaning | Default |
|---|---|---|
| Enabled | Makes `/campaign/<slug>` live | off |
| Campaign name | Shown in the Studio and on the page | "<project title> Campaign" |
| Start / end date | Jamaica time. Before the start the page says "coming soon", after the end it says "closed". | open |
| Price per brick | USD | 190 |
| Max bricks per gift | | 50 |
| Wall mode | `fixed` (a set number of bricks, can sell out) or `auto` (the wall grows) | |
| Total bricks | Only for fixed mode | |
| Auto-approve names | If off, each name waits for an administrator before it is engraved on the wall | on |

The project must also be **Approved**.

Code: `src/lib/blockCampaign.js` (settings, status, totals, wall data, pricing).

## Pages and widgets

| URL | What it shows |
|---|---|
| `/campaign/<slug>` | Hero, story, brick picker and donation form, live feed |
| `/campaign/<slug>/wall` | Wall of Honour, totals |
| `/embed/campaign/<slug>` | Brick card for the Wix site (no form) |
| `/embed/wall/<slug>` | Wall widget for the Wix site. `?title=hide` and `?button=hide` remove the heading and button. |

The embed routes may be framed by any website. All other pages refuse to be framed.

## How a brick gift works

1. The donor picks a number of bricks and whether their name should be anonymous.
2. The browser sends only the brick count. The server checks:
   - the campaign is active
   - the count is within the per-gift limit
   - in fixed mode, enough bricks are left
   It then sets the amount to `count × price`. A donor cannot change the price.
3. Payment goes through the normal card flow ([Donations](04-donations-and-payments.md)).
4. When the payment completes, the donation is marked for the wall:
   - approved straight away if auto-approve is on
   - otherwise waiting for an administrator
5. The wall and totals are calculated live from completed records, so there is nothing to update by hand.

In the Studio each campaign has its own folder under **Brick Campaigns**:

- **The Mico Foundation**: paid brick donations, on the wall, not on the wall, unfinished and declined.
- **Mucfa**: see below.

Only administrators can switch a card donation's wall approval.

## Mucfa gifts

MUCFA is the Foundation's US partner. Gifts made through MUCFA (for US tax receipts) are entered in the Studio so they count toward the same campaign and appear on the same wall. They use the `mucfaDonation` type, which has the same field names as card donations.

There are three ways to add them. The first two are inside the campaign's **Mucfa** folder in the Studio; the third is for Mucfa staff, who do not get a Studio account.

1. **Import from Excel / CSV**
   - Download the template, fill it in and upload it. Accepts `.xlsx` or `.csv`, up to 5 MB and 2,000 rows.
   - The importer shows good and bad rows before saving.
   - Re-importing the same sheet updates existing gifts rather than duplicating them. Each row gets a fixed ID from its reference number, or from date, name, amount and bricks.
   - Code: `MucfaImportPane.jsx` and `src/sanity/lib/mucfaImport.js`.
2. **Add one by hand** with the "+" button.
   - The custom Publish action (`privateMucfaPublish.js`) saves the gift under a private ID and removes the draft.
3. **The `/mucfa` upload page** (themicofoundationja.org/mucfa)
   - Protected by one shared password, `MUCFA_UPLOAD_PASSWORD` in Vercel. Give it to Mucfa privately, never by public channel. To cut off access, change it.
   - Mucfa picks the campaign, uploads the same template, checks the preview and saves. It uses the same rules as the Studio importer, so re-uploading a sheet does not create duplicates.
   - The page can only add or update Mucfa gifts. It cannot read, change or delete anything else, and it cannot list gifts already saved.
   - Signing in lasts 8 hours. After 8 wrong passwords from one address the page waits 15 minutes.
   - Not listed in search engines. Code: `src/app/mucfa/`, `src/app/api/mucfa/`, `src/lib/mucfaAuth.js`, `src/lib/mucfaStore.js`.

Mucfa gifts count toward campaign totals, brick counts and the wall. They do not appear in the live donor feed, and they do not change any project's typed-in "Amount Donated".

**Do not enter Mucfa gifts in the production Studio until the release that added the private publish action is live on production.** Older code saves them with public IDs.

## Campaign popup

The video popup that promotes the campaign is set under **Block Campaign Popup** in the Studio:

| Setting | Notes |
|---|---|
| Enabled | Turns the popup on |
| Cover image | |
| Video and poster | The video plays once with sound, then loops muted; the speaker button replays it with sound |
| Button text | |
| Campaign | If empty, the first live campaign is used |

Code: `src/lib/campaignPopup.js`, `src/components/shared/BlockCampaignPopup.js`, `src/components/shared/CoverPopup.js`.

How it behaves:
- It opens after about 5 seconds, once per browser session.
- After it is closed it stays as a small side tab.
- It never shows on `/studio`, `/controlcenter` or the embeds, and it does not open by itself on `/campaign` or `/donate`.

## Things to know

- The $190 default price also appears as a fallback in the popup and the Mucfa import pane. If a future campaign uses another price, set it on the project and check those fallbacks.
- The share text after a brick gift mentions the Buxton Building and is hard-coded in `DonationForm.js`. Make it come from the campaign name before running a second campaign.
- Fixed-mode walls do not reserve bricks while a payment is in progress, so two donors buying the last bricks at the same moment could both succeed.
