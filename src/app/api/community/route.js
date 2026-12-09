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

const clean = (v, max = 200) => String(v || '').trim().slice(0, max)

export async function POST(request) {
  try {
    const blocked = await blockBots()
    if (blocked) return blocked

    const body = await request.json()
    // Honeypot: real users never fill this hidden field.
    if (body.website) return NextResponse.json({ success: true })

    const firstName = clean(body.firstName, 80)
    const lastName = clean(body.lastName, 80)
    const email = clean(body.email, 160)
    const phone = clean(body.phone, 30)
    const memberType = clean(body.memberType, 80)

    if (!firstName || !lastName || !email || !phone || !memberType) {
      return NextResponse.json({ error: 'Please complete all fields.' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    await client.create({
      _id: privateId('communitySignup'),
      _type: 'communitySignup',
      firstName,
      lastName,
      email,
      phone,
      memberType,
      submittedAt: new Date().toISOString(),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Community sign-up error:', error.message)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
