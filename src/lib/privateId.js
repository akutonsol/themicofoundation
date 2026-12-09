// Records holding personal information must never be publicly readable.
//
// The Sanity dataset is public (the website reads its content without logging
// in), but Sanity only serves documents whose _id contains a "." to logged-in
// users or requests with a token. So every personal record gets a "private." id.
// https://www.sanity.io/docs/content-lake/ids
//
// Anything new that stores names, emails, phones or addresses must use this.

import { randomUUID } from 'crypto'

export function privateId(type) {
  return `private.${type}-${randomUUID()}`
}
