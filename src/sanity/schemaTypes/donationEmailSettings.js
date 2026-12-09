export default {
  name: 'donationEmailSettings',
  title: 'Donation Email Settings',
  type: 'document',
  fields: [
    {
      name: 'contactEmail',
      title: 'Donor contact email',
      type: 'string',
      description: 'Shown to donors in the thank-you email and on receipts. Replies to the thank-you email go here. Leave empty to use donations@themicofoundation.org.',
      validation: (Rule) => Rule.email(),
    },
  ],
  preview: { prepare: () => ({ title: 'Donation Email Settings' }) },
}
