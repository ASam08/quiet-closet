import Link from "next/link"
import { UserCircle, UserCog } from "lucide-react"
import { BrandMark } from "@/components/brand-mark"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import { SignOutButton } from "@/components/sign-out-button"
import type { User } from "@/lib/auth"

export function SiteHeader({ user }: { user: User }) {
  const isAdmin = user.role == "admin"
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="@container flex h-14 items-center justify-between px-4">
        <Button
          variant="ghost"
          render={<Link href="/home" />}
          nativeButton={false}
          className="h-10 px-1.5"
        >
          <BrandMark size={32} className="size-8" />
          <span className="sr-only md:not-sr-only">Quiet Closet</span>
        </Button>

        <nav className="flex items-center space-x-2">
          <ModeToggle />
          {isAdmin && (
  <Button
    size="icon"
    render={<Link href="/home/admin" />}
    nativeButton={false}
    className="size-9 md:h-8 md:w-auto md:space-x-2 md:px-2.5"
  >
    <UserCog className="h-[1.2rem] w-[1.2rem]" />
    <span className="sr-only text-sm md:not-sr-only">Admin</span>
  </Button>
)}

          <Button
            variant="ghost"
            size="icon"
            render={<Link href="/home/account" />}
            nativeButton={false}
            className="size-9 md:h-8 md:w-auto md:space-x-2 md:px-2.5"
          >
            <UserCircle className="h-[1.2rem] w-[1.2rem]" />
            <span className="sr-only max-w-50 text-sm text-muted-foreground md:not-sr-only md:overflow-hidden! md:text-ellipsis md:whitespace-nowrap!">
              {user.name || user.email}
            </span>
          </Button>

          <SignOutButton />
        </nav>
      </div>
    </header>
  )
}