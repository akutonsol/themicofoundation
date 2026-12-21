// Server-only: tells the team what a Mucfa upload added or changed.
// One summary per upload, to the admin only. Donors are not emailed.

import nodemailer from 'nodemailer'
import { escapeHtml } from './escapeHtml'

const MAX_LISTED = 50

const money = (n) => '$' + (Number(n) || 0).toFixed(2)

export function buildMucfaEmail({ campaignName, added = [], updated = [], stoppedEarly = false }) {
  const rows = [
    ...added.map((d) => ({ ...d, change: 'New' })),
    ...updated.map((d) => ({ ...d, change: 'Updated' })),
  ]
  const blocks = added.reduce((sum, d) => sum + (d.blockCount || 0), 0)
  const total = added.reduce((sum, d) => sum + (d.amount || 0), 0)
  const cell = 'padding:8px 10px;border-bottom:1px solid #E5E6EB;text-align:left;'

  const table = rows.slice(0, MAX_LISTED).map((d) =>
    '<tr>' + [
      d.change,
      d.donorName,
      money(d.amount),
      d.blockCount || 0,
      d.blockCount > 0 ? (d.engravingName || 'Anonymous') + (d.wallApproved ? '' : ' (not on wall)') : '-',
      String(d.processedAt || '').slice(0, 10),
    ].map((v) => `<td style="${cell}">${escapeHtml(v)}</td>`).join('') + '</tr>'
  ).join('')

  return {
    subject: `Mucfa upload: ${added.length} new, ${updated.length} updated (${campaignName})`,
    html: `<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;padding:24px;color:#040617;">
  <h2 style="margin:0 0 12px;">Mucfa upload: ${escapeHtml(campaignName)}</h2>
  <p>New gifts: <strong>${added.length}</strong> (${money(total)}, ${blocks} block${blocks === 1 ? '' : 's'}). Updated gifts: <strong>${updated.length}</strong>.</p>
  ${stoppedEarly ? '<p><strong>This upload stopped part way.</strong> Only the rows saved before it stopped are listed.</p>' : ''}
  <table cellspacing="0" style="border-collapse:collapse;font-size:14px;">
    <tr>${['Change', 'Donor', 'Amount', 'Blocks', 'Engraving', 'Date'].map((h) => `<th style="${cell}">${h}</th>`).join('')}</tr>
    ${table}
  </table>
  ${rows.length > MAX_LISTED ? `<p>${rows.length - MAX_LISTED} more are not listed. See Studio for the full list.</p>` : ''}
  <p style="color:#6F7181;font-size:12px;">These gifts came through Mucfa, not the website card payment, so they are not in PowerTranz.</p>
</body>
</html>`,
  }
}

export async function sendMucfaSummary(summary) {
  if (!process.env.ADMIN_EMAIL) return
  if (!summary.added?.length && !summary.updated?.length) return
  const mailer = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD },
  })
  await mailer.sendMail({
    from: '"Mico Foundation Donations" <' + process.env.EMAIL_USER + '>',
    to: process.env.ADMIN_EMAIL,
    ...buildMucfaEmail(summary),
  })
}
