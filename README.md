# Czech Media-First Learning Platform (MVP)

Current status: **M1 in progress** (execution plan in `docs/execution-plan.md`).

## Stack
- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4
- Convex backend (schema/functions scaffolded)

## Run locally

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
npm install
npm run dev -- --hostname 0.0.0.0 --port 3002
```

### Convex local backend (required for full M1 completion)

In a separate terminal:

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
npx convex dev
```

Then set:

```bash
NEXT_PUBLIC_CONVEX_URL=<your convex dev url>
```

in `.env.local`.

## Milestones
- M1/M2/M3 board: `docs/execution-plan.md`
- Risk controls: `docs/risk-register.md`
- Production deployment runbook (Next.js + Convex, private/Tailscale): `docs/production-runbook.md`
- Healthcheck + backup/restore runbook: `docs/healthcheck-backup-restore.md`

## What is already implemented
- App shell + route skeletons
- Watch/Read/Review interactive MVP slices
- Rule-based skill update logic
- Convex schema + function scaffolding for skills/content/review/activity/homework

## Next immediate actions (to finish M1)
1. Run Convex codegen (`npx convex dev`)
2. Connect Watch/Read/Review + Dashboard/Skill Tree to Convex queries/mutations
3. Validate seed path and end-to-end activity → mastery updates
