import type { Metadata } from "next"
import Link from "next/link"
import { BrandMark } from "@/components/brand-mark"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 text-center md:p-10">
      <BrandMark size={48} />
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-muted-foreground">
          Hmm... it looks like this page doesn&apos;t exist, or it has moved.
        </p>
      </div>
      <Button render={<Link href="/home" />} nativeButton={false}>
        Back to your wardrobe
      </Button>
    </main>
  )
}