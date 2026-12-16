# 4. Donations and payments

Card donations go through PowerTranz with 3-D Secure. All amounts are in US dollars (ISO currency `840`), and the currency is set on the server.

## The donation form

`src/components/shared/DonationForm.js` is used on the home page, `/donate`, project pages and campaign pages. Props: `defaultProject`, `hideIntro`, `blockCampaign`.

1. **About you**: name, email, phone, address, country, city, parish or state. A checkbox lets the donor show their first name in the live donor feed.
2. **Donate method**: tabs for Card, PayPal and In Person.
   - Card: amount and card fields, plus the bank deposit details for people who prefer to transfer.
   - PayPal is shown as "Coming soon" and cannot be selected. To enable it, remove the `true` flag on the PayPal entry in the tab list and point its button at the Foundation's own PayPal donation link.
   - In Person: shows the office details and the site email.
   - On a brick campaign (`blockCampaign` set) only Card is shown, and the amount comes from the number of bricks.
3. **Bank check**: the 3-D Secure window, when the card issuer asks for one.

The project list comes from the CMS (active, approved projects). A project can be preselected with `?project=<slug>`.

## Payment flow

```
Browser                 /api/donate            PowerTranz            /api/donate-callback
   │  card + donor  ──────►│                          │                        │
   │                       │ save "pending" record    │                        │
   │                       │ Sale (3DS) ─────────────►│                        │
   │◄── redirect data ─────│◄──── SP4 / SP1 ──────────│                        │
   │  bank page in iframe ───────────────────────────►│                        │
   │                       │                          │── result ─────────────►│
   │                       │                          │◄── /spi/payment ───────│ confirm
   │                       │                          │                        │ save "completed"
   │                       │                          │                        │ send emails
   │  poll /api/payment-status every 2 s ─────────────────────────────────────►│
```

Step by step:

1. **`POST /api/donate`** (`src/app/api/donate/route.js`)
   - Runs a strict bot check and validates the required fields.
   - Creates an order ID (`MICO-` plus 8 hex characters).
   - For brick gifts, works out the amount on the server from the brick count (`resolveBlockDonation`).
   - Saves a `donation` record with status `pending` and ID `private.donation-<orderId>`. If the save fails it stops with a 503 and nothing is charged.
   - Sends a Sale request to `{POWERTRANZ_BASE_URL}/Api/spi/Sale` with `ThreeDSecure: true`. The return URL is `{SITE_URL}/api/donate-callback?oid=<orderId>`; only the order ID is in the URL.
2. **PowerTranz replies**
   - `SP4`: 3-D Secure is needed. The form shows the bank page in an iframe (`AuthStep`) and waits up to 5 minutes.
   - `SP1`: no 3-D Secure. The form calls `POST /api/complete` straight away.
3. **`/api/donate-callback`**: PowerTranz posts the 3-D Secure result here.
   - If authentication succeeded, it returns a small page that tells the form "processing".
   - It then confirms the payment and sends emails in the background (`after()`).
   - Otherwise it tells the form the card was declined.
4. **Confirmation** (`processAndSave` in `src/lib/completePayment.js`)
   - Calls `{POWERTRANZ_BASE_URL}/Api/spi/payment` with the SPI token.
   - A payment counts as approved only when PowerTranz says `Approved` with ISO response code `00`.
   - The order is matched by PowerTranz's `OrderIdentifier` against the stored pending record. Nothing sent by the browser is trusted.
   - If the order is missing, the amount differs or the currency is not USD, the record is set to `review` and the admin gets an "ACTION NEEDED" email.
   - On approval the record becomes `completed`, with the transaction ID, authorisation code, card brand and RRN.
   - A completed record is never downgraded by a later decline.
5. **`GET /api/payment-status?oid=`**: the form polls this every 2 seconds and shows success or the error.

Donation statuses: `pending` → `completed`, `declined` or `review`. Abandoned attempts stay `pending`; they appear in the Studio under the campaign's "Unfinished & Declined Payments" or under Donation Records, and can be deleted.

## Emails

Sent with Nodemailer through Gmail (`EMAIL_USER`, `EMAIL_PASSWORD`). Code: `sendEmails()` in `src/lib/completePayment.js`.

| Email | To | When |
|---|---|---|
| Thank-you with receipt link | the donor | payment approved |
| New donation notice | `ADMIN_EMAIL` | payment approved |
| Payment needs review | `ADMIN_EMAIL` | the confirmation did not match the pending record |

The donor email's reply-to is the site email from Settings. All donor-supplied text is HTML-escaped before it goes into an email.

## Receipts

- The thank-you email links to `/api/receipt?oid=<orderId>&sig=<signature>`.
- The signature is an HMAC of the order ID using `RECEIPT_SECRET` (`src/lib/receiptLink.js`). A wrong signature returns 403.
- The PDF is generated on request with `pdf-lib` in `src/app/api/receipt/route.js`. It is not stored anywhere.
- Only `completed` donations produce a receipt.
- The tax / charity number printed on receipts comes from Studio → Settings → Site Email. If it is empty, the line is left off.
- The footer shows the site email and the site address (`SITE_URL`). The "tax deductible" wording is in the route file.

## Live donor feed

`src/lib/liveFeed.js` and `GET /api/live-feed` power the "recent donors" panel and the pop-up toasts.

- Only completed card donations from the last 7 days are included, 12 at most.
- Donors appear as "First L." and city only if they ticked the box and did not choose anonymous. Everyone else is "Someone".
- Dollar amounts are never shown, only brick counts.
- On campaign pages the feed also returns the campaign totals and milestone messages.

## Totals that are not automatic

| Figure | Where it is set |
|---|---|
| Project progress bars | Project → Target Amount / Amount Donated |
| Home page totals and bar | Home → Hero |
| Brick campaign totals and the wall | **Automatic** from completed donations and Mucfa gifts |

After each batch of real donations someone needs to update the project and hero figures in the Studio, or the automatic totals should be extended to projects (see [Known issues](10-known-issues.md)).

## Going live with real cards

1. PowerTranz provides the live merchant ID, password and gateway address.
2. Set the three `POWERTRANZ_*` variables for **Production only** in Vercel. Leave Preview on the staging gateway.
3. Redeploy production.
4. Make one small real donation, check the emails and the receipt, then refund it in the PowerTranz portal.
