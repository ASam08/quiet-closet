"use client"

import { createContext, useContext } from "react"
import type { QuotaName } from "@/lib/quotas"
import type { QuotaStatus } from "@/lib/definitions"

const UNLIMITED: QuotaStatus = {
  items: { used: 0, limit: null },
  categories: { used: 0, limit: null },
}

const QuotaContext = createContext<QuotaStatus>(UNLIMITED)

export function QuotaProvider({
  status,
  children,
}: {
  status: QuotaStatus
  children: React.ReactNode
}) {
  return (
    <QuotaContext.Provider value={status}>{children}</QuotaContext.Provider>
  )
}

export function useQuota(name: QuotaName) {
  const { used, limit } = useContext(QuotaContext)[name]
  return { used, limit, reached: limit !== null && used >= limit }
}
