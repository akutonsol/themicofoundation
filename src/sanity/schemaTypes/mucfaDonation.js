import { defineType } from 'sanity'

// A brick donation received by MUCFA on their own website, recorded here by hand
// or imported from an Excel / CSV file (see the "Mucfa Import" tool). It uses the
// same field names as a website donation (amount, blockCount, engravingName,
// wallApproved, processedAt, status, project) so the campaign totals and the
// Wall of Honour count it together with The Mico Foundation's own donations.
export default defineType({
  name: 'mucfaDonation',
  title: 'Mucfa Donation',
  type: 'document',
  fieldsets: [
    { name: 'wall', title: '🧱 Wall of Honour', options: { columns: 2 } },
    { name: 'contact', title: 'Contact (optional, never shown publicly)', options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    {
      name: 'project',
      title: 'Brick Campaign',
      type: 'reference',
      to: [{ type: 'project' }],
      weak: true,
      options: { filter: 'blockCampaign.enabled == true' },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'donorName',
      title: 'Donor Name',
      type: 'string',
      validation: (Rule) => Rule.required().min(2),
    },
    {
      name: 'amount',
      title: 'Amount (USD)',
      type: 'number',
      description: 'The total amount this donor gave.',
      validation: (Rule) => Rule.required().min(0),
    },
    {
      name: 'blockCount',
      title: 'Number of Bricks',
      type: 'number',
      validation: (Rule) => Rule.required().integer().min(1).max(10000),
    },
    {
      name: 'processedAt',
      title: 'Date Received',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      options: { dateFormat: 'MMMM D, YYYY', timeFormat: 'h:mm A', timeStep: 1 },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'engravingName',
      title: 'Name Engraved on the Wall',
      type: 'string',
      fieldset: 'wall',
      description: 'Exactly as it should appear. Leave blank to use the donor name.',
    },
    {
      name: 'wallAnonymous',
      title: 'Donor Chose Anonymous',
      type: 'boolean',
      fieldset: 'wall',
      initialValue: false,
      description: 'ON: the wall shows "Anonymous" instead of the name.',
    },
    {
      name: 'wallApproved',
      title: 'Show on the Wall of Honour',
      type: 'boolean',
      fieldset: 'wall',
      initialValue: true,
    },
    { name: 'email', title: 'Email', type: 'string', fieldset: 'contact' },
    { name: 'phone', title: 'Phone', type: 'string', fieldset: 'contact' },
    {
      name: 'reference',
      title: 'Receipt / Reference Number (optional)',
      type: 'string',
      description: 'Your own reference for this gift (receipt or transaction number). Helps avoid entering the same gift twice.',
    },
    { name: 'notes', title: 'Notes (internal)', type: 'text', rows: 2 },
    // System fields: lets the totals treat these gifts as paid. Not for editing.
    { name: 'status', title: 'Status', type: 'string', initialValue: 'completed', hidden: true },
    { name: 'source', title: 'How it was added', type: 'string', readOnly: true, initialValue: 'manual' },
    { name: 'importBatch', title: 'Import batch', type: 'string', readOnly: true, hidden: ({ value }) => !value },
  ],
  preview: {
    select: { name: 'donorName', amount: 'amount', blocks: 'blockCount', date: 'processedAt', wall: 'wallApproved' },
    prepare({ name, amount, blocks, date, wall }) {
      const d = date
        ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Jamaica' })
        : '—'
      return {
        title: `${name || 'Unknown'} — $${typeof amount === 'number' ? amount.toFixed(2) : '0.00'}`,
        subtitle: `${d} · 🧱 ${blocks || 0} brick${blocks === 1 ? '' : 's'} ${wall === false ? '(not on wall)' : '(on wall)'}`,
      }
    },
  },
  orderings: [
    { title: 'Date (Newest)', name: 'dateDesc', by: [{ field: 'processedAt', direction: 'desc' }] },
    { title: 'Amount (Highest)', name: 'amountDesc', by: [{ field: 'amount', direction: 'desc' }] },
  ],
})
