<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/lockup-dark.svg">
    <img src="public/brand/lockup-light.svg" alt="Quiet Closet" width="300">
  </picture>
</p>

<p align="center"><strong>Open the wardrobe without opening the door.</strong></p>

<p align="center">
  <img src="public/screenshots/home.png" alt="The Quiet Closet wardrobe grid on desktop" width="800">
</p>

Quiet Closet is a private, self-hosted wardrobe catalogue. Photograph what you own, then browse and filter them from any device.

## Features

- Add items with a photo, category, season and colours, and filter by any of them
- Your own categories alongside the built-in ones
- Photos are private and only reachable through short-lived signed links
- Several accounts on one instance, with an admin who can approve and manage users
- Optional password reset and welcome emails through [Resend](https://resend.com)
- Light and dark themes, built phone-first

## Screenshots

<p align="center">
  <img src="public/screenshots/grid.png" alt="Wardrobe grid on a phone" width="240">
  <img src="public/screenshots/item.png" alt="An item open with its photo and details" width="240">
  <img src="public/screenshots/filters.png" alt="Filtering by season and colour" width="240">
</p>

## Quick start

You need Docker with Compose v2.23.1 or later.

```bash
mkdir quiet-closet && cd quiet-closet
curl -fsSLO https://raw.githubusercontent.com/ASam08/quiet-closet/main/example.compose.yaml
curl -fsSL https://raw.githubusercontent.com/ASam08/quiet-closet/main/.docker.example.env -o .env
mv example.compose.yaml compose.yaml
```

Fill in the blank values in `.env`, then:

```bash
docker compose pull && docker compose up -d
```

Open the app and create an account. The first account becomes the admin.

Photos upload straight from your browser to the storage service, so both the app and storage need to be reachable over HTTPS. See [SETUP.md](SETUP.md) for the reverse proxy, email, every environment variable and local development.

## Built with

Next.js, Postgres (Drizzle), Better Auth, Garage for photo storage, Tailwind and shadcn/ui.

## Licence

Quiet Closet is licensed under the [GNU Affero General Public License v3.0](LICENSE).

The licence covers the code. The Quiet Closet name and brand assets (the logo, icons and files in `public/brand/`) are not part of it: if you fork the project, please use your own name and artwork rather than presenting your version as the official one.