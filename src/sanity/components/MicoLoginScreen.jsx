import {Card, Stack, Text} from '@sanity/ui'

// Wraps Sanity's own "Choose login provider" screen with a short note for Foundation staff.
// The sign-in itself (and the email / password page) is still run by Sanity.
export function withMicoLogin(DefaultLogin) {
  return function MicoLoginScreen(props) {
    return (
      <Stack space={4}>
        <Card padding={3} radius={2} style={{background: '#0B1B36', borderLeft: '4px solid #F3AF19'}}>
          <Stack space={3}>
            <Text size={2} weight="semibold" style={{color: '#F3AF19'}}>
              Mico Foundation staff sign-in
            </Text>
            <Text size={1} style={{color: '#ffffff'}}>
              Sign in to manage the website. Choose a sign-in option below. If you use email and
              password, you will be taken to Sanity&rsquo;s secure sign-in page and brought straight back
              here. Need access? Ask a Foundation Administrator to invite you.
            </Text>
          </Stack>
        </Card>
        <DefaultLogin {...props} />
      </Stack>
    )
  }
}
