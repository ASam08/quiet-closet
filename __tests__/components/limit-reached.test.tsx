import { render, screen } from "@testing-library/react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { LimitHint, LimitReached } from "@/components/limit-reached"

function renderDialog(name: "items" | "categories", limit: number) {
  return render(
    <Dialog open>
      <DialogContent>
        <LimitReached name={name} limit={limit} />
      </DialogContent>
    </Dialog>
  )
}

describe("LimitReached", () => {
  it("titles the dialog for items", () => {
    renderDialog("items", 100)
    expect(
      screen.getByRole("dialog", { name: "You've reached your item limit" })
    ).toBeVisible()
  })

  it("titles the dialog for categories", () => {
    renderDialog("categories", 10)
    expect(
      screen.getByRole("dialog", { name: "You've reached your category limit" })
    ).toBeVisible()
  })

  it("states the limit and what to do about it", () => {
    renderDialog("items", 100)
    expect(
      screen.getByText(
        "Your account is limited to 100 items. Delete one you no longer need to make room, or contact your administrator to raise the limit."
      )
    ).toBeVisible()
  })

  it("uses the plural for categories", () => {
    renderDialog("categories", 10)
    expect(screen.getByText(/limited to 10 categories\./)).toBeVisible()
  })

  it.each([
    ["items", "1 item."],
    ["categories", "1 category."],
  ] as const)("uses the singular for a limit of one %s", (name, text) => {
    renderDialog(name, 1)
    expect(screen.getByText(new RegExp(`limited to ${text}`))).toBeVisible()
  })

  it("offers a way to close the dialog", () => {
    renderDialog("items", 100)
    expect(screen.getAllByRole("button", { name: "Close" })).toHaveLength(2)
  })
})

describe("LimitHint", () => {
  it("explains that new categories can't be created", () => {
    render(<LimitHint name="categories" limit={10} />)
    expect(screen.getByRole("note")).toHaveTextContent(
      "You've reached your limit of 10 categories, so new ones can't be created. Choose an existing one, or contact your administrator to raise the limit."
    )
  })

  it("uses the singular for a limit of one", () => {
    render(<LimitHint name="categories" limit={1} />)
    expect(screen.getByRole("note")).toHaveTextContent("limit of 1 category,")
  })
})
