export type RateLimitResult =
  { allowed: true } | { allowed: false; retryAfterSeconds: number }

type Entry = { count: number; resetAt: number }

export function createRateLimiter({
  max,
  windowMs,
}: {
  max: number
  windowMs: number
}) {
  const entries = new Map<string, Entry>()

  return {
    consume(key: string): RateLimitResult {
      const now = Date.now()
      const entry = entries.get(key)

      if (!entry || now >= entry.resetAt) {
        entries.set(key, { count: 1, resetAt: now + windowMs })
        return { allowed: true }
      }

      if (entry.count >= max) {
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
        }
      }

      entry.count += 1
      return { allowed: true }
    },

    reset(key: string) {
      entries.delete(key)
    },
  }
}

export const PASSWORD_VERIFY_MAX_ATTEMPTS = 5
export const PASSWORD_VERIFY_WINDOW_MS = 15 * 60 * 1000

export const UPLOAD_REQUEST_MAX = 100
export const UPLOAD_REQUEST_WINDOW_MS = 10 * 60 * 1000

const globalForLimiters = globalThis as unknown as {
  passwordVerifyLimiter?: ReturnType<typeof createRateLimiter>
  uploadRequestLimiter?: ReturnType<typeof createRateLimiter>
}

export const passwordVerifyLimiter =
  (globalForLimiters.passwordVerifyLimiter ??= createRateLimiter({
    max: PASSWORD_VERIFY_MAX_ATTEMPTS,
    windowMs: PASSWORD_VERIFY_WINDOW_MS,
  }))

export const uploadRequestLimiter = (globalForLimiters.uploadRequestLimiter ??=
  createRateLimiter({
    max: UPLOAD_REQUEST_MAX,
    windowMs: UPLOAD_REQUEST_WINDOW_MS,
  }))
