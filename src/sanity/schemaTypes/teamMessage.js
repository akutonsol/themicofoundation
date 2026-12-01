import { defineType } from 'sanity'
import { approvedField, approvalStatusPrefix } from '../lib/workflowFields'

export default defineType({
  name: 'teamMessage',
  title: 'Team Message',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Full Name',
      type: 'string',
      description: 'e.g., "Dr. R. Karl James CD."',
      validation: Rule => Rule.required()
    },
    // FIX: added slug field
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'Auto-generated URL identifier. Click Generate.',
      options: {
        source: 'name',
        maxLength: 96
      },
      validation: Rule => Rule.required()
    },
    {
      name: 'role',
      title: 'Role/Position',
      type: 'string',
      description: 'e.g., "Trustee", "Chairman", "Secretary Manager"',
      validation: Rule => Rule.required()
    },
    {
      name: 'photo',
      title: 'Profile Photo',
      type: 'image',
      description: 'Professional headshot photo',
      validation: Rule => Rule.required()
    },
    {
      name: 'fullMessagePhoto',
      title: 'Read Full Message Photo (optional)',
      type: 'image',
      options: { hotspot: true },
      description: 'A different photo shown in the "Read Full Message" slide-up panel. If empty, the Profile Photo is used.',
    },
    {
      name: 'quote',
      title: 'Short Quote',
      type: 'text',
      description: 'Brief message shown in carousel (keep under 1000 characters)',
      validation: Rule => Rule.required().max(1000)
    },
    {
      name: 'fullMessage',
      title: 'Full Message',
      type: 'text',
      description: 'Complete message shown on detail page',
      validation: Rule => Rule.required()
    },
    {
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Order in carousel (0, 1, 2...)',
      validation: Rule => Rule.required().min(0)
    },
    {
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Show this message in the carousel?',
      initialValue: true
    },
    {
      name: 'archived',
      title: 'Archived',
      type: 'boolean',
      description: 'Turn on to archive this message. Archived messages are removed from the main Messages page and only appear on the "Archived" messages page. Click Publish after changing.',
      initialValue: false
    },
    approvedField,
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'role',
      media: 'photo',
      order: 'order',
      approved: 'approved',
      archived: 'archived'
    },
    prepare(selection) {
      const { title, subtitle, media, order, approved, archived } = selection
      return {
        title: `${approvalStatusPrefix(approved)}${archived ? '📦 ' : ''}${title}`,
        subtitle: `${subtitle} • Order: ${order}`,
        media: media
      }
    }
  },
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [
        { field: 'order', direction: 'asc' }
      ]
    }
  ]
})