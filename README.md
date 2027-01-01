# Alder

Multi-currency consumer neobank and personal finance web app across **USD**, **GBP**, **EUR**, and **NGN**.

Live demo: https://alder-fintech.vercel.app

## Routes

- **`/`** — Editorial landing page with multi-currency balance overview, interactive product preview (`Cashflow`, `Pockets`, `Cards`, `Transfers`), contactless checkout lifestyle split, mid-market FX converter wired to `GET /api/fx/quote`, fee schedule comparison, studio card finish selector, and safeguarding rail.
- **`/app`** — Interactive personal finance workspace with a collapsible desktop sidebar, URL-synced currency/category/search/tab state, proportional Pocket allocation rail, labelled Recharts 6-month cashflow chart, searchable ledger (desktop table and mobile stacked rows) with slide-over receipt drawer, Send Money modal, Pocket creation/fund transfers, and persisted card controls.
- **`/open`** — Account onboarding form with card finish query pre-selection and Zod v4 server-side validation via `POST /api/applications`.
- **`/sign-in`** — 50/50 split-screen sign-in page with password visibility toggle, quick link into the live demo workspace, and reduced-motion highlight rotation.

## API Endpoints

- `GET /api/ledger` — Fetch balances, Pockets, cards, transactions, and 6-month cashflow series.
- `POST /api/transfers` — Zod-validated transfer across `ACH`, `Faster Payments`, `SEPA Instant`, and `NIP` using integer minor units.
- `POST /api/pockets` & `PATCH /api/pockets/[id]` — Create Savings Pockets and move funds to/from checking.
- `PATCH /api/cards/[id]` — Update freeze state, online/contactless/international toggles, and monthly spending limits.
- `GET /api/fx/quote` — Deterministic `BigInt` cross-rate mid-market FX quotes with fee and bank-markup comparison.
- `POST /api/applications` — Validate and record account applications.

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19 & TypeScript (strict)
- Tailwind CSS v4 with OKLCH design tokens
- Zod v4 validation, integer minor-unit money math, and `BigInt` FX cross-rates
- Recharts, Lucide React, and Motion

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Production build:

```bash
npx tsc --noEmit && npm run build
npm run start
```

Note: Demonstration data is stored in `data/ledger.json` locally and `/tmp/alder-ledger.json` (with an in-memory fallback) on Vercel serverless deployments.
