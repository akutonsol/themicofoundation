// https://www.sanity.io/docs/structure-builder-cheat-sheet
import MucfaImportPane from '../components/MucfaImportPane'
import UsersRolesPane from '../components/UsersRolesPane'
import TrafficPane from '../components/TrafficPane'
import { isAdmin } from './roles'

// Donations made through a block campaign carry a brick count.
const IS_BRICK = 'coalesce(blockCount, 0) > 0'

const brickList = (S, projectId, title, filter) =>
  S.listItem().title(title).child(
    S.documentList().title(title).apiVersion('2024-01-01')
      .filter(`_type == "donation" && ${IS_BRICK} && project._ref == $projectId && ${filter}`)
      .params({ projectId })
      .defaultOrdering([{ field: 'processedAt', direction: 'desc' }])
  )

// Mucfa's own gifts (entered by hand or imported). The + button creates one
// already linked to this campaign.
const mucfaList = (S, projectId, title, extra) =>
  S.documentList().title(title).apiVersion('2024-01-01')
    .filter(`_type == "mucfaDonation" && project._ref == $projectId${extra}`)
    .params({ projectId })
    .defaultOrdering([{ field: 'processedAt', direction: 'desc' }])
    .initialValueTemplates([S.initialValueTemplateItem('mucfa-donation-for-campaign', { projectId })])

// One folder per campaign, named by the project's "Campaign Name". Inside it, one
// folder per organisation running the campaign. Includes switched-off campaigns
// that still have brick donations.
async function campaignFolders(S, context) {
  const projects = await context.getClient({ apiVersion: '2024-01-01' }).fetch(
    `*[_type == "project" && !(_id in path("drafts.**"))
        && (blockCampaign.enabled == true
          || count(*[_type == "donation" && ${IS_BRICK} && project._ref == ^._id]) > 0
          || count(*[_type == "mucfaDonation" && project._ref == ^._id]) > 0)]
      | order(title asc){ _id, title, "name": blockCampaign.campaignName }`
  )
  return S.list().title('Brick Campaigns').items(
    projects.map((p) => {
      const name = p.name?.trim() || `${p.title} Campaign`
      return S.listItem().id(p._id).title(name).child(
        S.list().title(name).items([

          // ── THE MICO FOUNDATION (collected automatically on this website) ──
          S.listItem().id(`${p._id}-mico`).title('🏛️ The Mico Foundation').child(
            S.list().title('The Mico Foundation').items([
              brickList(S, p._id, 'All Paid Brick Donations', 'status == "completed"'),
              S.divider(),
              brickList(S, p._id, 'On the Wall of Honour', 'status == "completed" && wallApproved == true'),
              brickList(S, p._id, 'Not on the Wall (hidden or waiting)', 'status == "completed" && wallApproved != true'),
              S.divider(),
              brickList(S, p._id, 'Unfinished & Declined Payments', 'status != "completed"'),
            ])
          ),

          // ── MUCFA (entered by hand or imported from Excel / CSV) ──
          S.listItem().id(`${p._id}-mucfa`).title('🤝 Mucfa').child(
            S.list().title('Mucfa').items([
              S.listItem().title('All Mucfa Donations  (press + to add one)').child(mucfaList(S, p._id, 'All Mucfa Donations', '')),
              S.listItem().title('📄 Import from Excel / CSV').child(
                S.component(MucfaImportPane).id(`${p._id}-mucfa-import`).title('Import Mucfa donations').options({ projectId: p._id })
              ),
              S.divider(),
              S.listItem().title('On the Wall of Honour').child(mucfaList(S, p._id, 'On the Wall of Honour', ' && wallApproved != false')),
              S.listItem().title('Hidden from the Wall').child(mucfaList(S, p._id, 'Hidden from the Wall', ' && wallApproved == false')),
            ])
          ),
        ])
      )
    })
  )
}

