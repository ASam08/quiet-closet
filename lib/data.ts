"use server"

import { sqlConn } from "@/lib/db"
import * as schema from "@/db/schema"
import { eq, or, isNull, asc } from "drizzle-orm"
import { createDownloadUrl } from "@/lib/s3"
import { retrieveUserId } from "@/lib/actions"
import {
  PasswordVerification,
  QuotaStatus,
  WardrobeItem,
} from "@/lib/definitions"
import { getUserQuotas } from "@/lib/quotas"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { passwordVerifyLimiter } from "@/lib/rate-limit"

export async function verifyUserPassword(
  password: string
): Promise<PasswordVerification> {
  try {
    const userId = await retrieveUserId()

    const limit = passwordVerifyLimiter.consume(userId)
    if (!limit.allowed) {
      return {
        ok: false,
        reason: "rate-limited",
        retryAfterSeconds: limit.retryAfterSeconds,
      }
    }

    await auth.api.verifyPassword({
      body: { password },
      headers: await headers(),
    })
    passwordVerifyLimiter.reset(userId)
    return { ok: true }
  } catch {
    return { ok: false, reason: "incorrect" }
  }
}

export async function retrieveCategories() {
  const userId = await retrieveUserId()
  try {
    const result = await sqlConn
      .select()
      .from(schema.categories)
      .where(
        or(
          eq(schema.categories.userId, userId),
          isNull(schema.categories.userId)
        )
      )
    return result
  } catch (error) {
    console.error("Error retrieving categories:", error)
    throw error
  }
}

export async function retrieveItems(): Promise<WardrobeItem[]> {
  const userId = await retrieveUserId()
  try {
    const rows = await sqlConn.query.items.findMany({
      where: eq(schema.items.userId, userId),
      with: {
        category: true,
        images: { orderBy: [asc(schema.itemImages.position)], limit: 1 },
      },
    })

    return await Promise.all(
      rows.map(async ({ images, ...item }) => ({
        ...item,
        thumbUrl: images[0]
          ? await createDownloadUrl(images[0].thumbKey)
          : null,
        fullUrl: images[0]
          ? await createDownloadUrl(images[0].storageKey)
          : null,
        imageId: images[0]?.id ?? null,
      }))
    )
  } catch (error) {
    console.error("Error retrieving items:", error)
    throw error
  }
}

export async function retrieveQuotaStatus(): Promise<QuotaStatus> {
  const userId = await retrieveUserId()
  try {
    const [limits, items, categories] = await Promise.all([
      getUserQuotas(userId),
      sqlConn.$count(schema.items, eq(schema.items.userId, userId)),
      sqlConn.$count(schema.categories, eq(schema.categories.userId, userId)),
    ])
    return {
      items: { used: items, limit: limits.items },
      categories: { used: categories, limit: limits.categories },
    }
  } catch (error) {
    console.error("Error retrieving quota status:", error)
    throw error
  }
}
