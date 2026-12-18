// Who sees what in the Studio.
//
// Sanity's own roles (Administrator, Editor, Viewer) are given to people at
// sanity.io/manage. This file only decides which parts of the Studio each
// role is shown: it hides things, it does not secure them. Anyone with
// Studio access can still read these records through Sanity's API.

// Documents holding donor or visitor details, and site-wide settings.
export const ADMIN_ONLY_TYPES = [
  'donation',
  'mucfaDonation',
  'pledgeSubmission',
  'endowmentSubmission',
  'contactSubmission',
  'sponsorshipSubmission',
  'communitySignup',
  'newsletterSubscriber',
  'donationEmailSettings',
  'healthCheck',
]

export const isAdmin = (user) =>
  Array.isArray(user?.roles) && user.roles.some((role) => role?.name === 'administrator')

export const MANAGE_MEMBERS_URL = 'https://www.sanity.io/manage/project/348z9r03/members'
