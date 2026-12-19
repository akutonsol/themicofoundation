import { createFailureLimiter } from './failureLimit'

// One shared counter for every route that checks the control center passcode, so guesses
// against /api/health count the same as guesses against /api/controlcenter/verify.
export const limiter = createFailureLimiter()
