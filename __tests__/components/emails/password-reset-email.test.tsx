/**
 * @jest-environment node
 */
import { render } from "react-email"
import PasswordResetEmail from "@/components/emails/password-reset-email"
import { EMAIL_LOGO_URL } from "@/components/emails/email-logo"

const link =
  "https://quiet-closet.example.com/api/auth/reset-password/tok?cb=%2Fx&a=1"

describe("PasswordResetEmail", () => {
  it("links the button to the reset URL", async () => {
    const html = await render(<PasswordResetEmail resetLink={link} />)
    expect(html).toContain(`href="${link.replace("&", "&amp;")}"`)
    expect(html).toContain("Reset password")
  })

  it("puts the reset URL in the plain-text version too", async () => {
    const text = await render(<PasswordResetEmail resetLink={link} />, {
      plainText: true,
    })
    expect(text).toContain(
      "https://quiet-closet.example.com/api/auth/reset-password/tok"
    )
  })

  it("explains what the email is for", async () => {
    const html = await render(<PasswordResetEmail resetLink={link} />)
    expect(html).toContain("Reset your password")
    expect(html).toContain("Someone (hopefully you) asked to reset")
    expect(html).toContain("choose a new one")
  })

  it("says the link expires in 1 hour by default", async () => {
    const html = await render(<PasswordResetEmail resetLink={link} />)
    expect(html).toContain("link expires in 1 hour<")
    expect(html).toContain("The link expires in 1 hour.")
    expect(html).not.toContain("1 hours")
  })

  it("pluralises the expiry for other lifetimes", async () => {
    const html = await render(
      <PasswordResetEmail resetLink={link} expiresInHours={2} />
    )
    expect(html).toContain("link expires in 2 hours<")
    expect(html).toContain("The link expires in 2 hours.")
  })

  it("tells people who didn't ask for a reset to ignore it", async () => {
    const html = await render(<PasswordResetEmail resetLink={link} />)
    expect(html).toContain(
      "If it wasn&#x27;t you, ignore this email and nothing changes."
    )
  })

  it("says why the person is getting the email", async () => {
    const html = await render(<PasswordResetEmail resetLink={link} />)
    expect(html).toContain("because you have a Quiet Closet account")
  })

  it("uses the Quiet Closet name and none of the old one", async () => {
    const html = await render(<PasswordResetEmail resetLink={link} />)
    expect(html).toContain("Reset your Quiet Closet password")
    expect(html).not.toContain("Wardrobe")
  })

  it("uses the brand colours", async () => {
    const html = await render(<PasswordResetEmail resetLink={link} />)
    expect(html).toContain("background-color:#005f5f")
    expect(html).toContain("background-color:#f6f4ee")
    expect(html).not.toContain("#2d5be3")
  })

  it("shows the brand logo image", async () => {
    const html = await render(<PasswordResetEmail resetLink={link} />)
    expect(html).toContain(`src="${EMAIL_LOGO_URL}"`)
    expect(html).toContain('alt="Quiet Closet"')
  })
})
