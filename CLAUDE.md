# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — dev server (localhost:3000)
- `npm run build` / `npm start`
- `npm run lint` — ESLint 9 flat config (`eslint.config.mjs`)
- `npx prisma migrate dev` / `npx prisma generate` (generate also runs on `postinstall`)
- `npm run seed` — runs `prisma/seed.ts`

There is no test suite.

## Stack

Next.js 16 App Router, React 19, TypeScript, Tailwind 3 + shadcn/ui (`components/ui`, `components.json`), Prisma 5 on PostgreSQL. Path alias `@/*` → repo root.

Next 16 specifics already in use here: route-handler/page `params` is a `Promise` (`await params`), and middleware is `proxy.ts` exporting `proxy()` (not `middleware.ts`).

## Architecture

PC-building shop ("Rakitin"): a public landing page plus an admin panel for managing components, builds, prebuilt PCs, banners and service invoices.

- **Public site**: `app/page.tsx` composes sections from `components/component/test/*`; `app/GamingPc`, `app/WorkstationPc` list prebuilt PCs.
- **Auth**: `app/api/admin/login` checks `ADMIN_USERNAME`/`ADMIN_PASSWORD` env vars and sets an HMAC-signed `token` cookie (`lib/auth.ts`, `ADMIN_SECRET`). `proxy.ts` guards `/admin/*` and `/api/*`; the public allowlist is `isPublicApi()` there (catalog GETs, `POST /api/builds`, login). A new endpoint the public site calls must be added to that allowlist.
- **The database is production-only.** There's no staging DB, so `npm run dev` reads and writes live data.
- **Generic component CRUD**: `app/api/[slug]/route.ts` and `app/api/[slug]/id/[id]/route.ts` map a slug (`casing`, `processor`, `gpu`, `ram`, `monitor`, …) to a Prisma model via a `modelMap`. `app/admin/database/[slug]` is the matching generic admin UI. Adding a new part type means adding the Prisma model and extending both `modelMap`s (and the `Slug` type).
- **Compatibility filters**: `api/motherboard/[socket]`, `api/processor/[brand]`, `api/ram/[type]`, `api/casing/[form_factor]` serve the PC builder.
- **Builds**: the `build` model stores each part as a denormalized string name + `<part>Price` column (fixed slots like `fan1..4`, `accessories1..5`, `storage1..2`, `monitor1..2`) and `service` as JSON — not foreign keys.
- **Images**: uploaded via multipart `formData` in route handlers to Vercel Blob through `lib/storage.ts` (`uploadImage`, `deleteImage`; store `rakitinid-blob`, `BLOB_READ_WRITE_TOKEN`). The old DigitalOcean Space (`rakitin-space`) no longer exists, so `lib/s3.ts` and `DO_SPACES_*` are unused by uploads. New remote image hosts must be added to `images.remotePatterns` in `next.config.mjs` (image optimization is disabled).
- **Invoices**: PDF generated with `@react-pdf/renderer` in `components/InvoicePdf.tsx`, rendered under `app/admin/service/invoice/[id]`.
- **Database client**: every route imports the shared client from `lib/prisma.ts` (`import { prisma } from "@/lib/prisma"`). Don't call `new PrismaClient()` in a route or call `$disconnect()` per request: each client opens its own connection pool, and the hosted Postgres has a small connection limit. `lib/prisma.ts` also caps each instance at one connection (`connection_limit=1`, set in code, overriding `DATABASE_URL`), because the free Aiven plan has 20 connections with some reserved and Vercel runs many instances at once.
