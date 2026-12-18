
/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `/app/studio/[[...tool]]/page.jsx` route
 */
'use client'

import {visionTool} from '@sanity/vision'
import {defineConfig, buildLegacyTheme, createAuthStore} from 'sanity'
import {structureTool} from 'sanity/structure'
import {apiVersion, dataset, projectId} from './src/sanity/env'
import {schema} from './src/sanity/schemaTypes'
import {structure} from './src/sanity/lib/structure'
import {smartPasteInput} from './src/sanity/components/smartPasteInput'
import {privateMucfaPublish} from './src/sanity/components/privateMucfaPublish'
import {ADMIN_ONLY_TYPES, isAdmin} from './src/sanity/lib/roles'
import {withMicoLogin} from './src/sanity/components/MicoLoginScreen'

// Foundation navy and gold in the Studio.
const theme = buildLegacyTheme({
  '--black': '#0B1B36',
  '--white': '#ffffff',
  '--brand-primary': '#B8860B',
  '--default-button-primary-color': '#B8860B',
  '--focus-color': '#F3AF19',
  '--main-navigation-color': '#0B1B36',
  '--main-navigation-color--inverted': '#ffffff',
})

function StudioIcon() {
  return (
    <img
      src="/images/brand/mico-m-icon.png"
      alt=""
      style={{display: 'block', width: '100%', height: '100%', borderRadius: 4}}
    />
  )
}

// Templates (the "+ Create" menu) for documents only Administrators work with.
const adminOnlyTemplate = (id) => ADMIN_ONLY_TYPES.includes(id) || id === 'mucfa-donation-for-campaign'

// Same sign-in as Sanity's default, with a Mico Foundation note above the sign-in options.
const baseAuth = createAuthStore({projectId, dataset})
const auth = {...baseAuth, LoginComponent: withMicoLogin(baseAuth.LoginComponent)}

export default defineConfig({
  basePath: '/studio',
  title: 'Mico Foundation CMS',
  subtitle: 'Staff sign-in',
  auth,
  icon: StudioIcon,
  theme,
  projectId,
  dataset,
  schema,
  form: {
    components: {
      // Reflow hard-wrapped text on paste for all multi-line `text` fields.
      input: smartPasteInput,
    },
  },
  document: {
    actions: (prev, {schemaType, currentUser}) => {
      // Editors and Viewers get no buttons (publish, delete, ...) on donor records,
      // form submissions or site settings. They are hidden from their menus too.
      if (ADMIN_ONLY_TYPES.includes(schemaType) && !isAdmin(currentUser)) return []
      // Mucfa gifts hold donor emails/phones: always publish them under a private id.
      return schemaType === 'mucfaDonation'
        ? prev.map((action) => (action.action === 'publish' ? privateMucfaPublish(action) : action))
        : prev
    },
    newDocumentOptions: (prev, {currentUser}) =>
      isAdmin(currentUser) ? prev : prev.filter((item) => !adminOnlyTemplate(item.templateId)),
  },
  plugins: [
    structureTool({structure}),
    visionTool({defaultApiVersion: apiVersion}),
  ],
})