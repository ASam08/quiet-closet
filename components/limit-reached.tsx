"use client"

import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { QuotaName } from "@/lib/quotas"

function noun(name: QuotaName, limit: number) {
  const singular = name === "items" ? "item" : "category"
  if (limit === 1) return singular
  return name === "items" ? "items" : "categories"
}

const CONTACT = "contact your administrator to raise the limit"

export function LimitReached({
  name,
  limit,
}: {
  name: QuotaName
  limit: number
}) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>
          You&apos;ve reached your {name === "items" ? "item" : "category"}{" "}
          limit
        </DialogTitle>
        <DialogDescription>
          Your account is limited to {limit} {noun(name, limit)}. Delete one you
          no longer need to make room, or {CONTACT}.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter showCloseButton />
    </>
  )
}

export function LimitHint({ name, limit }: { name: QuotaName; limit: number }) {
  return (
    <p role="note" className="text-sm text-muted-foreground">
      You&apos;ve reached your limit of {limit} {noun(name, limit)}, so new ones
      can&apos;t be created. Choose an existing one, or {CONTACT}.
    </p>
  )
}
