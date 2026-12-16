import { checkBotId } from 'botid/server'
import { NextResponse } from 'next/server'

// Returns a response to send back if the request looks automated, otherwise null.
// If the check itself fails, the request is let through, except with { strict: true }
// (used by the card payment route), where it is refused instead.
export async function blockBots({ strict = false } = {}) {
  try {
    const { isBot } = await checkBotId()
    if (isBot) {
      return NextResponse.json(
        { error: 'We could not confirm this came from a person. Please refresh the page and try again.' },
        { status: 403 },
      )
    }
  } catch (err) {
    console.error('[blockBots] check failed:', err.message)
    // strict (card payments): if we cannot tell, do not let the request through.
    if (strict) {
      return NextResponse.json(
        { error: 'We could not verify this request. Please refresh the page and try again.' },
        { status: 403 },
      )
    }
  }
  return null
}
