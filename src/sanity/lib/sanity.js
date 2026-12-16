import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
  perspective: 'published',
})

const builder = imageUrlBuilder(client)

export function urlFor(source) {
  return builder.image(source)
}

// Picks the dedicated image set for a placement ('homeSlider' | 'projectsPage' | 'projectDetail'),
// falling back to the project's main image if none was uploaded for that slot. Pass the raw
// project object (with `image`, `homeSliderImage`, `projectsPageImage`, `projectDetailImage`
// from the `projects` query).
const PLACEMENT_FIELD = {
  homeSlider: 'homeSliderImage',
  projectsPage: 'projectsPageImage',
  projectDetail: 'projectDetailImage',
}
export function pickProjectImage(project, placement) {
  const field = PLACEMENT_FIELD[placement]
  return (field && project?.[field]) || project?.image || null
}

export const queries = {
  hero: `*[_type == "hero"][0]{
    mainHeadline,
    subHeadLine,
    heroImages,
    heroLeftImages,
    heroRightImages,
    heroBottomImages,
    videoId,
    "backgroundVideoUrl": backgroundVideo.asset->url,
    locationText,
    totalMoneyDonated,
    totalMoneyDonatedText,
    completedProjects,
    completedProjectsText,
    currentTargetName,
    targetAmount,
    amountDonated,
    donationCount,
    donationText,
    ctaButton
  }`,

  trustedBy: `*[_type == "trustedBy"][0]{
    heading,
    logos[]{
      image,
      name,
      width,
      height
    },
    animationSpeed
  }`,

  legacyImpact: `*[_type == "legacyImpact"][0]{
    badge,
    headline,
    paragraph1,
    paragraph2,
    button1,
    button2,
    heroImage,
    locationBadge,
    bottomQuote,
    stats[]{
      value,
      label
    }
  }`,

  projectOverview: `*[_type == "projectOverview"][0]{
    heroImage, heroEyebrow, heroTitle, heroSubtitle,
    introEyebrow, introTitle, introBody,
    actionEyebrow, actionTitle,
    ctaEyebrow, ctaTitle, ctaSubtitle, ctaButtonText, ctaButtonLink
  }`,

  projects: `*[_type == "project" && approved == true] | order(order asc){
    _id,
    title,
    "slug": slug.current,
    label,
    status,
    location,
    description,
    projectStory,
    completedItems,
    image,
    homeSliderImage,
    projectsPageImage,
    projectDetailImage,
    videoUrl,
    targetAmount,
    amountDonated,
    buttonText,
    heroDescription,
    furtherDetailsImage,
    furtherDetailsBlocks,
    "videoFileUrl": videoFile.asset->url,
    showTitle,
    titleLogo,
    titleLogoDescription,
    pledgeDescription,
    order
  }`,

  communityImpact: `*[_type == "communityImpact"][0]{
    headline,
    counterTarget,
    counterLabel,
    buttonText,
    buttonLink,
    photoLeftTop,
    photoLeftBottom,
    photoRightTop,
    photoRightBottom
  }`,

  messagesSection: `*[_type == "messagesSection"][0]{
    heading,
    description,
    buttonText,
    buttonLink
  }`,

  
messages: `*[_type == "teamMessage" && isActive == true && approved == true && archived != true] | order(order asc){
    _id,
    name,
    role,
    photo,
    quote,
    fullMessage,
    "slug": slug.current,
    order
  }`,

  archivedMessages: `*[_type == "teamMessage" && isActive == true && approved == true && archived == true] | order(order asc){
    _id,
    name,
    role,
    photo,
    quote,
    fullMessage,
    "slug": slug.current,
    order
  }`,

  messageBySlug: `*[_type == "teamMessage" && slug.current == $slug && approved == true][0] {
    _id,
    name,
    role,
    photo,
    fullMessagePhoto,
    quote,
    fullMessage,
    archived,
    "slug": slug.current,
    order
  }`,
 
  allMessages: `*[_type == "teamMessage" && isActive == true && approved == true && archived != true] | order(order asc) {
    _id,
    name,
    "slug": slug.current,
    order
  }`,

  allArchivedMessages: `*[_type == "teamMessage" && isActive == true && approved == true && archived == true] | order(order asc) {
    _id,
    name,
    "slug": slug.current,
    order
  }`,

  peopleImpact: `*[_type == "peopleImpact" && isActive == true] | order(order asc) {
    _id,
    name,
    role,
    quote,
    photo,
    mobilePhoto,
    order
  }`,

  // FIX: slug returned as plain string
  newsEventsFeatured: `*[_type == "newsEvent" && isActive == true && isFeatured == true && approved == true] | order(order asc)[0] {
    _id,
    title,
    "slug": slug.current,
    type,
    date,
    location,
    excerpt,
    "featuredImage": featuredImage.asset->url,
    order
  }`,

  // FIX: slug returned as plain string
  newsEventsSide: `*[_type == "newsEvent" && isActive == true && isFeatured == false && approved == true] | order(order asc)[0...3] {
    _id,
    title,
    "slug": slug.current,
    type,
    date,
    excerpt,
    "thumbnailImage": coalesce(thumbnailImage.asset->url, featuredImage.asset->url),
    order
  }`,

  // FIX: slug returned as plain string
  newsArticleBySlug: `*[_type == "newsEvent" && slug.current == $slug && approved == true][0] {
    _id,
    title,
    "slug": slug.current,
    type,
    date,
    location,
    excerpt,
    content,
    "image": featuredImage.asset->url,
    order
  }`,

  allNewsArticles: `*[_type == "newsEvent" && isActive == true && approved == true] | order(date desc) {
    _id,
    title,
    "slug": slug.current,
    type,
    date
  }`,

  upcomingEventBySlug: `*[_type == "newsEvent" && slug.current == $slug && type == "upcoming" && approved == true][0] {
    _id,
    title,
    "slug": slug.current,
    type,
    date,
    time,
    location,
    contactName,
    "email": contactEmail,
    "phone": contactPhone,
    "image": featuredImage.asset->url,
    description,
    "details": eventDetails
  }`,

  allUpcomingEvents: `*[_type == "newsEvent" && isActive == true && type == "upcoming" && approved == true] | order(date asc) {
    _id,
    title,
    "slug": slug.current,
    date
  }`,


  announcementBySlug: `*[_type == "newsEvent" && type == "announcement" && approved == true && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    category,
    date,
    excerpt,
    content,
    "image": featuredImage.asset->url,
  }`,
 
  // Get all announcements for prev/next navigation
  allAnnouncements: `*[_type == "newsEvent" && type == "announcement" && approved == true && isActive == true] | order(date desc) {
    _id,
    title,
    "slug": slug.current,
    category,
    date,
  }`,
 
faqs: `*[_type == "faq" && isActive == true] | order(order asc) {
  _id,
  question,
  answer,
  order
}`,

// about page
 boardMembers: `*[_type == "teamMember" && type == "board" && isActive == true && approved == true] | order(order asc) {
    _id,
    name,
    role,
    department,
    email,
    tenure,
    bio,
    photo,
    order
  }`,

  trustees: `*[_type == "teamMember" && type == "trustee" && isActive == true && approved == true] | order(order asc) {
    _id,
    name,
    role,
    department,
    email,
    tenure,
    bio,
    photo,
    order
  }`,
 
  staffMembers: `*[_type == "teamMember" && type == "staff" && isActive == true && approved == true] | order(order asc) {
    _id,
    name,
    role,
    department,
    email,
    tenure,
    bio,
    photo,
    order
  }`,
 
  formerTrustees: `*[_type == "formerTrustee" && isActive == true] | order(order asc) {
    _id,
    name,
    years,
    description,
    photo,
    order
  }`,
 
trusteeLegacy: `*[_type == "trusteeLegacy"][0]{
  heroEyebrow, heroTitleLine1, heroTitleHighlight,
  heroTitleLine3, heroSubtitle, timelineBlocks,
  ctaEyebrow, ctaTitle, ctaButtonText, ctaButtonLink, ctaBodyText
}`,

trusteeLeader: `*[_type == "trusteeLeader"][0]{
  eyebrow, headingBefore, headingHighlight, headingAfter,
  name, role, org, message, profile, portrait
}`,

historicalPerspective: `*[_type == "historicalPerspective"][0]{ reading, image, leftImage, rightImage, rightNarrative }`,

chairmen: `*[_type == "historicalPerson" && type == "chairman" && isActive == true] | order(order asc) {
    _id,
    name,
    years,
    photo,
    order
  }`,

  secretaryManagers: `*[_type == "historicalPerson" && type == "secretary" && isActive == true] | order(order asc) {
    _id,
    name,
    years,
    photo,
    order
  }`,

aboutContent: `*[_type == "aboutContent"][0]{
  heading, paragraphs, buttonText, buttonLink
}`,

foundationVideo: `*[_type == "foundationVideo"][0]{
  heading, headingNarrative, subheading, videoId, decks
}`,

ourMission: `*[_type == "ourMission"][0]{
  eyebrow, title, subtitle, values, ctaText, ctaLink
}`,

mission: `*[_type == "mission"][0]{
  heading, missionStatement, visionStatement, values
}`,

anniversaryPopup: `*[_type == "anniversaryPopup"][0]{
  enabled, eyebrow, description, buttonText, buttonLink,
  "logoUrl": logo.asset->url,
  pageEyebrow, pageHeading, pageBody,
  "pageImageUrl": pageImage.asset->url
}`,

resourceCategories: `*[_type == "resourceCategory" && isActive == true && approved == true] | order(order asc) {
  _id, title, description,
  date,
  theme, topLabel, bottomLabel, order,
  files[]{ title, date, file{ asset->{ url } } }
}`,

workWithUs: `*[_type == "workWithUs"][0]{
  heading, cardsHeading,
  heroImages, helpCards
}`,

magazines: `*[_type == "magazine" && isActive == true] | order(order desc) {
  _id, title, issue, coverImage,
  pages[]{ image, caption }
}`,

historyPage: `*[_type == "historyPage"][0]{
  heroLabel, heroHeading, heroSubtext, heroNarrative, heroImage,
  conversation, storyHeading, storyParagraphs,
  timeline, ctaHeading, ctaButtonText, ctaButtonLink
}`,

leadershipNarratives: `*[_id == "leadershipNarratives"][0]{
  chairmen{ linkText, title, body },
  secretaries{ linkText, title, body }
}`,

year1981Page: `*[_type == "year1981Page" && approved == true][0]{
  title, tagline, body, checklist[]{ label, link },
  plaqueHeading, plaqueText, photo
}`,

donateHero: `*[_type == "donateHero" && approved == true][0]{
  title, subtitle, logo, script, tagline, buttonText, buttonLink, leftImage, rightImage
}`,

trusteeGallery: `*[_id == "trusteeGallery"][0]{
  heading, intro, images[]{ _key, title, description, image }
}`,

communityPage: `*[_id == "communityPage"][0]{
  title, tagline, introPoints, memberTypes, buttonText, successMessage, backgroundImage
}`,

contactSettings: `*[_type == "contactSettings"][0]{
  heading, address, email, phones, mapEmbedUrl
}`,

endowment: `*[_type == "endowment"][0]{
  heroHeading, heroCtaText, heroCtaLink, stats,
  photoTopLeft, photoTopRight, photoBottomLeft, photoBottomRight,
  typesHeading, typesIntro, endowmentTypes,
  legacyEyebrow, legacyTitle, legacySubtitle, legacyCtaText, legacyCtaLink,
  legacyImage, legacyCardsHeading, legacyCards, legacyTaxTitle, legacyTaxBody
}`,

  siteSettings: `*[_type == "siteSettings"][0]`,

  healthChecks: `*[_type == "healthCheck"] | order(runAt desc)[0...40]{
    _id, runAt, status, durationMs, source, summary,
    checks[]{ name, category, ok, critical, ms, detail }
  }`,
}