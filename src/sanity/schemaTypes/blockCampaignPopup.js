import { defineType } from 'sanity'

export default defineType({
  name: 'blockCampaignPopup',
  title: 'Block Campaign Popup',
  type: 'document',
  fieldsets: [{ name: 'videoPlace', title: 'Round video position (optional)', options: { collapsible: true, collapsed: true } }],
  fields: [
    {
      name: 'enabled',
      title: 'Popup — ON / OFF',
      type: 'boolean',
      options: { layout: 'switch' },
      description: 'ON: the popup appears when visitors enter the site. OFF: it is hidden everywhere. Click Publish after changing this.',
      initialValue: false,
    },
    {
      name: 'coverImage',
      title: 'Popup Cover Image (the finished artwork)',
      type: 'image',
      description: 'Your designed popup picture with all its wording (e.g. “Give a Brick for Buxton”). When this is set, the popup shows just this picture, a round explainer video and two buttons; the text fields below are not needed. Landscape 16:9 works best.',
    },
    {
      name: 'video',
      title: 'Explainer Video',
      type: 'file',
      options: { accept: 'video/mp4,video/webm,video/quicktime' },
      description: 'MP4 works on every device. Keep it short and under about 50 MB so it loads quickly.',
    },
    {
      name: 'poster',
      title: 'Video Cover Image (optional)',
      type: 'image',
      options: { hotspot: true },
      description: 'Shown before the video is played. Landscape, 16:9.',
    },
    { name: 'buttonText',  title: 'Main Button Text (optional)', type: 'string', description: 'Leave empty to show “Give your brick”.' },
    { name: 'dismissText', title: '“Close” Link Text (optional)', type: 'string', description: 'Leave empty to show “Maybe later”.' },
    {
      name: 'videoX', title: 'Round video — distance from left (%)', type: 'number', fieldset: 'videoPlace',
      description: 'Default 47. Bigger moves it right.',
    },
    {
      name: 'videoY', title: 'Round video — distance from top (%)', type: 'number', fieldset: 'videoPlace',
      description: 'Default 24. Bigger moves it down.',
    },
    {
      name: 'videoSize', title: 'Round video — size (% of picture width)', type: 'number', fieldset: 'videoPlace',
      description: 'Default 15. Keep it small.',
    },
    { name: 'eyebrow',    title: 'Eyebrow Text (only used without a cover image)', type: 'string' },
    { name: 'heading',    title: 'Heading (only used without a cover image)', type: 'string' },
    { name: 'message',    title: 'Short Message (only used without a cover image)', type: 'text', rows: 3 },
    {
      name: 'campaign',
      title: 'Campaign the button opens (optional)',
      type: 'reference',
      to: [{ type: 'project' }],
      options: { filter: 'blockCampaign.enabled == true' },
      description: 'Leave empty to use the project that has the block campaign switched on. The button opens that campaign’s donation section.',
    },
  ],
  preview: {
    select: { enabled: 'enabled', media: 'coverImage' },
    prepare: ({ enabled, media }) => ({
      title: 'Block Campaign Popup',
      subtitle: enabled === true ? '🟢 Popup is ON' : '🔴 Popup is OFF',
      media,
    }),
  },
})
