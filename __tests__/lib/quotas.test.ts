import { assertUnderQuota, getUserQuotas, parseQuota } from "@/lib/quotas"

const ITEMS = "MAX_ITEMS_PER_USER"
const CATEGORIES = "MAX_CATEGORIES_PER_USER"

let warn: jest.SpyInstance

beforeEach(() => {
  delete process.env[ITEMS]
  delete process.env[CATEGORIES]
  warn = jest.spyOn(console, "warn").mockImplementation(() => {})
})

afterEach(() => {
  delete process.env[ITEMS]
  delete process.env[CATEGORIES]
  jest.restoreAllMocks()
})

describe("parseQuota", () => {
  it.each([undefined, "", "   ", "\t"])(
    "uses the default when the value is %j",
    (raw) => {
      expect(parseQuota("X", raw, 50)).toBe(50)
      expect(warn).not.toHaveBeenCalled()
    }
  )

  it.each([
    ["1", 1],
    ["50", 50],
    [" 50 ", 50],
    ["007", 7],
    ["100000", 100000],
  ])("reads %j as %i", (raw, expected) => {
    expect(parseQuota("X", raw, 50)).toBe(expected)
  })

  it.each(["0", " 0 ", "00"])("reads %j as unlimited", (raw) => {
    expect(parseQuota("X", raw, 50)).toBeNull()
    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    "abc",
    "unlimited",
    "-5",
    "+5",
    "1.5",
    "1e3",
    "5 items",
    "NaN",
    "Infinity",
    "9999999999999999999999",
  ])("falls back to the default for %j and says so", (raw) => {
    expect(parseQuota("X", raw, 50)).toBe(50)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain("X must be a whole number")
    expect(warn.mock.calls[0][0]).toContain(`"${raw}"`)
    expect(warn.mock.calls[0][0]).toContain("Using 50")
  })

  it("warns once for the same bad value", () => {
    parseQuota("ONCE", "nope", 5)
    parseQuota("ONCE", "nope", 5)
    parseQuota("ONCE", "nope", 5)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it("warns again for a different value or a different setting", () => {
    parseQuota("AGAIN", "nope", 5)
    parseQuota("AGAIN", "still nope", 5)
    parseQuota("AGAIN_B", "nope", 5)
    expect(warn).toHaveBeenCalledTimes(3)
  })
})

describe("getUserQuotas", () => {
  it("defaults to 1000 items and 100 categories", async () => {
    expect(await getUserQuotas("user-1")).toEqual({
      items: 1000,
      categories: 100,
    })
  })

  it("lets the environment override the item limit alone", async () => {
    process.env[ITEMS] = "250"
    expect(await getUserQuotas("user-1")).toEqual({
      items: 250,
      categories: 100,
    })
  })

  it("lets the environment override the category limit alone", async () => {
    process.env[CATEGORIES] = "12"
    expect(await getUserQuotas("user-1")).toEqual({
      items: 1000,
      categories: 12,
    })
  })

  it("treats 0 as unlimited, independently for each setting", async () => {
    process.env[ITEMS] = "0"
    expect(await getUserQuotas("user-1")).toEqual({
      items: null,
      categories: 100,
    })
    process.env[CATEGORIES] = "0"
    expect(await getUserQuotas("user-1")).toEqual({
      items: null,
      categories: null,
    })
  })

  it("treats a blank value as unset, never as unlimited", async () => {
    process.env[ITEMS] = ""
    process.env[CATEGORIES] = "  "
    expect(await getUserQuotas("user-1")).toEqual({
      items: 1000,
      categories: 100,
    })
  })

  it("ignores a value that is not a whole number", async () => {
    process.env[ITEMS] = "lots"
    expect((await getUserQuotas("user-1")).items).toBe(1000)
  })

  it("gives every user the same limits for now", async () => {
    process.env[ITEMS] = "5"
    expect(await getUserQuotas("user-1")).toEqual(await getUserQuotas("user-2"))
  })

  it("reads the environment each time it is asked", async () => {
    process.env[ITEMS] = "5"
    expect((await getUserQuotas("user-1")).items).toBe(5)
    process.env[ITEMS] = "6"
    expect((await getUserQuotas("user-1")).items).toBe(6)
  })
})

describe("assertUnderQuota", () => {
  const count = (n: number) => jest.fn(async () => n)

  it("passes while the user is under the limit", async () => {
    process.env[ITEMS] = "3"
    await expect(
      assertUnderQuota("u", "items", count(2))
    ).resolves.toBeUndefined()
  })

  it("throws once the user is at the limit", async () => {
    process.env[ITEMS] = "3"
    await expect(assertUnderQuota("u", "items", count(3))).rejects.toThrow(
      "You have reached the limit of 3 items"
    )
  })

  it("throws when the user is already over the limit", async () => {
    process.env[ITEMS] = "3"
    await expect(assertUnderQuota("u", "items", count(10))).rejects.toThrow(
      "You have reached the limit of 3 items"
    )
  })

  it("names the category limit in its message", async () => {
    process.env[CATEGORIES] = "2"
    await expect(assertUnderQuota("u", "categories", count(2))).rejects.toThrow(
      "You have reached the limit of 2 categories"
    )
  })

  it("checks the limit that matches the name it is given", async () => {
    process.env[ITEMS] = "1"
    process.env[CATEGORIES] = "50"
    await expect(
      assertUnderQuota("u", "categories", count(10))
    ).resolves.toBeUndefined()
  })

  it("does not even count when the limit is unlimited", async () => {
    process.env[ITEMS] = "0"
    const counter = count(1_000_000)
    await expect(
      assertUnderQuota("u", "items", counter)
    ).resolves.toBeUndefined()
    expect(counter).not.toHaveBeenCalled()
  })

  it("counts once when there is a limit", async () => {
    const counter = count(0)
    await assertUnderQuota("u", "items", counter)
    expect(counter).toHaveBeenCalledTimes(1)
  })

  it("uses the default limit when nothing is configured", async () => {
    await expect(
      assertUnderQuota("u", "items", count(999))
    ).resolves.toBeUndefined()
    await expect(assertUnderQuota("u", "items", count(1000))).rejects.toThrow(
      "limit of 1000 items"
    )
  })
})
