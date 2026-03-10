# Czech Platform Execution Plan (M1 → M3)

## Milestone policy
- Execute in order: M1, then M2, then M3.
- Include recommendations and risk controls from day one.
- Report completion only when all milestone DoD checks pass.

---

## M1 — Data + Core Verticals (Now)

### Scope
1. Convex schema + functions for skills/content/review/activity
2. Seed path for initial A1 data
3. Watch + Read + Review vertical slices persisted path-ready
4. Live Dashboard/Skill Tree from skill state (fallback local while backend finalizes)

### Tasks
- [x] Add Convex deps and backend folder scaffold
- [x] Create schema tables (users, skills, content, activity, saved, homework)
- [x] Create Convex functions (`skills`, `content`, `review`, `activities`, `seed`)
- [x] Add Convex provider in Next app shell
- [x] Run `npx convex dev`, generate `_generated`, validate functions
- [x] Wire Watch/Read save + activity to Convex mutations (local fallback retained)
- [x] Wire Review list and Dashboard stats to Convex queries

### Recommendations incorporated
- Rule-based skill engine first (explainable, low risk)
- Keep MVP to A1–B1, single-user optimized
- Preserve local fallback during integration to avoid velocity stalls

### Definition of Done (M1)
- Convex functions compile and run
- Seed mutation populates baseline data
- Watch/Read/Review use backend data path
- Activity mutation updates user mastery state

---

## M2 — Learning System Completion

### Scope
1. Real Watch player interactions (timed subtitle sync + loop)
2. Read quiz flow with scored submission
3. Games v1 (cases/sentence/vocab)
4. Lessons v1 modular blocks
5. Recommendation service driving dashboard cards

### Tasks
- [ ] Timed subtitle sync and replay-loop controls
- [ ] Read end-of-text quiz model + scoring mutation
- [ ] Implement 3 game modes with skill-linked results
- [ ] Lesson block model + renderers + score events
- [ ] Recommendation rules service + dashboard API

### Definition of Done (M2)
- All core modalities produce activity results
- Skill updates are based on real quiz/game outcomes
- Daily path recommendations come from backend live state

---

## M3 — Progress, Homework, Deploy Hardening

### Scope
1. Progress analytics + trend UI
2. Homework auto-bundle generation
3. Production deployment + reliability checks + backup plan

### Tasks
- [ ] Progress view (radar, streak, totals, movement)
- [ ] Weekly homework generation mutation + completion updates
- [x] Production env/process supervision runbook drafted (`docs/production-runbook.md`)
- [x] Tailscale-private deployment instructions documented (`docs/production-runbook.md`)
- [x] Backup/restore + healthcheck runbook drafted (`docs/healthcheck-backup-restore.md`)
- [ ] Deployment instructions validated on target host

### Definition of Done (M3)
- End-to-end user journey from media interaction to progress tracking works
- Private deployment is reproducible and monitored
- Risks have active mitigations in place
