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
    {
      name: 'taxId',
      title: 'Tax / charity registration number',
      type: 'string',
      description: 'Printed on donation receipts as "Our Tax ID". Leave empty to leave it off the receipt.',
      validation: (Rule) => Rule.max(40),
    },
  ],
  preview: { prepare: () => ({ title: 'Site Email' }) },
}
