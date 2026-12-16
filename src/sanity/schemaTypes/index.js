import hero from './hero'
import mission from './mission'
import anniversaryPopup from './anniversaryPopup'
import blockCampaignPopup from './blockCampaignPopup'
import trustedBy from './trustedBy'
import legacyImpact from './legacyImpact'
import project from './project'
import communityImpact from './communityImpact'
import teamMessage from './teamMessage'
import messagesSection from './messagesSection'
import donation from './donation'
import mucfaDonation from './mucfaDonation'
import legalPage from './legalPage'
import peopleImpact from './peopleImpact'
import newsEvent from './newsEvent'
import publication from './publication'
import faq from './faq'
import testimonial from './testimonial'
import newsletterSubscriber from './newsletterSubscriber'
import teamMember from './teamMember'
import formerTrustee from './formerTrustee'
import trusteeLegacy from './trusteeLegacy'
import trusteeLeader from './trusteeLeader'
import about from './about'
import aboutContent from './aboutContent'
import siteStats from './siteStats'
import foundationVideo from './foundationVideo'
import ourMission from './ourMission'
import resourceCategory from './resourceCategory'
import workWithUs from './workWithUs'
import sponsorshipSubmission from './sponsorshipSubmission'
import magazine from './magazine'
import historyPage from './historyPage'
import contactSubmission from './contactSubmission'
import contactSettings from './contactSettings'
import donationEmailSettings from './donationEmailSettings'
import endowment from './endowment'
import endowmentSubmission from './endowmentSubmission'
import pledgeSubmission from './pledgeSubmission'
import endowmentproject from './endowmentproject'
import projectInitiative from './projectInitiative'
import historicalPerspective from './historicalPerspective'
import projectOverview from './projectOverview'
import healthCheck from './healthCheck'
import year1981Page from './year1981Page'
import leadershipNarratives from './leadershipNarratives'
import donateHero from './donateHero'
import trusteeGallery from './trusteeGallery'
import communityPage from './communityPage'
import communitySignup from './communitySignup'

export const schema = {
  types: [
    legalPage,
    hero,
    trustedBy,
    legacyImpact,
    project,
    communityImpact,
    teamMessage,
    messagesSection,
    donation,
    mucfaDonation,
    peopleImpact,
    newsEvent,
    publication,
    faq,
    testimonial,
    newsletterSubscriber,
     teamMember,
     formerTrustee,
     trusteeLegacy,
     trusteeLeader,
     about,
     aboutContent,
     siteStats,
     foundationVideo,
     mission,
     anniversaryPopup,
     blockCampaignPopup,
     ourMission,
     resourceCategory,
     workWithUs,
     sponsorshipSubmission,
     magazine,
     historyPage,
     contactSubmission,
     contactSettings,
     donationEmailSettings,
     endowment,
     endowmentSubmission,
     pledgeSubmission,
     endowmentproject,
     projectInitiative,
     historicalPerspective,
     projectOverview,
     healthCheck,
     year1981Page,
     leadershipNarratives,
     donateHero,
     trusteeGallery,
     communityPage,
     communitySignup
  ],
  // Lets "Add a Mucfa donation" inside a campaign folder start with that campaign selected.
  templates: (prev) => [
    ...prev.filter((t) => t.schemaType !== 'mucfaDonation'),
    {
      id: 'mucfa-donation-for-campaign',
      title: 'Mucfa Donation',
      schemaType: 'mucfaDonation',
      parameters: [{ name: 'projectId', type: 'string' }],
      value: ({ projectId }) => ({
        project: { _type: 'reference', _ref: projectId, _weak: true },
        status: 'completed',
        source: 'manual',
        wallApproved: true,
        wallAnonymous: false,
        processedAt: new Date().toISOString(),
      }),
    },
  ],
}