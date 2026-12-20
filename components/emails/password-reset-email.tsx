import {
  Body,
  Button,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from "react-email"
import * as React from "react"
import EmailLogo from "@/components/emails/email-logo"

interface PasswordResetEmailProps {
  resetLink: string
  expiresInHours?: number
}

export default function PasswordResetEmail({
  resetLink,
  expiresInHours = 1,
}: PasswordResetEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{`Reset your Quiet Closet password. The link expires in ${expiresInHours} hour${expiresInHours !== 1 ? "s" : ""}`}</Preview>
      <Body style={body}>
        <Container style={container}>
          <EmailLogo />
          <Text style={subheading}>Reset your password</Text>
          <Text style={paragraph}>
            Someone (hopefully you) asked to reset your Quiet Closet password.
            Use the button below to choose a new one.
          </Text>
          <Section style={buttonSection}>
            <Button href={resetLink} style={button}>
              Reset password
            </Button>
          </Section>
          <Text style={expiry}>
            {`The link expires in ${expiresInHours} hour${expiresInHours !== 1 ? "s" : ""}. If it wasn't you, ignore this email and nothing changes.`}
          </Text>
          <Text style={footer}>
            You&apos;re receiving this because you have a Quiet Closet account.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const body: React.CSSProperties = {
  backgroundColor: "#f6f4ee",
  fontFamily: "Helvetica, Arial, sans-serif",
}

const container: React.CSSProperties = {
  margin: "40px auto",
  backgroundColor: "#ffffff",
  borderRadius: "0.625rem",
  padding: "40px",
  maxWidth: "480px",
}

const subheading: React.CSSProperties = {
  fontSize: "16px",
  color: "#6b675e",
  margin: "0 0 24px",
}

const paragraph: React.CSSProperties = {
  fontSize: "15px",
  lineHeight: "1.6",
  color: "#231f1c",
  margin: "0 0 24px",
}

const buttonSection: React.CSSProperties = {
  textAlign: "center",
  margin: "0 0 24px",
}

const button: React.CSSProperties = {
  backgroundColor: "#005f5f",
  color: "#f4fcfb",
  borderRadius: "0.625rem",
  padding: "12px 24px",
  fontSize: "15px",
  fontWeight: "600",
  textDecoration: "none",
  display: "inline-block",
}

const expiry: React.CSSProperties = {
  fontSize: "13px",
  color: "#6b675e",
  lineHeight: "1.5",
  margin: "0 0 24px",
}

const footer: React.CSSProperties = {
  fontSize: "12px",
  color: "#6b675e",
  borderTop: "1px solid #e6e2d8",
  paddingTop: "16px",
  margin: "0",
}
