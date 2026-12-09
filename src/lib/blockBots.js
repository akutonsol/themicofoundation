import { checkBotId } from 'botid/server'
import { NextResponse } from 'next/server'

// Returns a response to send back if the request looks automated, otherwise null.
// If the check itself fails, the request is let through so real donors are never
// locked out by an outage.
export async function blockBots() {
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
  }
  return null
}
