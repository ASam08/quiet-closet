/**
 * @jest-environment node
 */
import { render } from "react-email"
import EmailLogo, { EMAIL_LOGO_URL } from "@/components/emails/email-logo"

describe("EmailLogo", () => {
  it("points at a public https image", () => {
    expect(EMAIL_LOGO_URL).toMatch(/^https:\/\/.+\.png$/)
  })

  it("shows the logo with the brand name as its alt text", async () => {
    const html = await render(<EmailLogo />)
    expect(html).toContain(`src="${EMAIL_LOGO_URL}"`)
    expect(html).toContain('alt="Quiet Closet"')
  })

  it("sizes the image for a high-resolution logo", async () => {
    const html = await render(<EmailLogo />)
    expect(html).toContain('width="280"')
    expect(html).toContain('height="60"')
  })
})
