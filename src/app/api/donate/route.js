import { blockBots } from '@/lib/blockBots'
import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { savePendingDonation } from '@/lib/completePayment'
import { resolveBlockDonation } from '@/lib/blockCampaign'
import { feedIdentity } from '@/lib/liveFeed'
import { receiptPath } from '@/lib/receiptLink'
import { SITE_URL } from '@/lib/siteUrl'
import { createFailureLimiter } from '@/lib/failureLimit'

const PT_ID = process.env.POWERTRANZ_ID
const PT_PASSWORD = process.env.POWERTRANZ_PASSWORD
const PT_BASE_URL = process.env.POWERTRANZ_BASE_URL || 'https://staging.ptranz.com'

// Card testing guard: every attempt that would reach the gateway counts, whether
// or not the card is good.
const attempts = createFailureLimiter({ max: 5, windowMs: 10 * 60 * 1000 })

export async function POST(request) {
  try {
    const blocked = await blockBots({ strict: true })
    if (blocked) return blocked

    let {
      amount,
      cardPan,
      cardCvv,
      cardExpiration,
      cardholderName,
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      state,
      postalCode,
      countryCode = '840',
      country = 'Jamaica',
      donationType,
      message,
      projectId,
      projectTitle,
      blockCount,
      wallAnonymous,
      showInFeed,
    } = await request.json()

    // Always US dollars — never taken from the browser, so an amount can't be
    // paid in a weaker currency.
    const currency = '840'

    // Block campaign: the amount, block count and engraved name are decided
    // here on the server from the campaign settings — never from the browser.
    let block = null
    if (blockCount !== undefined && blockCount !== null) {
      try {
        block = await resolveBlockDonation({ projectId, blockCount, anonymous: wallAnonymous !== false, firstName, lastName })
      } catch (e) {
        return NextResponse.json({ error: e.message }, { status: 400 })
      }
      amount       = block.amount
      projectId    = block.projectId
      projectTitle = block.projectTitle
    }

    if (!amount || !cardPan || !cardCvv || !cardExpiration || !cardholderName) {
      return NextResponse.json({ error: 'Missing required payment fields' }, { status: 400 })
    }

    if (attempts.blocked(request)) {
      return NextResponse.json({ error: 'Too many attempts. Please wait 10 minutes and try again.' }, { status: 429 })
    }
    attempts.fail(request)

    const transactionId = uuidv4()
    const orderId = `MICO-${uuidv4().split('-')[0].toUpperCase()}`

    // Persist all donor info as a "pending" donation up front. The 3DS callback
    // (which for frictionless flows is a server-to-server POST with no donor data)
    // reads it back by orderId — so no PII travels in the MerchantResponseUrl.
    const donationMeta = {
      amount, currency, donationType, message, email,
      cardholderName, firstName, lastName, phone,
      address, city, state, postalCode, country,
      orderId, projectId, projectTitle,
      // Live donor feed: "Marcia B." + city if the donor opted in, else "Someone".
      ...feedIdentity({ firstName, lastName, city, showInFeed: showInFeed === true, anonymous: !!block?.wallAnonymous }),
      ...(block ? { blockCount: block.blockCount, engravingName: block.engravingName, wallAnonymous: block.wallAnonymous } : {}),
    }
    // Without a saved order the payment could not be verified later, so don't charge.
    if (!(await savePendingDonation(donationMeta))) {
      return NextResponse.json({ error: 'We could not start your donation. Your card has not been charged. Please try again.' }, { status: 503 })
    }
    const receiptUrl = receiptPath(orderId)

    const callbackUrl = `${SITE_URL}/api/donate-callback?oid=${encodeURIComponent(orderId)}`
    console.log('Initiating PowerTranz Sale:', { orderId, amount, currency })

    const payload = {
      TransactionIdentifier: transactionId,
      TotalAmount: parseFloat(amount),
      CurrencyCode: currency,
      ThreeDSecure: true,
      Source: {
        CardPan: cardPan.replace(/\s/g, ''),
        CardCvv: cardCvv,
        CardExpiration: cardExpiration.replace('/', ''),
        CardholderName: cardholderName,
      },
      OrderIdentifier: orderId,
      BillingAddress: {
        FirstName: firstName || cardholderName.split(' ')[0] || '',
        LastName: lastName || cardholderName.split(' ').slice(1).join(' ') || '',
        Line1: address || '',
        City: city || '',
        State: (state && /^[A-Za-z0-9]{2,3}$/.test(state.trim())) ? state.trim().toUpperCase() : '',
        PostalCode: postalCode || '',
        CountryCode: countryCode,
        EmailAddress: email || '',
        PhoneNumber: phone || '',
      },
      AddressMatch: false,
      ExtendedData: {
        MerchantResponseUrl: callbackUrl,
        ThreeDSecure: {
          ChallengeWindowSize: '04',
          ChallengeIndicator: '01',
        },
      },
    }

    const response = await fetch(`${PT_BASE_URL}/Api/spi/Sale`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'PowerTranz-PowerTranzId': PT_ID,
        'PowerTranz-PowerTranzPassword': PT_PASSWORD,
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('PowerTranz Sale HTTP error', response.status, '| orderId:', orderId, '| code:', data.IsoResponseCode)
      return NextResponse.json({ error: data.ResponseMessage || `Gateway HTTP ${response.status}` }, { status: 502 })
    }

    // SP4 = SPI preprocessing complete, 3DS initiated
    if (data.IsoResponseCode === 'SP4' && data.RedirectData && data.SpiToken) {
      return NextResponse.json({
        success: true,
        requiresRedirect: true,
        redirectData: data.RedirectData,
        spiToken: data.SpiToken,
        transactionId: data.TransactionIdentifier,
        orderId,
        donationMeta,
        receiptUrl,
      })
    }

    // SP1 = card doesn't support 3DS, proceed directly
    if (data.IsoResponseCode === 'SP1' && data.SpiToken) {
      return NextResponse.json({
        success: true,
        requiresRedirect: false,
        spiToken: data.SpiToken,
        transactionId: data.TransactionIdentifier,
        orderId,
        donationMeta,
        receiptUrl,
      })
    }

    console.error('PowerTranz unexpected response — IsoResponseCode:', data.IsoResponseCode, '| ResponseMessage:', data.ResponseMessage, '| orderId:', orderId)
    return NextResponse.json({
      error: data.ResponseMessage || `Payment gateway returned code: ${data.IsoResponseCode || 'unknown'}`,
      isoResponseCode: data.IsoResponseCode,
    }, { status: 400 })

  } catch (error) {
    console.error('Donate route error:', error.message)
    return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 })
  }
}