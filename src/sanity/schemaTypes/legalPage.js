// Privacy Policy, Refund Policy and Terms & Conditions (/privacy, /refund, /terms).
// One document per page. Each section has a heading and plain text:
// leave a blank line between paragraphs, and start a line with "- " for a bullet point.
export default {
  name: 'legalPage',
  title: 'Legal Page',
  type: 'document',
  fields: [
    {
      name: 'page',
      title: 'Page',
      type: 'string',
      options: { list: [
        { title: 'Privacy Policy (/privacy)', value: 'privacy' },
        { title: 'Refund Policy (/refund)', value: 'refund' },
        { title: 'Terms & Conditions (/terms)', value: 'terms' },
      ] },
      readOnly: ({ document }) => Boolean(document?.page),
      validation: Rule => Rule.required(),
    },
    { name: 'title', title: 'Title', type: 'string', validation: Rule => Rule.required() },
    { name: 'lastUpdated', title: 'Last updated', type: 'date', validation: Rule => Rule.required() },
    { name: 'intro', title: 'Introduction', type: 'text', rows: 4 },
    {
      name: 'sections',
      title: 'Sections',
      type: 'array',
      of: [{
        type: 'object',
        name: 'legalSection',
        fields: [
          { name: 'heading', title: 'Heading', type: 'string', validation: Rule => Rule.required() },
          { name: 'body', title: 'Text', type: 'text', rows: 10,
            description: 'Blank line between paragraphs. Start a line with "- " for a bullet point. Type {email} to show the site email from Settings → Site Email.' },
        ],
        preview: { select: { title: 'heading' } },
      }],
    },
  ],
  preview: { select: { title: 'title', subtitle: 'page' }, prepare: ({ title, subtitle }) => ({ title, subtitle: subtitle ? `/${subtitle}` : '' }) },
}
