import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { CategoryField } from "@/components/category-field"
import { QuotaProvider } from "@/components/quota-provider"
import { NEW_CATEGORY } from "@/lib/constants"
import { itemFormSchema, type ItemFormValues } from "@/lib/schema"

const categories = [
  { id: "cat-1", name: "Tops" },
  { id: "cat-2", name: "Bottoms" },
  { id: "cat-3", name: "Outerwear" },
]

type User = ReturnType<typeof userEvent.setup>

let onSubmit: jest.Mock

function Harness({
  list = categories,
  defaults = {},
}: {
  list?: { id: string; name: string }[]
  defaults?: Partial<ItemFormValues>
}) {
  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      name: "Tee",
      categoryId: "",
      newCategoryName: "",
      season: "spring",
      colours: ["Red"],
      ...defaults,
    },
  })
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <CategoryField control={form.control} categories={list} />
      <button type="submit">Save</button>
      <button
        type="button"
        onClick={() =>
          form.reset({
            name: "Tee",
            categoryId: "",
            newCategoryName: "",
            season: "spring",
            colours: ["Red"],
          })
        }
      >
        Clear form
      </button>
      <button
        type="button"
        onClick={() =>
          form.reset({
            name: "Tee",
            categoryId: NEW_CATEGORY,
            newCategoryName: "Caps",
            season: "spring",
            colours: ["Red"],
          })
        }
      >
        Load caps
      </button>
      <button
        type="button"
        onClick={() =>
          form.reset({
            name: "Tee",
            categoryId: "cat-2",
            newCategoryName: "",
            season: "spring",
            colours: ["Red"],
          })
        }
      >
        Load bottoms
      </button>
    </form>
  )
}

function input() {
  return screen.getByRole("combobox", { name: "Category" })
}

async function open(user: User) {
  await user.click(input())
  return screen.findByRole("listbox")
}

function optionNames() {
  return screen.getAllByRole("option").map((o) => o.textContent)
}

function renderWithCategoryQuota(used: number, limit: number | null) {
  return render(
    <QuotaProvider
      status={{
        items: { used: 0, limit: null },
        categories: { used, limit },
      }}
    >
      <Harness />
    </QuotaProvider>
  )
}

async function save(user: User) {
  await user.click(screen.getByRole("button", { name: "Save" }))
}

