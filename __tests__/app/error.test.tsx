import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ErrorPage from "@/app/error"
import { router } from "@/__tests__/helpers/mocks"

jest.mock("next/navigation", () =>
  require("@/__tests__/helpers/mocks").navigationMock()
)

const reset = jest.fn()

describe("error page", () => {
  it("says something went wrong", () => {
    render(<ErrorPage error={new Error("boom")} reset={reset} />)
    expect(
      screen.getByRole("heading", { level: 1, name: "Something went wrong" })
    ).toBeInTheDocument()
  })

  it("never shows the error message to the visitor", () => {
    render(<ErrorPage error={new Error("secret detail")} reset={reset} />)
    expect(screen.queryByText(/secret detail/)).toBeNull()
  })

  it("shows the digest as a reference for finding the server log", () => {
    const error = Object.assign(new Error("boom"), { digest: "abc123" })
    render(<ErrorPage error={error} reset={reset} />)
    expect(screen.getByText("abc123")).toBeInTheDocument()
    expect(screen.getByText(/Reference/)).toBeInTheDocument()
  })

  it("omits the reference when there is no digest", () => {
    render(<ErrorPage error={new Error("boom")} reset={reset} />)
    expect(screen.queryByText(/Reference/)).toBeNull()
  })

  it("refetches the page from the server and resets the boundary when Try again is pressed", async () => {
    render(<ErrorPage error={new Error("boom")} reset={reset} />)
    await userEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(router.refresh).toHaveBeenCalledTimes(1)
    expect(reset).toHaveBeenCalledTimes(1)
  })

  it("does not retry until asked", () => {
    render(<ErrorPage error={new Error("boom")} reset={reset} />)
    expect(reset).not.toHaveBeenCalled()
    expect(router.refresh).not.toHaveBeenCalled()
  })

  it("links back to the wardrobe", () => {
    render(<ErrorPage error={new Error("boom")} reset={reset} />)
    expect(
      screen.getByRole("button", { name: "Back to your wardrobe" })
    ).toHaveAttribute("href", "/home")
  })
})