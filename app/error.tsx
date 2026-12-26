"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { startTransition } from "react"
import { BrandMark } from "@/components/brand-mark"
import { Button } from "@/components/ui/button"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const router = useRouter()

  const retry = () => {
    startTransition(() => {
      router.refresh()
      reset()
    })
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 text-center md:p-10">
      <BrandMark size={48} />
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="text-muted-foreground">
          Uh oh, an unexpected error stopped this page from loading. You can try again,
          or head back to your wardrobe.
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground">
            Reference: <code>{error.digest}</code>
          </p>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={retry}>Try again</Button>
        <Button
          variant="outline"
          render={<Link href="/home" />}
          nativeButton={false}
        >
          Back to your wardrobe
        </Button>
      </div>
    </main>
  )
}