describe("CategoryField", () => {
  beforeEach(() => {
    onSubmit = jest.fn()
  })

  it("renders a labelled input with a placeholder and the form field name", () => {
    render(<Harness />)
    expect(input()).toHaveValue("")
    expect(input()).toHaveAttribute(
      "placeholder",
      "Search or create a category"
    )
    expect(input()).toHaveAttribute("autocomplete", "off")
    expect(document.querySelector('input[name="categoryId"]')).not.toBeNull()
  })

  it("shows the name of the category that is already selected", () => {
    render(<Harness defaults={{ categoryId: "cat-2" }} />)
    expect(input()).toHaveValue("Bottoms")
  })

  it("shows an empty input when the selected id is not in the list", () => {
    render(<Harness defaults={{ categoryId: "gone" }} />)
    expect(input()).toHaveValue("")
  })

  it("shows the pending new category name when one is already set", () => {
    render(
      <Harness
        defaults={{ categoryId: NEW_CATEGORY, newCategoryName: "Hats" }}
      />
    )
    expect(input()).toHaveValue("Hats")
  })

  describe("inconsistent form state", () => {
    it("prefers the existing category when a stale new-category name is present", () => {
      render(
        <Harness defaults={{ categoryId: "cat-1", newCategoryName: "Hats" }} />
      )
      expect(input()).toHaveValue("Tops")
    })

    it("does not list a pending option when the sentinel has no name", async () => {
      const user = userEvent.setup()
      render(
        <Harness defaults={{ categoryId: NEW_CATEGORY, newCategoryName: "" }} />
      )
      await user.click(input())
      await screen.findByRole("listbox")
      expect(optionNames()).toEqual(["Tops", "Bottoms", "Outerwear"])
    })
  })

  describe("choosing", () => {
    it("lists every category when opened with nothing typed", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      await open(user)
      expect(optionNames()).toEqual(["Tops", "Bottoms", "Outerwear"])
    })

    it("selects an existing category and submits its id", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      await open(user)
      await user.click(screen.getByRole("option", { name: "Outerwear" }))
      expect(input()).toHaveValue("Outerwear")

      await save(user)
      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
      expect(onSubmit.mock.calls[0][0]).toMatchObject({
        categoryId: "cat-3",
        newCategoryName: "",
      })
    })

    it("filters the list as the user types", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      await user.type(input(), "out")
      await screen.findByRole("listbox")
      expect(optionNames()).toContain("Outerwear")
      expect(optionNames()).not.toContain("Tops")
      expect(optionNames()).not.toContain("Bottoms")
    })

    it("shows an empty message when there is nothing to pick or create", async () => {
      const user = userEvent.setup()
      render(<Harness list={[]} />)
      await user.click(input())
      expect(await screen.findByText("No categories found")).toBeVisible()
      expect(screen.queryAllByRole("option")).toHaveLength(0)
    })

    it("clears the category when the text is emptied", async () => {
      const user = userEvent.setup()
      render(<Harness defaults={{ categoryId: "cat-1" }} />)
      await user.clear(input())
      await save(user)

      expect(await screen.findByText("Category is required")).toBeVisible()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  describe("creating", () => {
    it("offers to create a category that does not exist yet", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      await user.type(input(), "Hats")
      expect(
        await screen.findByRole("option", { name: 'Create "Hats"' })
      ).toBeVisible()
    })

    it("trims the typed name before offering and submitting it", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      await user.type(input(), "  Hats  ")
      await user.click(
        await screen.findByRole("option", { name: 'Create "Hats"' })
      )
      expect(input()).toHaveValue("Hats")

      await save(user)
      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
      expect(onSubmit.mock.calls[0][0]).toMatchObject({
        categoryId: NEW_CATEGORY,
        newCategoryName: "Hats",
      })
    })

    it.each(["Tops", "tops", "TOPS", "  tops  "])(
      "does not offer to create a duplicate of an existing name (%j)",
      async (typed) => {
        const user = userEvent.setup()
        render(<Harness />)
        await user.type(input(), typed)
        await screen.findByRole("listbox")
        expect(screen.queryByRole("option", { name: /^Create/ })).toBeNull()
        expect(optionNames()).toContain("Tops")
      }
    )

    it("ignores surrounding spaces in stored names when checking for duplicates", async () => {
      const user = userEvent.setup()
      render(<Harness list={[{ id: "cat-9", name: "Shoes  " }]} />)
      await user.type(input(), "shoes")
      await screen.findByRole("listbox")
      expect(screen.queryByRole("option", { name: /^Create/ })).toBeNull()
    })

    it("does not offer to create anything for whitespace only", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      await user.type(input(), "   ")
      await screen.findByRole("listbox")
      expect(screen.queryByRole("option", { name: /^Create/ })).toBeNull()
    })

    it("lists the pending new category among the options afterwards", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      await user.type(input(), "Hats")
      await user.click(
        await screen.findByRole("option", { name: 'Create "Hats"' })
      )
      await user.clear(input())
      await user.click(input())
      await screen.findByRole("listbox")
      expect(optionNames()).toEqual(
        expect.arrayContaining(["Tops", "Bottoms", "Outerwear"])
      )
    })

    it("keeps the pending name as an option and does not offer to create it again", async () => {
      const user = userEvent.setup()
      render(
        <Harness
          defaults={{ categoryId: NEW_CATEGORY, newCategoryName: "Hats" }}
        />
      )
      await user.click(input())
      await screen.findByRole("listbox")
      expect(optionNames()).toEqual(["Tops", "Bottoms", "Outerwear", "Hats"])
      expect(screen.queryByRole("option", { name: /^Create/ })).toBeNull()
    })

    it("switches from a pending new category to an existing one", async () => {
      const user = userEvent.setup()
      render(
        <Harness
          defaults={{ categoryId: NEW_CATEGORY, newCategoryName: "Hats" }}
        />
      )
      await user.click(input())
      await user.click(await screen.findByRole("option", { name: "Tops" }))
      expect(input()).toHaveValue("Tops")

      await save(user)
      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
      expect(onSubmit.mock.calls[0][0]).toMatchObject({
        categoryId: "cat-1",
        newCategoryName: "",
      })
    })
  })

  describe("validation", () => {
    it("shows the schema error and marks the input invalid when nothing is chosen", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      expect(input()).toHaveAttribute("aria-invalid", "false")
      expect(input().closest("[data-slot=field]")).toHaveAttribute(
        "data-invalid",
        "false"
      )
      await save(user)

      expect(await screen.findByText("Category is required")).toBeVisible()
      expect(input()).toHaveAttribute("aria-invalid", "true")
      expect(input().closest("[data-slot=field]")).toHaveAttribute(
        "data-invalid",
        "true"
      )
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it("shows the new-category error when the sentinel has no name", async () => {
      const user = userEvent.setup()
      render(
        <Harness defaults={{ categoryId: NEW_CATEGORY, newCategoryName: "" }} />
      )
      await save(user)
      expect(
        await screen.findByText("Enter a name for the new category")
      ).toBeVisible()
    })

    it("removes the error once a category is picked", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      await save(user)
      await screen.findByText("Category is required")

      await open(user)
      await user.click(screen.getByRole("option", { name: "Tops" }))
      await save(user)
      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
      expect(screen.queryByText("Category is required")).toBeNull()
    })
  })

  describe("form resets", () => {
    it("follows the form when it is reset to empty", async () => {
      const user = userEvent.setup()
      render(<Harness defaults={{ categoryId: "cat-1" }} />)
      expect(input()).toHaveValue("Tops")
      await user.click(screen.getByRole("button", { name: "Clear form" }))
      await waitFor(() => expect(input()).toHaveValue(""))
    })

    it("follows the form when it is loaded with another category", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      expect(input()).toHaveValue("")
      await user.click(screen.getByRole("button", { name: "Load bottoms" }))
      await waitFor(() => expect(input()).toHaveValue("Bottoms"))
    })

    it("follows the form when only the pending new name changes", async () => {
      const user = userEvent.setup()
      render(
        <Harness
          defaults={{ categoryId: NEW_CATEGORY, newCategoryName: "Hats" }}
        />
      )
      expect(input()).toHaveValue("Hats")
      await user.click(screen.getByRole("button", { name: "Load caps" }))
      await waitFor(() => expect(input()).toHaveValue("Caps"))
    })

    it("discards half-typed text when the form is reset", async () => {
      const user = userEvent.setup()
      render(<Harness />)
      const box = input()
      await user.type(box, "half")
      expect(box).toHaveValue("half")
      await user.click(screen.getByText("Clear form"))
      await waitFor(() => expect(box).toHaveValue(""))
    })
  })

  describe("category limit", () => {
    it("still offers to create a category under the limit", async () => {
      const user = userEvent.setup()
      renderWithCategoryQuota(2, 3)
      await user.type(input(), "Hats")
      expect(
        await screen.findByRole("option", { name: 'Create "Hats"' })
      ).toBeVisible()
      expect(screen.queryByRole("note")).toBeNull()
    })

    it("still offers to create a category when unlimited", async () => {
      const user = userEvent.setup()
      renderWithCategoryQuota(500, null)
      await user.type(input(), "Hats")
      expect(
        await screen.findByRole("option", { name: 'Create "Hats"' })
      ).toBeVisible()
      expect(screen.queryByRole("note")).toBeNull()
    })

    it("replaces the create option with an explanation at the limit", async () => {
      const user = userEvent.setup()
      renderWithCategoryQuota(3, 3)
      await user.type(input(), "Hats")
      expect(screen.queryByRole("option", { name: 'Create "Hats"' })).toBeNull()
      expect(screen.getByRole("note", { hidden: true })).toHaveTextContent(
        "You've reached your limit of 3 categories, so new ones can't be created."
      )
    })

    it("explains the limit before the user types anything", () => {
      renderWithCategoryQuota(3, 3)
      expect(screen.getByRole("note")).toHaveTextContent(
        "You've reached your limit of 3 categories"
      )
    })

    it("keeps explaining after the typed text is discarded", async () => {
      const user = userEvent.setup()
      renderWithCategoryQuota(3, 3)
      await user.type(input(), "Hats")
      await user.tab()
      await waitFor(() => expect(input()).toHaveValue(""))
      expect(screen.getByRole("note")).toBeVisible()
    })

    it("says why nothing matches when the typed text is new", async () => {
      const user = userEvent.setup()
      renderWithCategoryQuota(3, 3)
      await user.type(input(), "sunhat")
      expect(
        await screen.findByText(
          "No matching category. New ones can't be created."
        )
      ).toBeVisible()
      expect(screen.queryByText("No categories found")).toBeNull()
    })

    it("keeps the plain empty message when there are no categories to pick", async () => {
      const user = userEvent.setup()
      render(
        <QuotaProvider
          status={{
            items: { used: 0, limit: null },
            categories: { used: 0, limit: null },
          }}
        >
          <Harness list={[]} />
        </QuotaProvider>
      )
      await user.click(input())
      expect(await screen.findByText("No categories found")).toBeVisible()
    })

    it("keeps the plain empty message at the limit when nothing was typed", async () => {
      const user = userEvent.setup()
      render(
        <QuotaProvider
          status={{
            items: { used: 0, limit: null },
            categories: { used: 3, limit: 3 },
          }}
        >
          <Harness list={[]} />
        </QuotaProvider>
      )
      await user.click(input())
      expect(await screen.findByText("No categories found")).toBeVisible()
    })

    it("lists the matches when the typed text matches existing categories", async () => {
      const user = userEvent.setup()
      renderWithCategoryQuota(3, 3)
      await user.type(input(), "tops")
      expect(await screen.findByRole("option", { name: "Tops" })).toBeVisible()
      expect(screen.queryByText(/No matching category/)).toBeNull()
    })

    it("still lets the user choose an existing category", async () => {
      const user = userEvent.setup()
      renderWithCategoryQuota(3, 3)
      await open(user)
      await user.click(screen.getByRole("option", { name: "Bottoms" }))
      expect(input()).toHaveValue("Bottoms")
    })
  })
})
