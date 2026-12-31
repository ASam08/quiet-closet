import {
  PASSWORD_VERIFY_MAX_ATTEMPTS,
  PASSWORD_VERIFY_WINDOW_MS,
  UPLOAD_REQUEST_MAX,
  UPLOAD_REQUEST_WINDOW_MS,
  createRateLimiter,
  passwordVerifyLimiter,
  uploadRequestLimiter,
} from "@/lib/rate-limit"

const WINDOW = 60_000

describe("createRateLimiter", () => {
  let now: number
  let limiter: ReturnType<typeof createRateLimiter>

  beforeEach(() => {
    now = 1_000_000
    jest.spyOn(Date, "now").mockImplementation(() => now)
    limiter = createRateLimiter({ max: 3, windowMs: WINDOW })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("allows up to the maximum number of calls", () => {
    expect(limiter.consume("a")).toEqual({ allowed: true })
    expect(limiter.consume("a")).toEqual({ allowed: true })
    expect(limiter.consume("a")).toEqual({ allowed: true })
  })

  it("blocks the call after the maximum and says how long to wait", () => {
    for (let i = 0; i < 3; i++) limiter.consume("a")
    expect(limiter.consume("a")).toEqual({
      allowed: false,
      retryAfterSeconds: 60,
    })
  })

  it("counts down the time left in the window", () => {
    for (let i = 0; i < 3; i++) limiter.consume("a")
    now += 45_000
    expect(limiter.consume("a")).toEqual({
      allowed: false,
      retryAfterSeconds: 15,
    })
  })

  it("rounds the wait up to a whole second", () => {
    for (let i = 0; i < 3; i++) limiter.consume("a")
    now += 59_001
    expect(limiter.consume("a")).toEqual({
      allowed: false,
      retryAfterSeconds: 1,
    })
  })

  it("does not extend the window when calls are blocked", () => {
    for (let i = 0; i < 3; i++) limiter.consume("a")
    now += 30_000
    limiter.consume("a")
    limiter.consume("a")
    now += 30_000
    expect(limiter.consume("a")).toEqual({ allowed: true })
  })

  it("allows calls again as soon as the window has passed", () => {
    for (let i = 0; i < 3; i++) limiter.consume("a")
    now += WINDOW - 1
    expect(limiter.consume("a").allowed).toBe(false)
    now += 1
    expect(limiter.consume("a")).toEqual({ allowed: true })
  })

  it("starts a fresh window after expiry", () => {
    for (let i = 0; i < 3; i++) limiter.consume("a")
    now += WINDOW
    limiter.consume("a")
    limiter.consume("a")
    expect(limiter.consume("a")).toEqual({ allowed: true })
    expect(limiter.consume("a").allowed).toBe(false)
  })

  it("tracks each key separately", () => {
    for (let i = 0; i < 4; i++) limiter.consume("a")
    expect(limiter.consume("b")).toEqual({ allowed: true })
  })

  it("forgets a key when it is reset", () => {
    for (let i = 0; i < 3; i++) limiter.consume("a")
    limiter.reset("a")
    for (let i = 0; i < 3; i++) {
      expect(limiter.consume("a")).toEqual({ allowed: true })
    }
    expect(limiter.consume("a").allowed).toBe(false)
  })

  it("leaves other keys alone when one is reset", () => {
    for (let i = 0; i < 3; i++) limiter.consume("b")
    limiter.reset("a")
    expect(limiter.consume("b").allowed).toBe(false)
  })

  it("ignores resetting a key it has not seen", () => {
    expect(() => limiter.reset("nobody")).not.toThrow()
  })

  it("keeps separate limiters independent", () => {
    const other = createRateLimiter({ max: 1, windowMs: WINDOW })
    other.consume("a")
    expect(other.consume("a").allowed).toBe(false)
    expect(limiter.consume("a")).toEqual({ allowed: true })
  })
})

describe("passwordVerifyLimiter", () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("allows 5 attempts per 15 minutes", () => {
    expect(PASSWORD_VERIFY_MAX_ATTEMPTS).toBe(5)
    expect(PASSWORD_VERIFY_WINDOW_MS).toBe(15 * 60 * 1000)
  })

  it("enforces those limits", () => {
    const key = "limits-check"
    for (let i = 0; i < PASSWORD_VERIFY_MAX_ATTEMPTS; i++) {
      expect(passwordVerifyLimiter.consume(key).allowed).toBe(true)
    }
    expect(passwordVerifyLimiter.consume(key)).toEqual({
      allowed: false,
      retryAfterSeconds: PASSWORD_VERIFY_WINDOW_MS / 1000,
    })
    passwordVerifyLimiter.reset(key)
  })

  it("keeps its counts when the module is loaded again", () => {
    const key = "reload-check"
    for (let i = 0; i < PASSWORD_VERIFY_MAX_ATTEMPTS; i++) {
      passwordVerifyLimiter.consume(key)
    }
    jest.isolateModules(() => {
      const reloaded = require("@/lib/rate-limit")
      expect(reloaded.passwordVerifyLimiter).toBe(passwordVerifyLimiter)
      expect(reloaded.passwordVerifyLimiter.consume(key).allowed).toBe(false)
    })
    passwordVerifyLimiter.reset(key)
  })
})

describe("uploadRequestLimiter", () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("allows 100 requests per 10 minutes", () => {
    expect(UPLOAD_REQUEST_MAX).toBe(100)
    expect(UPLOAD_REQUEST_WINDOW_MS).toBe(10 * 60 * 1000)
  })

  it("enforces those limits", () => {
    const key = "upload-limits-check"
    for (let i = 0; i < UPLOAD_REQUEST_MAX; i++) {
      expect(uploadRequestLimiter.consume(key).allowed).toBe(true)
    }
    expect(uploadRequestLimiter.consume(key)).toEqual({
      allowed: false,
      retryAfterSeconds: UPLOAD_REQUEST_WINDOW_MS / 1000,
    })
    uploadRequestLimiter.reset(key)
  })

  it("counts separately from the password limiter", () => {
    const key = "separate-check"
    for (let i = 0; i < PASSWORD_VERIFY_MAX_ATTEMPTS; i++) {
      passwordVerifyLimiter.consume(key)
    }
    expect(uploadRequestLimiter.consume(key).allowed).toBe(true)
    passwordVerifyLimiter.reset(key)
    uploadRequestLimiter.reset(key)
  })

  it("keeps its counts when the module is loaded again", () => {
    const key = "upload-reload-check"
    for (let i = 0; i < UPLOAD_REQUEST_MAX; i++) {
      uploadRequestLimiter.consume(key)
    }
    jest.isolateModules(() => {
      const reloaded = require("@/lib/rate-limit")
      expect(reloaded.uploadRequestLimiter).toBe(uploadRequestLimiter)
      expect(reloaded.uploadRequestLimiter.consume(key).allowed).toBe(false)
    })
    uploadRequestLimiter.reset(key)
  })
})
