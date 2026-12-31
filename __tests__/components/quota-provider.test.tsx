import { render, screen } from "@testing-library/react"
import { QuotaProvider, useQuota } from "@/components/quota-provider"
import type { QuotaStatus } from "@/lib/definitions"

function Probe({ name }: { name: "items" | "categories" }) {
  const quota = useQuota(name)
  return (
    <p>
      {name}: {quota.used} of {quota.limit ?? "unlimited"},{" "}
      {quota.reached ? "reached" : "not reached"}
    </p>
  )
}

function status(over: Partial<QuotaStatus> = {}): QuotaStatus {
  return {
    items: { used: 2, limit: 5 },
    categories: { used: 1, limit: 3 },
    ...over,
  }
}

describe("useQuota", () => {
  it("is unlimited outside a provider", () => {
    render(<Probe name="items" />)
    expect(screen.getByText("items: 0 of unlimited, not reached")).toBeVisible()
  })

  it("reads each quota from the provider", () => {
    render(
      <QuotaProvider status={status()}>
        <Probe name="items" />
        <Probe name="categories" />
      </QuotaProvider>
    )
    expect(screen.getByText("items: 2 of 5, not reached")).toBeVisible()
    expect(screen.getByText("categories: 1 of 3, not reached")).toBeVisible()
  })

  it("is not reached one below the limit", () => {
    render(
      <QuotaProvider status={status({ items: { used: 4, limit: 5 } })}>
        <Probe name="items" />
      </QuotaProvider>
    )
    expect(screen.getByText("items: 4 of 5, not reached")).toBeVisible()
  })

  it("is reached exactly at the limit", () => {
    render(
      <QuotaProvider status={status({ items: { used: 5, limit: 5 } })}>
        <Probe name="items" />
      </QuotaProvider>
    )
    expect(screen.getByText("items: 5 of 5, reached")).toBeVisible()
  })

  it("is reached when over the limit", () => {
    render(
      <QuotaProvider status={status({ categories: { used: 9, limit: 3 } })}>
        <Probe name="categories" />
      </QuotaProvider>
    )
    expect(screen.getByText("categories: 9 of 3, reached")).toBeVisible()
  })

  it("is never reached when the quota is unlimited", () => {
    render(
      <QuotaProvider status={status({ items: { used: 99999, limit: null } })}>
        <Probe name="items" />
      </QuotaProvider>
    )
    expect(
      screen.getByText("items: 99999 of unlimited, not reached")
    ).toBeVisible()
  })
})
