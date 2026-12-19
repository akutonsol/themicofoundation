import './globals.css'
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, DEFAULT_OG_IMAGE } from '@/lib/seo'
import JsonLd from '@/components/shared/JsonLd'
import AnniversaryPopup from '@/components/shared/AnniversaryPopup'
import BlockCampaignPopup from '@/components/shared/BlockCampaignPopup'
import LiveDonationToasts from '@/components/live/LiveDonationToasts'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} Jamaica | Together for a Better Future`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    title: `${SITE_NAME} Jamaica | Together for a Better Future`,
    description: SITE_DESCRIPTION,
    url: '/',
    siteName: SITE_NAME,
    locale: 'en_JM',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: { card: 'summary_large_image', title: `${SITE_NAME} Jamaica | Together for a Better Future`, description: SITE_DESCRIPTION, images: [DEFAULT_OG_IMAGE.url] },
}

const organization = {
  '@context': 'https://schema.org',
  '@type': 'NGO',
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/home-static/mico-logo.png`,
  description: SITE_DESCRIPTION,
  foundingDate: '1981',
  sameAs: ['https://www.facebook.com/themicofoundation'],
  potentialAction: {
    '@type': 'DonateAction',
    target: `${SITE_URL}/donate`,
    recipient: { '@type': 'NGO', name: SITE_NAME },
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Sora:wght@400;500;600;700;800&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body style={{ fontFamily: "'Manrope', -apple-system, sans-serif" }} suppressHydrationWarning>
        <JsonLd data={organization} />
        {children}
        <AnniversaryPopup />
        <BlockCampaignPopup />
        <LiveDonationToasts />
      </body>
    </html>
  )
}