'use client'

import { Box, Button, Card, Stack, Text, Heading } from '@sanity/ui'
import { MANAGE_MEMBERS_URL } from '../lib/roles'

const ROLES = [
  ['Administrator', 'Everything, including donations, form submissions, Settings, and adding or removing people.'],
  ['Editor', 'Edits and publishes website content. Donations, form submissions, Site Email and Health Check are hidden.'],
  ['Viewer', 'Can look at website content but cannot change anything. Same sections hidden as for Editors.'],
]

export default function UsersRolesPane() {
  return (
    <Box padding={4} style={{ maxWidth: 640 }}>
      <Stack space={5}>
        <Heading size={2}>Users &amp; Roles</Heading>

        <Text size={2} muted>
          People are invited and given a role on Sanity&apos;s website. Open it below, go to
          Members, and use Invite members. To change someone&apos;s role, pick a new one next
          to their name.
        </Text>

        <Button
          as="a"
          href={MANAGE_MEMBERS_URL}
          target="_blank"
          rel="noopener noreferrer"
          tone="primary"
          text="Open Members on sanity.io"
        />

        <Stack space={3}>
          {ROLES.map(([name, what]) => (
            <Card key={name} padding={3} radius={2} border>
              <Stack space={2}>
                <Text size={2} weight="semibold">{name}</Text>
                <Text size={1} muted>{what}</Text>
              </Stack>
            </Card>
          ))}
        </Stack>

        <Card padding={3} radius={2} tone="caution" border>
          <Text size={1}>
            Hidden sections are only hidden from view. Anyone you give access to can still
            reach donor names and contact details through Sanity&apos;s data tools, so only invite
            people trusted with that information.
          </Text>
        </Card>
      </Stack>
    </Box>
  )
}
