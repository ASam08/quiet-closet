import {
  CATEGORY_NAME_MAX,
  EMAIL_MAX,
  ITEM_NAME_MAX,
  USER_NAME_MAX,
  userFieldProblem,
} from "@/lib/limits"

describe("limits", () => {
  it("keeps the agreed values", () => {
    expect(ITEM_NAME_MAX).toBe(80)
    expect(CATEGORY_NAME_MAX).toBe(40)
    expect(USER_NAME_MAX).toBe(80)
    expect(EMAIL_MAX).toBe(254)
  })
})

describe("userFieldProblem", () => {
  it("accepts a normal name and email", () => {
    expect(
      userFieldProblem({ name: "Sam", email: "sam@example.com" })
    ).toBeNull()
  })

  it("accepts a name and an email exactly at their limits", () => {
    expect(userFieldProblem({ name: "n".repeat(USER_NAME_MAX) })).toBeNull()
    expect(userFieldProblem({ email: "e".repeat(EMAIL_MAX) })).toBeNull()
  })

  it("rejects a name one character over", () => {
    expect(userFieldProblem({ name: "n".repeat(USER_NAME_MAX + 1) })).toBe(
      "Name must be 80 characters or less."
    )
  })

  it("rejects an email one character over", () => {
    expect(userFieldProblem({ email: "e".repeat(EMAIL_MAX + 1) })).toBe(
      "Email must be 254 characters or less."
    )
  })

  it("reports the name first when both are too long", () => {
    expect(
      userFieldProblem({
        name: "n".repeat(USER_NAME_MAX + 1),
        email: "e".repeat(EMAIL_MAX + 1),
      })
    ).toMatch(/^Name/)
  })

  it("ignores fields that are missing or not strings", () => {
    expect(userFieldProblem({})).toBeNull()
    expect(userFieldProblem({ name: undefined, email: null })).toBeNull()
    expect(userFieldProblem({ name: 42, email: ["x".repeat(500)] })).toBeNull()
  })
})