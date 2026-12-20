import { Img, Section } from "react-email"
import * as React from "react"

export const EMAIL_LOGO_URL =
  "https://quietcloset.app/email-header-logo-light.png"

export default function EmailLogo() {
  return (
    <Section style={logoSection}>
      <Img
        src={EMAIL_LOGO_URL}
        alt="Quiet Closet"
        width={280}
        height={60}
        style={logo}
      />
    </Section>
  )
}

const logoSection: React.CSSProperties = {
  textAlign: "center",
  width: "100%",
  margin: "0 0 24px",
}

const logo: React.CSSProperties = {
  display: "inline-block",
  margin: "0 auto",
}
