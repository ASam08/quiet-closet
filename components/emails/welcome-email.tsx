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

interface WelcomeEmailProps {
  name: string
  loginLink: string
}

export default function WelcomeEmail({ name, loginLink }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        You&apos;re all signed up. Log in and photograph a few favourites.
      </Preview>
      <Body style={body}>
        <Container style={container}>
          <EmailLogo />
          <Text style={subheading}>Welcome to Quiet Closet, {name}!</Text>
          <Text style={paragraph}>You&apos;re all signed up!</Text>
          <Text style={paragraph}>
            Log in, photograph a few favourites, and you can check your wardrobe
            from anywhere in the house, without opening the door.
          </Text>
          <Section style={buttonSection}>
            <Button href={loginLink} style={button}>
              Log in
            </Button>
          </Section>
          <Text style={expiry}>Enjoy!</Text>
          <Text style={footer}>
            You&apos;re receiving this because you&apos;ve signed up for a Quiet Closet account.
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
