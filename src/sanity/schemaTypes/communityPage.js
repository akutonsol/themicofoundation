import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'communityPage',
  title: 'Join the Community Page',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', initialValue: 'Join The Mico Community' }),
    defineField({ name: 'tagline', title: 'Tagline', type: 'string', initialValue: 'Connect • Support • Transform' }),
    defineField({
      name: 'introPoints',
      title: 'Intro Points',
      type: 'array',
      description: 'Short paragraphs shown in the box above the form.',
      of: [{ type: 'text', rows: 3 }],
      initialValue: [
        'Join the Mico Community to stay connected with The Mico Foundation, receive updates, and support the work of the Foundation. Anyone can join!',
        'Past students and alumni can let us know how they are connected to Mico so we can keep them informed about reunions, events, and ways to give back.',
      ],
    }),
    defineField({
      name: 'memberTypes',
      title: '"I am a…" Dropdown Options',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Options shown in the dropdown. Drag to reorder, add or remove items.',
      initialValue: ['Past Student', 'Alumni', 'Other'],
    }),
    defineField({ name: 'buttonText', title: 'Submit Button Text', type: 'string', initialValue: 'Join the Community' }),
    defineField({
      name: 'successMessage',
      title: 'Thank-you Message',
      type: 'text',
      rows: 2,
      initialValue: 'Welcome to the Mico Community! We will keep you updated on news, events and ways to get involved.',
    }),
    defineField({
      name: 'backgroundImage',
      title: 'Background Image',
      type: 'image',
      options: { hotspot: true },
      description: 'Full-page photo behind the form. Wide landscape images work best.',
    }),
  ],
  preview: { prepare: () => ({ title: 'Join the Community Page' }) },
})
