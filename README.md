# FishGroup — Aquarium Fish Group Buys

**Live Site:** [https://fishgroup.meirovich.pro](https://fishgroup.meirovich.pro)

A full-stack Next.js application deployed on **Cloudflare Workers + D1** (`@opennextjs/cloudflare`) for organizing group orders on wholesale aquarium fish bags.

## Seller User Manuals

- **עברית (Hebrew):** [docs/SELLER_MANUAL_HE.md](./docs/SELLER_MANUAL_HE.md)
- **Français (French):** [docs/SELLER_MANUAL_FR.md](./docs/SELLER_MANUAL_FR.md)

## Features

- **Customer Storefront (`/`)**
  - Browse all active fish bags with total quantity, total price in ILS (`₪`), price per fish, and live fill progress.
  - View who claimed what and each participant's automatically calculated share in `₪`, with direct WhatsApp contact links.
  - Claim fish in seconds with just a name and phone/WhatsApp number (no account needed; saved locally for convenience).
  - Atomic SQLite/D1 inserts strictly prevent over-ordering beyond a bag's remaining capacity.
  - One-click **Copy WhatsApp Summary** formats the full participant list and ILS split in the active language.
- **Seller Dashboard (`/seller`)**
  - Protected with a seller password stored as a Cloudflare secret (`SELLER_PASSWORD`).
  - Publish new fish bags with species title, quantity, total ILS price, optional minimum order, notes, and photo upload (automatically compressed client-side and stored in D1) or image URL.
  - Edit bags, remove individual orders if someone cancels, and view bags in **Active Bags**, **Full & Ready**, and **Sold Archive** tabs.
  - **Mark as Sold** immediately removes a bag from the customer storefront and archives it (with one-click Re-open if needed).
- **Trilingual UI (`עברית` RTL, `English` LTR, `Français` LTR)**
  - Instant switcher in the header with full RTL layout support for Hebrew.

## Local Development

```bash
npm install
cp .env.example .dev.vars
# Edit .dev.vars with your local SELLER_PASSWORD and SESSION_SECRET
npm run db:migrate:local
npm run dev
```

## Deploying to Cloudflare

```bash
# 1. Apply D1 migrations remotely
npm run db:migrate:remote

# 2. Set production secrets
npx wrangler secret put SELLER_PASSWORD
npx wrangler secret put SESSION_SECRET

# 3. Build and deploy with OpenNext Cloudflare
npm run cf:deploy
```

## Contributing

Contributions, bug reports, translations, and feature ideas are warmly welcome! FishGroup is maintained by [Michael Meirovich](https://michael.meirovich.pro) and open to everyone.

1. **Fork & branch:** Fork [mmeirovich/fishgroup](https://github.com/mmeirovich/fishgroup) and create a descriptive branch from `main` (e.g. `feat/waitlist` or `fix/rtl-spacing`).
2. **Run & verify locally:** Set up `.dev.vars` from `.env.example`, run `npm run db:migrate:local` and `npm run dev`, and verify your changes compile cleanly with `npm run cf:build`.
3. **Keep it trilingual & RTL-friendly:** If you add or change UI text, update all three languages (`en`, `he`, and `fr`) in `src/lib/i18n.ts` and use logical CSS utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) so Hebrew RTL stays crisp.
4. **Keep secrets out of git:** Never commit `.dev.vars`, `.env`, or real seller passwords.
5. **Open a Pull Request:** Push your branch and open a PR targeting `main` with a short summary (and screenshots for UI changes). The `main` branch is protected — all PRs require review and approval from `@mmeirovich` (configured via `.github/CODEOWNERS`) and resolved review conversations before merging.

Not sure where to start? Feel free to open a [GitHub Issue](https://github.com/mmeirovich/fishgroup/issues) to discuss an idea or report a bug first.
