import { defineType } from 'sanity'

export default defineType({
  name: 'communitySignup',
  title: 'Community Sign-ups',
  type: 'document',
  fields: [
    { name: 'firstName', title: 'First Name', type: 'string' },
    { name: 'lastName', title: 'Last Name', type: 'string' },
    { name: 'email', title: 'Email', type: 'string' },
    { name: 'phone', title: 'Phone', type: 'string' },
    { name: 'memberType', title: 'Member Type', type: 'string' },
    { name: 'submittedAt', title: 'Submitted At', type: 'datetime', readOnly: true },
  ],
  preview: {
    select: { first: 'firstName', last: 'lastName', type: 'memberType', email: 'email' },
    prepare: ({ first, last, type, email }) => ({
      title: [first, last].filter(Boolean).join(' ') || email || 'Sign-up',
      subtitle: [type, email].filter(Boolean).join(' · '),
    }),
  },
  orderings: [
    { title: 'Newest First', name: 'submittedAtDesc', by: [{ field: 'submittedAt', direction: 'desc' }] },
  ],
})
