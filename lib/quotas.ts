export type QuotaName = "items" | "categories"

// null means unlimited
export type Quota = number | null

export type UserQuotas = Record<QuotaName, Quota>

const SETTINGS: Record<QuotaName, { env: string; fallback: number }> = {
  items: { env: "MAX_ITEMS_PER_USER", fallback: 100 },
  categories: { env: "MAX_CATEGORIES_PER_USER", fallback: 10 },
}

const warned = new Set<string>()

export function parseQuota(
  name: string,
  raw: string | undefined,
  fallback: number
): Quota {
  const value = raw?.trim()
  if (!value) return fallback

  if (/^\d+$/.test(value) && Number.isSafeInteger(Number(value))) {
    const limit = Number(value)
    return limit === 0 ? null : limit
  }

  if (!warned.has(`${name}=${value}`)) {
    warned.add(`${name}=${value}`)
    console.warn(
      `${name} must be a whole number (0 for unlimited), got "${value}". Using ${fallback}.`
    )
  }
  return fallback
}

export async function getUserQuotas(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- limits are not per-user yet
  userId: string
): Promise<UserQuotas> {
  const quota = (name: QuotaName) =>
    parseQuota(
      SETTINGS[name].env,
      process.env[SETTINGS[name].env],
      SETTINGS[name].fallback
    )
  return { items: quota("items"), categories: quota("categories") }
}

export async function assertUnderQuota(
  userId: string,
  name: QuotaName,
  countExisting: () => Promise<number>
) {
  const limit = (await getUserQuotas(userId))[name]
  if (limit === null) return
  if ((await countExisting()) >= limit) {
    throw new Error(`You have reached the limit of ${limit} ${name}`)
  }
}
