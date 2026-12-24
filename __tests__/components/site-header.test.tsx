import type { ComponentProps } from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SiteHeader } from "@/components/site-header"
import { authClientMock, router } from "@/__tests__/helpers/mocks"

jest.mock("next/navigation", () =>
  require("@/__tests__/helpers/mocks").navigationMock()
)
jest.mock("@/lib/auth-client", () =>
  require("@/__tests__/helpers/mocks").authClientModule()
)
jest.mock("next-themes", () => ({
  useTheme: () => ({
    theme: "light",
    resolvedTheme: "light",
    setTheme: jest.fn(),
  }),
}))

type User = ComponentProps<typeof SiteHeader>["user"]

const member: User = {
  id: "user-1",
  name: "Sam Smith",
  email: "sam@example.com",
  emailVerified: true,
  image: null,
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-02"),
  role: "user",
  banned: false,
  banReason: null,
  banExpires: null,
}

const admin: User = { ...member, role: "admin" }

const linksTo = (href: string) =>
  screen
    .getAllByRole("button", { hidden: true })
    .filter((el) => el.getAttribute("href") === href)

const countLinksTo = (href: string) =>
  document.querySelectorAll(`a[href="${href}"]`).length

describe("SiteHeader", () => {
  describe("brand", () => {
    it("links the brand to the home page", () => {
      render(<SiteHeader user={member} />)
      expect(
        screen.getByRole("button", { name: "Quiet Closet" })
      ).toHaveAttribute("href", "/home")
    })

    it("hides the mark from screen readers so the name is read once", () => {
      render(<SiteHeader user={member} />)
      const brand = screen.getByRole("button", { name: "Quiet Closet" })
      expect(brand.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
      expect(screen.queryByRole("img")).toBeNull()
    })

    it("shows the name from md up and keeps it for screen readers below", () => {
      render(<SiteHeader user={member} />)
      const name = screen.getByText("Quiet Closet")
      expect(name).toHaveClass("sr-only", "md:not-sr-only")
      expect(name).not.toHaveClass("hidden")
    })

    it("draws the mark at 32px, not the button's default icon size", () => {
      render(<SiteHeader user={member} />)
      const mark = screen
        .getByRole("button", { name: "Quiet Closet" })
        .querySelector("svg")
      expect(mark).toHaveAttribute("width", "32")
      expect(mark).toHaveClass("size-8")
    })

    it("leaves the page heading to each page rather than the header", () => {
      render(<SiteHeader user={member} />)
      expect(screen.queryByRole("heading")).toBeNull()
      expect(screen.queryByText("Your Wardrobe")).toBeNull()
    })
  })

  describe("account link", () => {
    it("is a single link to the account page", () => {
      render(<SiteHeader user={member} />)
      expect(linksTo("/home/account")).toHaveLength(1)
      expect(countLinksTo("/home/account")).toBe(1)
    })

    it("is named after the user", () => {
      render(<SiteHeader user={member} />)
      expect(screen.getByRole("button", { name: "Sam Smith" })).toHaveAttribute(
        "href",
        "/home/account"
      )
    })

    it("falls back to the email when there is no name", () => {
      render(<SiteHeader user={{ ...member, name: "" }} />)
      expect(
        screen.getByRole("button", { name: "sam@example.com" })
      ).toHaveAttribute("href", "/home/account")
    })

    it("shows an icon always and the name from md up", () => {
      render(<SiteHeader user={member} />)
      const link = linksTo("/home/account")[0]
      const label = screen.getByText("Sam Smith")
      expect(link.querySelector("svg")).not.toBeNull()
      expect(label).toHaveClass("sr-only", "md:not-sr-only")
      expect(label).not.toHaveClass("hidden")
    })

    it("keeps long names to one truncated line from md up", () => {
      render(<SiteHeader user={member} />)
      expect(screen.getByText("Sam Smith")).toHaveClass(
        "max-w-50",
        "md:overflow-hidden!",
        "md:text-ellipsis",
        "md:whitespace-nowrap!"
      )
    })
  })

  describe("admin link", () => {
    it("is hidden from ordinary users", () => {
      render(<SiteHeader user={member} />)
      expect(countLinksTo("/home/admin")).toBe(0)
      expect(screen.queryByText("Admin")).not.toBeInTheDocument()
    })

    it("is a single link to the admin page for admins", () => {
      render(<SiteHeader user={admin} />)
      expect(linksTo("/home/admin")).toHaveLength(1)
      expect(countLinksTo("/home/admin")).toBe(1)
    })

    it("is named Admin, with the word shown from md up", () => {
      render(<SiteHeader user={admin} />)
      const link = screen.getByRole("button", { name: "Admin" })
      expect(link).toHaveAttribute("href", "/home/admin")
      expect(link.querySelector("svg")).not.toBeNull()
      expect(screen.getByText("Admin")).toHaveClass("sr-only", "md:not-sr-only")
    })

it("is a filled icon button on phones that widens to show its label from md up", () => {
  render(<SiteHeader user={admin} />)
  const link = screen.getByRole("button", { name: "Admin" })
  expect(link).toHaveClass("bg-primary", "text-primary-foreground")
  expect(link).toHaveClass("size-9", "md:h-8", "md:w-auto")
})

    it("is hidden for any role other than admin", () => {
      render(<SiteHeader user={{ ...member, role: "moderator" }} />)
      expect(countLinksTo("/home/admin")).toBe(0)
    })

    it("is hidden when the user has no role", () => {
      render(<SiteHeader user={{ ...member, role: undefined }} />)
      expect(countLinksTo("/home/admin")).toBe(0)
    })
  })

  describe("controls", () => {
    it("includes the theme toggle", () => {
      render(<SiteHeader user={member} />)
      const nav = screen.getByRole("navigation")
      expect(nav.querySelector("svg.lucide-sun")).not.toBeNull()
      expect(nav.querySelector("svg.lucide-moon")).not.toBeNull()
    })

    it("includes a working Sign Out button", async () => {
      authClientMock.signOut.mockReset().mockResolvedValue({})
      render(<SiteHeader user={member} />)
      await userEvent.click(screen.getByRole("button", { name: "Sign Out" }))
      await waitFor(() => expect(router.push).toHaveBeenCalledWith("/login"))
      expect(authClientMock.signOut).toHaveBeenCalledTimes(1)
    })

    it("keeps everything inside a navigation landmark in the header", () => {
      render(<SiteHeader user={admin} />)
      const header = screen.getByRole("banner")
      expect(header).toContainElement(screen.getByRole("navigation"))
      expect(screen.getByRole("navigation")).toContainElement(
        screen.getByRole("button", { name: "Sign Out" })
      )
    })

    it("orders the controls: theme, admin, account, sign out", () => {
      render(<SiteHeader user={admin} />)
      const nav = screen.getByRole("navigation")
      const order = [...nav.children].map(
        (el) =>
          el.getAttribute("href") ??
          (el.textContent === "Sign Out" ? "sign-out" : "theme")
      )
      expect(order).toEqual([
        "theme",
        "/home/admin",
        "/home/account",
        "sign-out",
      ])
    })
  })
})