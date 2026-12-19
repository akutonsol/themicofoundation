import { blockBots } from '@/lib/blockBots'
import { privateId } from '@/lib/privateId'
import { createClient } from '@sanity/client'
import { NextResponse } from 'next/server'

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
})

export async function POST(request) {
  try {
    const blocked = await blockBots()
    if (blocked) return blocked

    const { firstName, lastName, email } = await request.json()

    if (!firstName?.trim() || !email?.trim()) {
      return NextResponse.json({ error: 'First name and email are required' }, { status: 400 })
    }

    // Check if email already subscribed
    const existing = await client.fetch(
      `*[_type == "newsletterSubscriber" && email == $email][0]`,
      { email: email.toLowerCase().trim() }
    )

    // Someone already on the list gets the same success reply, so the form cannot be used to find
    // out whether an address is subscribed.
    if (existing) {
      return NextResponse.json({ success: true })
    }

    // Save to Sanity
    await client.create({
      _id: privateId('newsletterSubscriber'),
      _type: 'newsletterSubscriber',
      firstName: firstName.trim(),
      lastName: lastName?.trim() || '',
      email: email.toLowerCase().trim(),
      subscribedAt: new Date().toISOString(),
      isActive: true,
    })

    console.log('✅ Newsletter subscriber saved')
    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Newsletter error:', error.message)
    return NextResponse.json({ error: 'Failed to subscribe. Please try again.' }, { status: 500 })
  }
}
