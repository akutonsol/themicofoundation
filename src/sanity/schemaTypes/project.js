import { defineType } from 'sanity'
import { approvedField, approvalStatusPrefix } from '../lib/workflowFields'

export default defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Project Title',
      type: 'string',
      validation: Rule => Rule.required()
    },
    {
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      description: 'URL-friendly identifier (e.g., "buxton-college")',
      options: {
        source: 'title',
        maxLength: 96,
        slugify: input => input
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^\w\-]+/g, '')
          .replace(/\-\-+/g, '-')
          .replace(/^-+/, '')
          .replace(/-+$/, '')
      },
      validation: Rule => Rule.required()
    },
    {
      name: 'label',
      title: 'Project Label',
      type: 'string',
      description: 'e.g., "Active Project" or "Complete Project"',
      validation: Rule => Rule.required()
    },
    {
      name: 'status',
      title: 'Project Status',
      type: 'string',
      options: {
        list: [
          { title: 'Active', value: 'active' },
          { title: 'Complete', value: 'complete' }
        ]
      },
      validation: Rule => Rule.required()
    },
    {
      name: 'location',
      title: 'Location',
      type: 'string',
      description: 'e.g., "Jamaica, Buxton"',
      validation: Rule => Rule.required()
    },
    {
      name: 'description',
      title: 'Project Description',
      type: 'text',
      description: 'Short description shown for active projects (cards, sliders).',
      hidden: ({ document }) => document?.status === 'complete'
    },
    {
      name: 'projectStory',
      title: 'Project Story (full — for the "Project Story" section on the detail page)',
      type: 'text',
      rows: 16,
      description: 'The full story shown in the "Project Story" section of the project detail page. Separate paragraphs with a blank line. If empty, the Project Description is used.',
    },
    {
      name: 'completedItems',
      title: 'Completed Items',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Checklist items shown for complete projects',
      hidden: ({ document }) => document?.status === 'active'
    },
    {
      name: 'image',
      title: 'Project Image (default — used everywhere below is left empty)',
      type: 'image',
      options: { hotspot: true },
      description: 'The main photo for this project. Used on the Homepage Slider, the Projects page, and the Project Detail page — unless you upload a specific image for one of those below.',
      validation: Rule => Rule.required()
    },
    {
      name: 'homeSliderImage',
      title: 'Image — Homepage Slider (optional)',
      type: 'image',
      options: { hotspot: true },
      description: 'Upload an image here to use it ONLY on the homepage project slider. Leave empty to use the Project Image above.',
    },
    {
      name: 'projectsPageImage',
      title: 'Image — Projects Page (optional)',
      type: 'image',
      options: { hotspot: true },
      description: 'Upload an image here to use it ONLY on the /projects page. Leave empty to use the Project Image above.',
    },
    {
      name: 'projectDetailImage',
      title: 'Image — Project Detail Page (optional)',
      type: 'image',
      options: { hotspot: true },
      description: 'Upload an image here to use it ONLY on this project\'s detail page (the large hero photo). Leave empty to use the Project Image above.',
    },
    {
      name: 'videoUrl',
      title: 'Project Video — YouTube link (optional)',
      type: 'url',
      description: 'Paste a YouTube link to enable a "Watch Video" button on the project banner. Leave empty for no video.',
    },
    {
      name: 'videoFile',
      title: 'Project Video — Upload a file (optional)',
      type: 'file',
      options: { accept: 'video/*' },
      description: 'Upload a video file (MP4/WebM) to play it directly on the project page. If both this and a YouTube link are set, the uploaded file is used.',
    },
    {
      name: 'targetAmount',
      title: 'Target Amount ($)',
      type: 'number',
      description: 'Total target amount in dollars (e.g., 20000000 for $20M)',
      validation: Rule => Rule.required().min(0)
    },
    {
      name: 'amountDonated',
      title: 'Amount Donated ($)',
      type: 'number',
      description: 'Current amount donated in dollars (e.g., 14000000 for $14M)',
      validation: Rule => Rule.required().min(0)
    },
    {
      name: 'buttonText',
      title: 'Button Text',
      type: 'string',
      description: 'CTA button text',
      validation: Rule => Rule.required()
    },
    {
      name: 'backgroundColor',
      title: 'Background Color',
      type: 'string',
      description: 'Auto-set based on status: Active (#1A1600) or Complete (#051507)',
      readOnly: true,
      hidden: true,
      initialValue: '#1A1600'
    },
    {
      name: 'heroDescription',
      title: 'Hero Description (short line under the title on the detail page)',
      type: 'text',
      rows: 3,
    },
    {
      name: 'showTitle',
      title: 'Show project title text on the detail page',
      type: 'boolean',
      initialValue: true,
      description: 'ON = show the project title as text. OFF = replace the title with a logo image + description below (set the two fields below).',
    },
    {
      name: 'titleLogo',
      title: 'Title Logo (used when "Show project title text" is OFF)',
      type: 'image',
      options: { hotspot: true },
      description: 'Displayed in place of the title text when the title is disabled.',
      hidden: ({ document }) => document?.showTitle !== false,
    },
    {
      name: 'titleLogoDescription',
      title: 'Title Description (shown below the logo, replaces the title)',
      type: 'text',
      rows: 3,
      hidden: ({ document }) => document?.showTitle !== false,
    },
    {
      name: 'pledgeDescription',
      title: 'Pledge Form — Custom description',
      type: 'text',
      rows: 5,
      description: 'Custom text shown for this project on the Pledge form. If empty, the main Project Description is used.',
    },
    {
      name: 'furtherDetailsImage',
      title: 'Further Details — Image (left column of the popup)',
      type: 'image',
      options: { hotspot: true },
      description: 'Optional. When Further Details blocks are added below, a "Further Details" button appears on this project\'s detail page and opens a popup showing this image alongside the blocks.',
    },
    {
      name: 'furtherDetailsBlocks',
      title: 'Further Details — Content Blocks (right column of the popup)',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          { name: 'title', title: 'Title', type: 'string' },
          { name: 'body', title: 'Description', type: 'text', rows: 6 },
        ],
        preview: { select: { title: 'title', subtitle: 'body' } },
      }],
      description: 'Each block has a title and a description. Adding one or more blocks enables the "Further Details" button on this project.',
    },
{
  name: 'gallery',
  title: 'Photo Gallery (additional photos, not tied to a specific page)',
  description: 'Select multiple images at once: click Add item → hold Cmd/Ctrl and select all photos → Upload. To control which image shows on the Homepage Slider, Projects page, or Project Detail page, use the dedicated image fields near the top of this document instead.',
  type: 'array',
  of: [
    {
      type: 'image',
      options: {
        hotspot: true,
        accept: 'image/*',
        storeOriginalFilename: true,
      },
      fields: [
        {
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          description: 'Optional caption for this photo'
        }
      ]
    }
  ],
  options: {
    layout: 'grid',
  },
},

    {
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Order in carousel (0, 1, 2, 3...)',
      validation: Rule => Rule.required().min(0)
    },

    // ── Block Campaign ──────────────────────────────────────────────────────
    // A time-boxed "donate a block" campaign attached to this project. When
    // enabled, the project gets a campaign page (/campaign/<slug>) where donors
    // choose how many blocks to give, and a Wall of Honour (/campaign/<slug>/wall)
    // where each approved donor's name is engraved on the blocks they gave.
    {
      name: 'blockCampaign',
      title: '🧱 Block Campaign',
      type: 'object',
      description: 'Turn this project into a "donate a block" campaign with its own donation page and a Wall of Honour.',
      options: { collapsible: true, collapsed: false },
      fields: [
        {
          name: 'enabled',
          title: 'Run a block campaign for this project',
          type: 'boolean',
          initialValue: false,
          description: 'ON = the campaign page and Wall of Honour go live at /campaign/<project-slug> and /campaign/<project-slug>/wall.',
        },
        {
          name: 'campaignName',
          title: 'Campaign Name',
          type: 'string',
          description: 'e.g. "Buxton Brick Campaign". Shown on the website and used for this campaign\'s donation records in the CMS.',
          hidden: ({ parent }) => !parent?.enabled,
          validation: Rule => Rule.max(60),
        },
        {
          name: 'startDate',
          title: 'Campaign Start Date',
          type: 'date',
          description: 'Donations open at 12:00 AM (Jamaica time) on this date.',
          hidden: ({ parent }) => !parent?.enabled,
          validation: Rule => Rule.custom((v, ctx) => (ctx.parent?.enabled && !v ? 'Start date is required' : true)),
        },
        {
          name: 'endDate',
          title: 'Campaign End Date',
          type: 'date',
          description: 'Donations close at 11:59 PM (Jamaica time) on this date. The Wall of Honour stays up permanently.',
          hidden: ({ parent }) => !parent?.enabled,
          validation: Rule => Rule.custom((v, ctx) => {
            if (!ctx.parent?.enabled) return true
            if (!v) return 'End date is required'
            if (ctx.parent?.startDate && v < ctx.parent.startDate) return 'End date must be on or after the start date'
            return true
          }),
        },
        {
          name: 'pricePerBlock',
          title: 'Price per Block (USD)',
          type: 'number',
          initialValue: 190,
          hidden: ({ parent }) => !parent?.enabled,
          validation: Rule => Rule.custom((v, ctx) => (ctx.parent?.enabled && !(v > 0) ? 'Enter a price greater than 0' : true)),
        },
        {
          name: 'maxBlocksPerDonation',
          title: 'Most blocks one donor can give at once',
          type: 'number',
          initialValue: 50,
          description: 'Donors wanting more than this can contact the Foundation directly.',
          hidden: ({ parent }) => !parent?.enabled,
          validation: Rule => Rule.min(1).integer(),
        },
        {
          name: 'autoApproveNames',
          title: 'Put names on the wall automatically',
          type: 'boolean',
          initialValue: true,
          description: 'ON: a donor\'s name goes on the Wall of Honour as soon as their payment succeeds. OFF: names wait until an Administrator approves each one. You can hide any single name from its donation record.',
          hidden: ({ parent }) => !parent?.enabled,
        },
        {
          name: 'wallMode',
          title: 'Wall of Honour — Layout',
          type: 'string',
          initialValue: 'auto',
          options: {
            layout: 'radio',
            list: [
              { title: 'Auto-grow — the wall adds a block for every approved donated block (no limit)', value: 'auto' },
              { title: 'Fixed total — show a set number of blocks; empty ones wait to be claimed', value: 'fixed' },
            ],
          },
          hidden: ({ parent }) => !parent?.enabled,
        },
        {
          name: 'totalBlocks',
          title: 'Total Blocks on the Wall',
          type: 'number',
          description: 'e.g. 500. The page shows "312 of 500 blocks claimed" and stops taking donations once every block is claimed.',
          hidden: ({ parent }) => !parent?.enabled || parent?.wallMode !== 'fixed',
          validation: Rule => Rule.custom((v, ctx) => {
            if (!ctx.parent?.enabled || ctx.parent?.wallMode !== 'fixed') return true
            return Number.isInteger(v) && v > 0 ? true : 'Enter the total number of blocks (a whole number above 0)'
          }),
        },
        {
          name: 'blockImage',
          title: 'Block Image',
          type: 'image',
          options: { hotspot: true },
          description: 'The block shown on the donation page. Leave empty to use the built-in engraved stone block design.',
          hidden: ({ parent }) => !parent?.enabled,
        },
        {
          name: 'headline',
          title: 'Campaign Headline',
          type: 'string',
          initialValue: 'Build the Buxton Building, Block by Block',
          hidden: ({ parent }) => !parent?.enabled,
        },
        {
          name: 'subtitle',
          title: 'Campaign Subtext',
          type: 'string',
          description: 'A short line shown directly under the campaign headline, above the intro. Leave empty to show nothing.',
          hidden: ({ parent }) => !parent?.enabled,
          validation: Rule => Rule.max(160),
        },
        {
          name: 'intro',
          title: 'Campaign Intro',
          type: 'text',
          rows: 3,
          initialValue: 'Every block you give helps restore the historic Buxton Building. Your name will be engraved on each block you donate, on our Wall of Honour.',
          hidden: ({ parent }) => !parent?.enabled,
        },
        {
          name: 'buildingStory',
          title: 'What the Blocks Represent',
          type: 'text',
          rows: 6,
          description: 'Explain how each digital block stands for the real Buxton Building. Separate paragraphs with a blank line.',
          hidden: ({ parent }) => !parent?.enabled,
        },
        {
          name: 'seoTitle',
          title: 'Search Result Title',
          type: 'string',
          description: 'Optional. The campaign page title shown in Google and browser tabs. Keep it under 50 characters ("| The Mico Foundation" is added). Leave empty for "Donate a Block | <project name>".',
          hidden: ({ parent }) => !parent?.enabled,
          validation: Rule => Rule.max(60),
        },
        {
          name: 'seoDescription',
          title: 'Search Result Description',
          type: 'text',
          rows: 2,
          description: 'Optional. The short text shown under the title in Google. Aim for 120 to 155 characters. Leave empty to use a standard line with the block price.',
          hidden: ({ parent }) => !parent?.enabled,
          validation: Rule => Rule.max(170),
        },
        {
          name: 'wallTitle',
          title: 'Wall of Honour — Title',
          type: 'string',
          initialValue: 'Buxton Building Wall of Honour',
          hidden: ({ parent }) => !parent?.enabled,
        },
        {
          name: 'wallIntro',
          title: 'Wall of Honour — Intro',
          type: 'text',
          rows: 3,
          initialValue: 'Every name on this wall helped restore the Buxton Building. We honour each donor, block by block.',
          hidden: ({ parent }) => !parent?.enabled,
        },
      ],
    },

    approvedField,
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'label',
      media: 'image',
      status: 'status',
      donated: 'amountDonated',
      target: 'targetAmount',
      slug: 'slug',
      approved: 'approved'
    },
    prepare(selection) {
      const { title, subtitle, media, status, donated, target, slug, approved } = selection
      const percentage = target > 0 ? Math.round((donated / target) * 100) : 0

      // Format currency
      const formatCurrency = (amount) => {
        if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`
        if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`
        return `$${amount}`
      }

      return {
        title: `${approvalStatusPrefix(approved)}${title}`,
        subtitle: `${subtitle} • ${status} • ${percentage}% • /${slug?.current || 'no-slug'}`,
        media: media
      }
    }
  }
})