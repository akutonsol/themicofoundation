import { after } from 'next/server'
import { createClient } from '@sanity/client'
import nodemailer from 'nodemailer'
import { getCampaignProject, campaignSettings } from './blockCampaign'
import { receiptPath } from './receiptLink'
import { getContactEmail } from './contactEmail'
import { escapeHtml } from './escapeHtml'

const PT_BASE_URL = process.env.POWERTRANZ_BASE_URL || 'https://staging.ptranz.com'
const SITE_URL    = process.env.NEXT_PUBLIC_SITE_URL || 'https://mico.themicofoundationja.org'

const sanity = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset:   process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token:     process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN,
  useCdn:    false,
})

const mailer = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD },
})

// Deterministic Sanity document _id for a given orderId — makes every write
// idempotent and lets the callback find the donation by orderId alone.
export function donationId(orderId) {
  // "private." keeps the record unreadable without logging in (see privateId.js).
  return 'private.donation-' + String(orderId || '').replace(/[^A-Za-z0-9_-]/g, '')
}

// ── Write a "pending" donation record at Sale time ───────────────────────────
// Stores all donor info up front so the 3DS callback only needs the orderId
// (no PII in the MerchantResponseUrl). Also captures abandoned/incomplete attempts.
export async function savePendingDonation(donationMeta = {}) {
  const orderId = donationMeta.orderId
  if (!orderId) return false
  try {
    const donorName = donationMeta.donorName
      || ((donationMeta.firstName || '') + ' ' + (donationMeta.lastName || '')).trim()
      || donationMeta.cardholderName || 'Donor'
    const doc = {
      _id:          donationId(orderId),
      _type:        'donation',
      donorName,
      email:        donationMeta.email      || '',
      phone:        donationMeta.phone       || '',
      amount:       parseFloat(donationMeta.amount) || 0,
      currency:     donationMeta.currency    || 'USD',
      donationType: donationMeta.donationType || 'once',
      message:      donationMeta.message      || '',
      address:      donationMeta.address      || '',
      city:         donationMeta.city         || '',
      state:        donationMeta.state        || '',
      postalCode:   donationMeta.postalCode   || '',
      country:      donationMeta.country      || '',
      orderId,
      status:       'pending',
      gateway:      'powertranz',
      processedAt:  new Date().toISOString(),
      projectTitle: donationMeta.projectTitle || '',
    }
    if (donationMeta.projectId) {
      doc.project = { _type: 'reference', _ref: donationMeta.projectId }
    }
    if (donationMeta.feedName) {
      doc.feedName = String(donationMeta.feedName).slice(0, 40)
      doc.feedCity = String(donationMeta.feedCity || '').slice(0, 40)
    }
    if (donationMeta.blockCount > 0) {
      doc.blockCount    = donationMeta.blockCount
      doc.engravingName = donationMeta.engravingName || 'Anonymous'
      doc.wallAnonymous = !!donationMeta.wallAnonymous
    }
    await sanity.createOrReplace(doc)
    console.log('[savePendingDonation] Pending record saved:', orderId)
    return true
  } catch (err) {
    console.error('[savePendingDonation] Sanity error:', err.message)
    return false
  }
}

// ── Read a pending donation back into a donationMeta shape ────────────────────
export async function getDonationMeta(orderId) {
  if (!orderId) return null
  try {
    const doc = await sanity.fetch(
      `*[_id == $id][0]{
        donorName, email, phone, amount, currency, donationType, message,
        address, city, state, postalCode, country, orderId, projectTitle,
        "projectId": project._ref, status, blockCount, engravingName, wallAnonymous
      }`,
      { id: donationId(orderId) },
    )
    if (!doc) return null
    return {
      donorName:     doc.donorName,
      cardholderName: doc.donorName,
      email:         doc.email,
      phone:         doc.phone,
      amount:        doc.amount,
      currency:      doc.currency,
      donationType:  doc.donationType,
      message:       doc.message,
      address:       doc.address,
      city:          doc.city,
      state:         doc.state,
      postalCode:    doc.postalCode,
      country:       doc.country,
      orderId:       doc.orderId,
      projectTitle:  doc.projectTitle,
      projectId:     doc.projectId,
      blockCount:    doc.blockCount,
      engravingName: doc.engravingName,
      wallAnonymous: doc.wallAnonymous,
    }
  } catch (err) {
    console.error('[getDonationMeta] Sanity error:', err.message)
    return null
  }
}

// ── Email senders ─────────────────────────────────────────────────────────────

