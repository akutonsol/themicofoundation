export default {
  name: 'donationEmailSettings',
  title: 'Site Email',
  type: 'document',
  fields: [
    {
      name: 'contactEmail',
      title: 'Site email',
      type: 'string',
      description: 'The one email shown everywhere on the website: footer, FAQ, contact page (unless Contact Settings has its own), donate form, announcements and legal pages. Also used in thank-you emails and on receipts, and replies to the thank-you email go here. Leave empty to use donations@themicofoundation.org.',
      validation: (Rule) => Rule.email(),
    },
  ],
  preview: { prepare: () => ({ title: 'Site Email' }) },
}
