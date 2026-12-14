import { defineType } from 'sanity'

export default defineType({
  name: 'blockCampaignPopup',
  title: 'Block Campaign Popup',
  type: 'document',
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
    { name: 'eyebrow',    title: 'Eyebrow Text', type: 'string', initialValue: 'The Buxton Brick Campaign' },
    { name: 'heading',    title: 'Heading',      type: 'string', initialValue: 'Put your name on Buxton' },
    { name: 'message',    title: 'Short Message', type: 'text', rows: 3, initialValue: 'Give a brick, help restore a landmark, and have your name engraved on the Wall of Honour.' },
    { name: 'buttonText', title: 'Button Text',  type: 'string', initialValue: 'Donate a Brick' },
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
    select: { enabled: 'enabled', media: 'poster' },
    prepare: ({ enabled, media }) => ({
      title: 'Block Campaign Popup',
      subtitle: enabled === true ? '🟢 Popup is ON' : '🔴 Popup is OFF',
      media,
    }),
  },
})