export const structure = (S, context) => {
  // Donor details, form submissions and site settings are shown to Administrators only.
  const admin = isAdmin(context.currentUser)
  const adminOnly = (...items) => (admin ? items : [])

  return S.list()
    .title('Content')
    .items([

      // ── HOME ──────────────────────────────────────
      S.listItem()
        .title('🏠 Home')
        .child(
          S.list()
            .title('Home Sections')
            .items([
              S.listItem().title('Hero').child(S.documentTypeList('hero').title('Hero')),
              S.listItem().title('Trusted By').child(S.documentTypeList('trustedBy').title('Trusted By')),
              S.listItem().title('Mission & Vision').child(S.documentTypeList('mission').title('Mission & Vision')),
              S.listItem().title('Legacy Impact').child(S.documentTypeList('legacyImpact').title('Legacy Impact')),
              S.listItem().title('Projects').child(S.documentTypeList('project').title('Projects')),
              S.listItem().title('Community Impact').child(S.documentTypeList('communityImpact').title('Community Impact')),
              S.listItem().title('Messages Section Settings').child(S.documentTypeList('messagesSection').title('Messages Section Settings')),
              S.listItem().title('Team Messages').child(
                S.documentTypeList('teamMessage').title('Team Messages')
                  .filter('_type == "teamMessage" && archived != true')
              ),
              S.listItem().title('📦 Archived Messages').child(
                S.documentTypeList('teamMessage').title('Archived Messages')
                  .filter('_type == "teamMessage" && archived == true')
              ),
              S.listItem().title('People Impact').child(S.documentTypeList('peopleImpact').title('People Impact')),
              S.listItem().title('News & Events (Featured)').child(
                S.documentList().title('Featured News & Events')
                  .apiVersion('2024-01-01')
                  .filter('_type == "newsEvent" && isFeatured == true')
              ),
              S.listItem().title('Publications').child(S.documentTypeList('publication').title('Publications')),
              S.listItem().title('FAQ').child(S.documentTypeList('faq').title('FAQ')),
              ...adminOnly(S.listItem().title('Newsletter Subscribers').child(S.documentTypeList('newsletterSubscriber').title('Newsletter Subscribers'))),
            ])
        ),

      S.divider(),

      // ── WEBSITE POPUP ─────────────────────────────
      S.listItem()
        .title('🎉 Website Popup')
        .child(S.document().schemaType('anniversaryPopup').documentId('ee943e45-813a-4834-8f07-064ab7503bf7').title('Website Popup')),

      // ── BLOCK CAMPAIGN POPUP ──────────────────────
      S.listItem()
        .title('🧱 Block Campaign Popup')
        .child(S.document().schemaType('blockCampaignPopup').documentId('blockCampaignPopup').title('Block Campaign Popup')),

      S.divider(),

      // ── ABOUT ─────────────────────────────────────
      S.listItem()
        .title('ℹ️ About')
        .child(
          S.list()
            .title('About')
            .items([
              S.listItem().title('Our History Text').child(S.documentTypeList('aboutContent').title('Our History Text')),
              S.listItem().title('Foundation Video & Decks').child(S.documentTypeList('foundationVideo').title('Foundation Video & Decks')),
              S.listItem().title('Our Mission & Values').child(S.documentTypeList('ourMission').title('Our Mission & Values')),
              S.listItem().title('📖 Magazine').child(S.documentTypeList('magazine').title('Magazine')),
              S.listItem().title('Chairmans').child(
                S.documentList().title('Chairmans')
                  .apiVersion('2024-01-01')
                  .filter('_type == "historicalPerson" && type == "chairman"')
              ),
              S.listItem().title('Secretary Managers').child(
                S.documentList().title('Secretary Managers')
                  .apiVersion('2024-01-01')
                  .filter('_type == "historicalPerson" && type == "secretary"')
              ),
              S.listItem().title('Chairmen & Secretary Managers — Narratives').child(
                S.document().schemaType('leadershipNarratives').documentId('leadershipNarratives').title('Chairmen & Secretary Managers — Narratives')
              ),
            ])
        ),

      S.divider(),

      // ── HISTORY ───────────────────────────────────
      S.listItem()
        .title('📜 History')
        .child(
          S.list()
            .title('History')
            .items([
              S.listItem().title('History Page Content').child(S.documentTypeList('historyPage').title('History Page Content')),
            ])
        ),

      S.divider(),

      // ── YEAR 1981 ─────────────────────────────────
      S.listItem()
        .title('🏅 Year 1981 Page')
        .child(S.document().schemaType('year1981Page').documentId('year1981Page').title('Year 1981 Page')),

      S.divider(),

      // ── TEAM ──────────────────────────────────────
      S.listItem()
        .title('👥 Team')
        .child(
          S.list()
            .title('Team')
            .items([
              S.listItem().title('Board of Directors').child(
                S.documentList().title('Board of Directors')
                  .apiVersion('2024-01-01')
                  .filter('_type == "teamMember" && type == "board"')
              ),
              S.listItem().title('Staff').child(
                S.documentList().title('Staff')
                  .apiVersion('2024-01-01')
                  .filter('_type == "teamMember" && type == "staff"')
              ),
            ])
        ),

      S.divider(),

      // ── TRUSTEES ──────────────────────────────────
      S.listItem()
        .title('🏛️ Trustees')
        .child(
          S.list()
            .title('Trustees')
            .items([
              S.listItem().title('Legacy Section Content').child(S.documentTypeList('trusteeLegacy').title('Legacy Section Content')),
              S.listItem().title('Lead Trustee Message').child(S.documentTypeList('trusteeLeader').title('Lead Trustee Message')),
              S.listItem().title('Historical Perspective (Reading + Image)').child(S.documentTypeList('historicalPerspective').title('Historical Perspective')),
              S.listItem().title('Image Gallery').child(S.document().schemaType('trusteeGallery').documentId('trusteeGallery').title('Trustees Image Gallery')),
              S.listItem().title('Current Trustees').child(
                S.documentList().title('Current Trustees')
                  .apiVersion('2024-01-01')
                  .filter('_type == "teamMember" && type == "trustee"')
              ),
              S.listItem().title('Former Trustees').child(S.documentTypeList('formerTrustee').title('Former Trustees')),
            ])
        ),

      S.divider(),

      // ── PROJECTS ──────────────────────────────────
      S.listItem()
        .title('🚧 Projects')
        .child(
          S.list()
            .title('Projects')
            .items([
              S.listItem().title('Active Projects').child(
                S.documentList().title('Active Projects')
                  .apiVersion('2024-01-01')
                  .filter('_type == "project" && status == "active"')
              ),
              S.listItem().title('Completed Projects').child(
                S.documentList().title('Completed Projects')
                  .apiVersion('2024-01-01')
                  .filter('_type == "project" && (status == "completed" || status == "complete")')
              ),
              S.listItem().title('All Projects').child(S.documentTypeList('project').title('All Projects')),
              S.listItem().title('Project Overview Page').child(S.documentTypeList('projectOverview').title('Project Overview Page')),
              S.listItem().title('Project Initiatives (Accordion)').child(S.documentTypeList('projectInitiative').title('Project Initiatives')),
            ])
        ),

      S.divider(),

      // ── NEWS & EVENTS ─────────────────────────────
      S.listItem()
        .title('📰 News & Events')
        .child(
          S.list()
            .title('News & Events')
            .items([
              S.listItem().title('News Articles').child(
                S.documentList().title('News Articles')
                  .apiVersion('2024-01-01')
                  .filter('_type == "newsEvent" && type == "news"')
              ),
              S.listItem().title('Upcoming Events').child(
                S.documentList().title('Upcoming Events')
                  .apiVersion('2024-01-01')
                  .filter('_type == "newsEvent" && type == "upcoming"')
              ),
              S.listItem().title('Announcements').child(
                S.documentList().title('Announcements')
                  .apiVersion('2024-01-01')
                  .filter('_type == "newsEvent" && type == "announcement"')
              ),
              S.listItem().title('All News & Events').child(S.documentTypeList('newsEvent').title('All News & Events')),
            ])
        ),

      S.divider(),

      // ── RESOURCE CENTER ───────────────────────────
      S.listItem()
        .title('📁 Resource Center')
        .child(S.documentTypeList('resourceCategory').title('Resource Categories')),

      S.divider(),

      // ── WORK WITH US ──────────────────────────────
      S.listItem()
        .title('🤝 Work With Us')
        .child(
          S.list()
            .title('Work With Us')
            .items([
              S.listItem().title('Hero & Cards').child(S.documentTypeList('workWithUs').title('Hero & Cards')),
              ...adminOnly(S.listItem().title('Sponsorship Submissions').child(S.documentTypeList('sponsorshipSubmission').title('Sponsorship Submissions'))),
            ])
        ),

      S.divider(),

      // ── ENDOWMENTS ────────────────────────────────
      S.listItem()
        .title('🎓 Endowments')
        .child(
          S.list()
            .title('Endowments')
            .items([
              S.listItem().title('Page Content').child(S.documentTypeList('endowment').title('Page Content')),
              ...adminOnly(S.listItem().title('Endowment Submissions').child(S.documentTypeList('endowmentSubmission').title('Endowment Submissions'))),
            ])
        ),

      S.divider(),

      // ── PLEDGE ────────────────────────────────────
      S.listItem()
        .title('🤲 Pledge')
        .child(
          S.list()
            .title('Pledge')
            .items([
              S.listItem().title('Pledge Project').child(S.documentTypeList('endowmentproject').title('Pledge Project')),
              ...adminOnly(S.listItem().title('Pledge Submissions').child(S.documentTypeList('pledgeSubmission').title('Pledge Submissions'))),
            ])
        ),

      S.divider(),

      // ── COMMUNITY ─────────────────────────────────
      S.listItem()
        .title('🤗 Community')
        .child(
          S.list()
            .title('Community')
            .items([
              S.listItem().title('Join the Community Page').child(
                S.document().schemaType('communityPage').documentId('communityPage').title('Join the Community Page')
              ),
              ...adminOnly(S.listItem().title('Community Sign-ups').child(
                S.documentTypeList('communitySignup').title('Community Sign-ups').defaultOrdering([{ field: 'submittedAt', direction: 'desc' }])
              )),
            ])
        ),

      S.divider(),

      // ── CONTACT ───────────────────────────────────
      S.listItem()
        .title('📬 Contact')
        .child(
          S.list()
            .title('Contact')
            .items([
              S.listItem().title('Contact Settings').child(S.documentTypeList('contactSettings').title('Contact Settings')),
              ...adminOnly(S.listItem().title('Contact Submissions').child(S.documentTypeList('contactSubmission').title('Contact Submissions'))),
            ])
        ),

      S.divider(),

      // ── DONATIONS ─────────────────────────────────
      S.listItem()
        .title('💰 Donations')
        .child(
          S.list()
            .title('Donations')
            .items([
              S.listItem().title('Donate Page Hero').child(
                S.document().schemaType('donateHero').documentId('donateHero').title('Donate Page Hero')
              ),
              // Brick-campaign gifts are listed under Brick Campaigns instead.
              ...adminOnly(S.listItem().title('Donation Records').child(
                S.documentList().title('Donation Records').apiVersion('2024-01-01')
                  .filter(`_type == "donation" && !(${IS_BRICK})`)
                  .defaultOrdering([{ field: 'processedAt', direction: 'desc' }])
              )),
            ])
        ),

      S.divider(),

      // ── BRICK CAMPAIGNS (donor records) ──────────
      ...adminOnly(
        S.listItem()
          .title('🧱 Brick Campaigns')
          .child(() => campaignFolders(S, context)),
        S.divider(),
      ),

      // ── SETTINGS ──────────────────────────────────
      S.listItem()
        .title('⚙️ Settings')
        .child(
          S.list()
            .title('Settings')
            .items([
              ...adminOnly(
                S.listItem().title('👥 Users & Roles').child(S.component(UsersRolesPane).id('users-roles').title('Users & Roles')),
                S.divider(),
                S.listItem().title('✉️ Site Email').child(
                  S.document().schemaType('donationEmailSettings').documentId('donationEmailSettings').title('Site Email')
                ),
              ),
              S.listItem().title('Legal Pages (Privacy, Refund, Terms)').child(S.documentTypeList('legalPage').title('Legal Pages')),
              S.listItem().title('Testimonials').child(S.documentTypeList('testimonial').title('Testimonials')),
              S.listItem().title('Site Statistics').child(S.documentTypeList('siteStats').title('Site Statistics')),
              S.listItem().title('🌍 Traffic by Location').child(S.component(TrafficPane).id('traffic-by-location').title('Traffic by Location')),
              ...adminOnly(S.listItem().title('🩺 Health Check Runs').child(S.documentTypeList('healthCheck').title('Health Check Runs').defaultOrdering([{ field: 'runAt', direction: 'desc' }]))),
            ])
        ),
    ])
}