async function sendDonorEmail(data, receiptUrl) {
  const { email, name, amount, orderId, transactionId, authCode, cardBrand, projectTitle, donationType, blockCount, engravingName, wallApproved } = data
  if (!email) return
  const blockLine = blockCount > 0
    ? '<table width="100%" cellpadding="0" cellspacing="0" style="background:#FFFBE6;border:1.5px solid #FFD900;border-radius:12px;margin-bottom:28px;"><tr><td style="padding:18px 24px;">'
      + '<p style="font-size:15px;font-weight:700;color:#040617;margin:0 0 6px;">&#129521; ' + blockCount + ' block' + (blockCount === 1 ? '' : 's') + ' on the Wall of Honour</p>'
      + '<p style="font-size:14px;color:#6F7181;margin:0;line-height:1.6;">' + (wallApproved ? '' : 'Once our team approves it, ') + '<strong style="color:#040617;">' + escapeHtml(engravingName) + '</strong> ' + (wallApproved ? 'is now' : 'will be') + ' engraved on '
      + (blockCount === 1 ? 'your block' : 'each of your ' + blockCount + ' blocks') + ' on our Wall of Honour.</p>'
      + '</td></tr></table>'
    : ''
  const displayAmount = typeof amount === 'number' ? '$' + amount.toFixed(2) : String(amount || '0')
  const firstName     = (name || 'Donor').split(' ')[0]
  const contactEmail = await getContactEmail(sanity)
  await mailer.sendMail({
    from:    '"The Mico Foundation" <' + process.env.EMAIL_USER + '>',
    to:      email,
    replyTo: contactEmail,
    subject: 'Thank you for your donation — ' + displayAmount + ' received',
    html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#F5F3EE;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#F5F3EE;padding:32px 0;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border-radius:16px;overflow:hidden;max-width:600px;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
  <tr><td style="background:#FFD900;padding:36px 40px 28px;text-align:center;">
    <h1 style="color:#040617;font-size:28px;font-weight:700;margin:0 0 6px;letter-spacing:-0.5px;">Thank You, ${escapeHtml(firstName)}!</h1>
    <p style="color:#040617;font-size:15px;margin:0;opacity:0.75;">Your generosity makes a real difference</p>
  </td></tr>
  <tr><td style="padding:36px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDF4;border:1.5px solid #5EDA71;border-radius:12px;margin-bottom:28px;">
      <tr><td style="padding:18px 24px;text-align:center;">
        <p style="font-size:18px;font-weight:700;color:#2F8A45;margin:0 0 4px;">&#10003; Donation Confirmed</p>
        <p style="font-size:14px;color:#6F7181;margin:0;">Your payment has been successfully processed</p>
      </td></tr>
    </table>
    <p style="font-size:15px;color:#040617;margin:0 0 6px;">Dear ${escapeHtml(name || 'Donor')},</p>
    <p style="font-size:15px;color:#6F7181;line-height:1.7;margin:0 0 24px;">
      Thank you for your generous ${donationType === 'monthly' ? 'monthly ' : ''}donation of
      <strong style="color:#040617;">${displayAmount}</strong>${projectTitle ? ' to support <strong style="color:#040617;">' + escapeHtml(projectTitle) + '</strong>' : ''}.
      Your contribution helps us create lasting change in our community.
    </p>
    ${blockLine}
    <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#2F8A45,#5EDA71);border-radius:12px;margin-bottom:28px;">
      <tr><td style="padding:20px 24px;">
        <p style="font-size:15px;font-weight:700;color:#FFFFFF;margin:0 0 6px;">Your Impact</p>
        <p style="font-size:14px;color:#FFFFFF;opacity:0.9;margin:0;line-height:1.6;">
          Your ${displayAmount} donation ${projectTitle ? 'goes to ' + escapeHtml(projectTitle) : 'supports the work of The Mico Foundation'}. Thank you for helping to make it happen.
        </p>
      </td></tr>
    </table>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#F5F3EE;border-radius:10px;margin-bottom:24px;">
      <tr><td style="padding:16px 20px;">
        <p style="font-size:14px;color:#040617;margin:0;">
          <strong>&#128196; Tax Receipt:</strong>
          Your official tax-deductible receipt is available for download${receiptUrl ? ' using the button below' : ''}.
          Please keep it for your tax records.
        </p>
        ${receiptUrl ? '<p style="margin:10px 0 0;"><a href="' + receiptUrl + '" style="background:#040617;color:#FFD900;padding:10px 20px;border-radius:8px;text-decoration:none;font-size:13px;font-weight:600;">Download Receipt PDF</a></p>' : ''}
      </td></tr>
    </table>
    <p style="font-size:14px;color:#6F7181;margin:0 0 4px;"><strong style="color:#040617;">Transaction ID:</strong> ${transactionId || orderId}</p>
    ${authCode ? '<p style="font-size:14px;color:#6F7181;margin:0 0 4px;"><strong style="color:#040617;">Authorization Code:</strong> ' + authCode + '</p>' : ''}
    <p style="font-size:14px;color:#6F7181;margin:24px 0 0;line-height:1.6;">
      If you have any questions, contact us at
      <a href="mailto:${contactEmail}" style="color:#040617;font-weight:600;">${contactEmail}</a>
    </p>
    <p style="font-size:15px;color:#040617;margin:24px 0 0;">With gratitude,<br/><strong>The Mico Foundation Team</strong></p>
  </td></tr>
  <tr><td style="background:#040617;padding:20px 40px;text-align:center;">
    <p style="font-size:12px;color:#9CA3AF;margin:0;">The Mico Foundation &middot; 1A Marescaux Road, Kingston 5, Jamaica</p>
    <p style="font-size:12px;color:#9CA3AF;margin:4px 0 0;">
      <a href="https://mico.themicofoundationja.org" style="color:#FFD900;text-decoration:none;">themicofoundation.org</a>
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`,
  })
}

async function sendAdminEmail(data) {
  const { donorEmail, donorName, amount, orderId, transactionId, authCode, cardBrand, projectTitle, donationType, blockCount, engravingName, wallApproved } = data
  if (!process.env.ADMIN_EMAIL) return
  const displayAmount = typeof amount === 'number' ? '$' + amount.toFixed(2) + ' USD' : String(amount || '0')
  await mailer.sendMail({
    from:    '"Mico Foundation Donations" <' + process.env.EMAIL_USER + '>',
    to:      process.env.ADMIN_EMAIL,
    subject: 'New Donation Received — ' + displayAmount + ' from ' + donorName,
    html: `<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;padding:32px;background:#F5F3EE;">
<div style="background:white;border-radius:12px;padding:32px;max-width:500px;margin:0 auto;box-shadow:0 2px 12px rgba(0,0,0,0.06);">
  <div style="background:#FFD900;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
    <h2 style="color:#040617;margin:0;font-size:20px;">New Donation Received</h2>
  </div>
  <table width="100%" cellpadding="10" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
    <tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;width:40%;">Donor</td><td style="color:#040617;font-weight:600;">${escapeHtml(donorName)}</td></tr>
    <tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;">Email</td><td style="color:#040617;">${escapeHtml(donorEmail)}</td></tr>
    <tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;">Amount</td><td style="color:#040617;font-weight:700;font-size:18px;">${displayAmount}</td></tr>
    ${projectTitle ? '<tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;">Project</td><td style="color:#040617;">' + escapeHtml(projectTitle) + '</td></tr>' : ''}
    ${blockCount > 0 ? '<tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;">Blocks</td><td style="color:#040617;font-weight:600;">' + blockCount + ' — engraving &ldquo;' + escapeHtml(engravingName) + '&rdquo; ' + (wallApproved ? '(on the wall now; to hide it, open Studio: Brick Campaigns &rarr; On the Wall of Honour)' : '(approve in Studio: Brick Campaigns &rarr; Not on the Wall)') + '</td></tr>' : ''}
    ${donationType ? '<tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;">Type</td><td style="color:#040617;text-transform:capitalize;">' + escapeHtml(donationType) + '</td></tr>' : ''}
    <tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;">Order ID</td><td style="color:#040617;font-family:monospace;">${orderId}</td></tr>
    <tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;">Transaction ID</td><td style="color:#040617;font-family:monospace;font-size:12px;">${transactionId || '-'}</td></tr>
    ${authCode ? '<tr style="border-bottom:1px solid #E5E6EB;"><td style="color:#6F7181;">Auth Code</td><td style="color:#040617;font-family:monospace;">' + authCode + '</td></tr>' : ''}
    ${cardBrand ? '<tr><td style="color:#6F7181;">Card</td><td style="color:#040617;">' + cardBrand + '</td></tr>' : ''}
  </table>
  <p style="color:#9CA3AF;font-size:12px;margin-top:20px;">Automated notification from the Mico Foundation donation system.</p>
</div>
</body>
</html>`,
  })
}

// A payment the gateway approved that we cannot safely match to an order. It is
// never marked completed: it is parked as "review" and the team is told.
async function holdForReview(orderId, pt, reason) {
  console.error('[processAndSave] HELD FOR REVIEW:', orderId, reason, pt.TransactionIdentifier)
  const note = `Payment needs review: ${reason}. Charged ${pt.TotalAmount ?? '?'}, transaction ${pt.TransactionIdentifier || '?'}.`
  try {
    if (orderId) {
      const _id = donationId(orderId)
      await sanity.createIfNotExists({
        _id, _type: 'donation', orderId, donorName: 'Unmatched payment', gateway: 'powertranz',
        amount: Number(pt.TotalAmount) || 0, status: 'pending',
      })
      // Never downgrade a donation that already completed.
      if (await sanity.fetch('*[_id == $id][0].status', { id: _id }) !== 'completed') {
        await sanity.patch(_id).set({ status: 'review', message: note, processedAt: new Date().toISOString() }).commit()
      }
    }
  } catch (e) {
    console.error('[processAndSave] Review record error:', e.message)
  }
  if (process.env.ADMIN_EMAIL) {
    await mailer.sendMail({
      from:    '"Mico Foundation Donations" <' + process.env.EMAIL_USER + '>',
      to:      process.env.ADMIN_EMAIL,
      subject: 'ACTION NEEDED: a donation payment needs review',
      text:    note + '\nOrder: ' + (orderId || 'unknown') + '\nCheck it in PowerTranz before treating it as paid.',
    }).catch(e => console.error('[processAndSave] Review email error:', e.message))
  }
  return {
    success: false, approved: false,
    error: 'Your payment was received but needs to be confirmed. Please do not pay again. Contact ' + await getContactEmail(sanity) + ' with reference ' + (orderId || pt.TransactionIdentifier) + '.',
  }
}

// ── Core: PowerTranz auth + Sanity save (no email scheduling) ────────────────
// Use this when you are ALREADY inside an after() callback to avoid nesting.
export async function processAndSave(spiToken, claimed = {}) {
  const ptRes = await fetch(`${PT_BASE_URL}/Api/spi/payment`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(spiToken),
    signal:  AbortSignal.timeout(10000),
  })

  const pt = await ptRes.json()
  console.log('[processAndSave] PT response:', pt.OrderIdentifier, '| code:', pt.IsoResponseCode, '| approved:', pt.Approved, '| txn:', pt.TransactionIdentifier)

  if (!ptRes.ok || !pt.Approved || pt.IsoResponseCode !== '00') {
    const declineMsg = pt.Errors?.[0]?.Message || pt.ResponseMessage || 'Payment was declined'
    // Mark the pending record declined so the client poll surfaces it immediately
    // instead of waiting for the 2-minute timeout. Never overwrite a completed
    // record (guards against a late duplicate callback clobbering a success).
    // Only the gateway's own order number is trusted, so one person's failed
    // payment can never mark someone else's order as declined.
    const declineOrderId = pt.OrderIdentifier
    if (declineOrderId) {
      try {
        const id  = donationId(declineOrderId)
        const cur = await sanity.fetch('*[_id == $id][0].status', { id })
        if (cur && cur !== 'completed') {
          await sanity.patch(id)
            .set({ status: 'declined', message: declineMsg, processedAt: new Date().toISOString() })
            .commit()
        }
      } catch (e) {
        console.error('[processAndSave] Decline record error:', e.message)
      }
    }
    return {
      success:         false,
      approved:        false,
      error:           declineMsg,
      isoResponseCode: pt.IsoResponseCode,
      errors:          pt.Errors,
    }
  }

  // The order is the one the GATEWAY says was paid, and every donor detail comes
  // from the record the server wrote before charging. Nothing the browser sends
  // is used, so a payment cannot be applied to a different order or amount.
  const orderId = pt.OrderIdentifier
  if (!orderId) return holdForReview(claimed?.orderId, pt, 'the gateway reply had no order number')

  let stored = null
  for (let attempt = 0; attempt < 3 && !stored; attempt++) {
    try {
      stored = await sanity.fetch(
        `*[_id == $id][0]{
          donorName, email, phone, amount, currency, donationType, message, address, city, state, postalCode, country,
          projectTitle, "projectId": project._ref, status, blockCount, engravingName, wallAnonymous, wallApproved, feedName, feedCity
        }`,
        { id: donationId(orderId) },
      )
    } catch (e) {
      console.error('[processAndSave] Stored record read error:', e.message)
    }
  }
  if (!stored) return holdForReview(orderId, pt, 'no saved order was found')
  if (!(Math.abs(Number(pt.TotalAmount) - Number(stored.amount)) < 0.005)) {
    return holdForReview(orderId, pt, `amount charged does not match the order (${stored.amount})`)
  }
  if (pt.CurrencyCode && String(pt.CurrencyCode) !== '840') {
    return holdForReview(orderId, pt, `unexpected currency ${pt.CurrencyCode}`)
  }

  const donorName     = stored.donorName || 'Donor'
  const donorEmail    = stored.email || ''
  const amount        = stored.amount
  const authCode      = pt.AuthorizationCode
  const cardBrand     = pt.CardBrand
  const transactionId = pt.TransactionIdentifier
  const processedAt   = new Date().toISOString()
  const blockCount    = stored.blockCount > 0 ? stored.blockCount : 0

  // Wall approval: automatic on first completion if the campaign allows it. A
  // duplicate callback keeps whatever is already there, so a name an
  // Administrator has hidden stays hidden.
  let wallApproved = stored?.wallApproved === true
  if (blockCount > 0 && stored.status !== 'completed') {
    try {
      const project = await getCampaignProject({ id: stored.projectId })
      wallApproved = !!project && campaignSettings(project).autoApprove
    } catch (e) {
      console.error('[processAndSave] Campaign settings read error:', e.message)
    }
  }

  try {
    // Deterministic _id keyed on orderId makes the write idempotent and updates
    // the pending record (written at Sale time) in place — completed always wins.
    const doc = {
      _id:               donationId(orderId),
      _type:             'donation',
      donorName,
      email:             donorEmail,
      phone:             stored.phone        || '',
      amount:            parseFloat(amount) || 0,
      currency:          stored.currency     || 'USD',
      donationType:      stored.donationType || 'once',
      message:           stored.message      || '',
      address:           stored.address      || '',
      city:              stored.city         || '',
      state:             stored.state        || '',
      postalCode:        stored.postalCode   || '',
      country:           stored.country      || '',
      orderId,
      transactionId,
      authorizationCode: authCode,
      cardBrand,
      rrn:               pt.RRN || '',
      status:            'completed',
      processedAt,
      gateway:           'powertranz',
      projectTitle:      stored.projectTitle || '',
    }
    if (stored.projectId) {
      doc.project = { _type: 'reference', _ref: stored.projectId }
    }
    // Live-feed display name is set server-side at Sale time; carry it over.
    if (stored?.feedName) {
      doc.feedName = stored.feedName
      doc.feedCity = stored.feedCity || ''
    }
    if (blockCount > 0) {
      doc.blockCount    = blockCount
      doc.engravingName = stored.engravingName || 'Anonymous'
      doc.wallAnonymous = !!stored.wallAnonymous
      doc.wallApproved  = wallApproved
    }
    await sanity.createOrReplace(doc)
    console.log('[processAndSave] Completed donation saved:', orderId)
  } catch (err) {
    console.error('[processAndSave] Sanity error:', err.message)
  }

  const receiptUrl = SITE_URL + receiptPath(orderId)

  const emailData = {
    email: donorEmail, donorEmail, donorName, name: donorName,
    amount, orderId, transactionId, authCode, cardBrand,
    projectTitle: stored.projectTitle || '',
    donationType: stored.donationType || '',
    blockCount,
    wallApproved,
    engravingName: blockCount > 0 ? (stored.engravingName || 'Anonymous') : '',
  }

  return {
    success:           true,
    approved:          true,
    authorizationCode: authCode,
    transactionId,
    orderId,
    cardBrand,
    amount:            pt.TotalAmount,
    message:           pt.ResponseMessage,
    receiptUrl,
    _emailData:        emailData,
  }
}

// Send emails directly (no after() scheduling).
// Call this when already inside an after() context.
export async function sendEmails(emailData, receiptUrl) {
  await Promise.all([
    sendDonorEmail(emailData, receiptUrl).catch(e => console.error('[sendEmails] donor:', e.message)),
    sendAdminEmail(emailData).catch(e => console.error('[sendEmails] admin:', e.message)),
  ])
}

// ── Full process: PowerTranz + Sanity + schedule emails via after() ──────────
// Use from route handlers that are NOT already inside after().
export async function completePayment(spiToken, donationMeta = {}) {
  const result = await processAndSave(spiToken, donationMeta)

  if (result.success && result.approved) {
    const emailData  = result._emailData
    const receiptUrl = result.receiptUrl
    after(async () => {
      try {
        await sendEmails(emailData, receiptUrl)
        console.log('[completePayment] Emails sent:', result.orderId)
      } catch (e) {
        console.error('[completePayment] Email error:', e.message)
      }
    })
  }

  return result
}
