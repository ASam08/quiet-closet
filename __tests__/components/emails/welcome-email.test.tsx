/**
 * @jest-environment node
 */
import { render } from "react-email"
import WelcomeEmail from "@/components/emails/welcome-email"
import { EMAIL_LOGO_URL } from "@/components/emails/email-logo"

const login = "https://quiet-closet.example.com/login"

describe("WelcomeEmail", () => {
  it("greets the user by name", async () => {
    const html = await render(<WelcomeEmail name="Sam" loginLink={login} />)
    expect(html).toMatch(/Welcome to Quiet Closet, (<!-- -->)?Sam(<!-- -->)?!/)
  })

  it("links the button to the login page", async () => {
    const html = await render(<WelcomeEmail name="Sam" loginLink={login} />)
    expect(html).toContain(`href="${login}"`)
    expect(html).toContain("Log in")
  })

  it("tells the user what to do next", async () => {
    const html = await render(<WelcomeEmail name="Sam" loginLink={login} />)
    expect(html).toContain("photograph a few favourites")
    expect(html).toContain("without opening the door")
  })

  it("escapes a name containing markup", async () => {
    const html = await render(
      <WelcomeEmail name="<script>alert(1)</script>" loginLink={login} />
    )
    expect(html).not.toContain("<script>")
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;")
  })

  it("renders a plain-text version with the login link", async () => {
    const text = await render(<WelcomeEmail name="Sam" loginLink={login} />, {
      plainText: true,
    })
    expect(text).toContain(login)
    expect(text).toContain("Sam")
  })

  it("says why the person is getting the email", async () => {
    const html = await render(<WelcomeEmail name="Sam" loginLink={login} />)
    expect(html).toContain("because you've signed up for a Quiet Closet account")
  })

  it("uses the Quiet Closet name and none of the old one", async () => {
    const html = await render(<WelcomeEmail name="Sam" loginLink={login} />)
    expect(html).not.toContain("Wardrobe")
  })

  it("uses the brand colours", async () => {
    const html = await render(<WelcomeEmail name="Sam" loginLink={login} />)
    expect(html).toContain("background-color:#005f5f")
    expect(html).toContain("background-color:#f6f4ee")
    expect(html).not.toContain("#2d5be3")
  })

  it("shows the brand logo image", async () => {
    const html = await render(<WelcomeEmail name="Sam" loginLink={login} />)
    expect(html).toContain(`src="${EMAIL_LOGO_URL}"`)
    expect(html).toContain('alt="Quiet Closet"')
  })
})
