// Server-only: signed links to donation receipts.
//
// A receipt link carries just the order number and a signature. The receipt's
// contents are read from the stored donation, so nobody can create or alter a
// receipt by editing the web address. Changing the secret invalidates old links.

import { createHmac, timingSafeEqual } from 'crypto'

function sign(orderId) {
  const secret = process.env.RECEIPT_SECRET || process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
  if (!secret) throw new Error('No secret available to sign receipt links')
  return createHmac('sha256', secret).update(`receipt:${orderId}`).digest('hex')
}

export function receiptPath(orderId) {
  return `/api/receipt?oid=${encodeURIComponent(orderId)}&sig=${sign(orderId)}`
}

export function isValidReceiptSignature(orderId, signature) {
  const expected = Buffer.from(sign(orderId))
  const given = Buffer.from(String(signature || ''))
  return given.length === expected.length && timingSafeEqual(given, expected)
}
