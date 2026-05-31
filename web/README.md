# Skill Market — Web App

The marketplace web app. Reads skill packs from `../packs/` at build time and renders browse + detail pages.

## What's in V1

- **`/`** — Hero + how-it-works + featured packs
- **`/packs`** — Browse all packs (cards with role, agents, compatibility badges)
- **`/packs/[id]`** — Pack detail page rendering `pack.yaml`: compatibility, the team, inputs/outputs, required tools, install command, metadata

There is no database. Packs are loaded from the filesystem by [`lib/packs.ts`](./lib/packs.ts), parsed from `pack.yaml`, and statically generated at build time. To add a pack, drop a directory under `../packs/` and rebuild.

## Not in V1

- Search / filters
- User accounts
- Pack submission UI
- Reviews and ratings
- Payments

These are intentionally deferred — see the root `README.md` for roadmap.

## Local dev

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Production build

```bash
npm run build
npm start
```

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- `yaml` for pack.yaml parsing

## Node version note

This was scaffolded against Node v19.6.0. If you're on a newer Node and the SWC binary fails to load, run:

```bash
npm install @next/swc-darwin-arm64@14.2.33 --no-save --force
```

Replace the platform suffix to match your machine.

## Layout

```
web/
├── app/
│   ├── layout.tsx              Shared header + footer
│   ├── page.tsx                Homepage
│   ├── globals.css
│   └── packs/
│       ├── page.tsx            Browse all
│       └── [id]/
│           └── page.tsx        Pack detail
└── lib/
    └── packs.ts                Reads + parses packs from ../packs/
```
