import { render, screen } from "@testing-library/react"
import NotFound, { metadata } from "@/app/not-found"

describe("not found page", () => {
  it("tells the visitor the page does not exist", () => {
    render(<NotFound />)
    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" })
    ).toBeInTheDocument()
    expect(screen.getByText(/doesn't exist/)).toBeInTheDocument()
  })

  it("links back to the wardrobe", () => {
    render(<NotFound />)
    expect(
      screen.getByRole("button", { name: "Back to your wardrobe" })
    ).toHaveAttribute("href", "/home")
  })

  it("shows the brand mark without adding an extra image to read", () => {
    render(<NotFound />)
    expect(screen.queryByRole("img")).toBeNull()
    expect(screen.getByRole("main").querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true"
    )
  })

  it("sets the page title", () => {
    expect(metadata.title).toBe("Page not found")
  })
})
