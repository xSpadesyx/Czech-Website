# Risk Register (MVP)

## 1) Content bottleneck
- **Risk:** Not enough tagged Czech media/readings to sustain adaptive recommendations.
- **Mitigation:** Ship with explicit minimum content pack target (10–20 watch + 10–20 read) and enforce metadata checklist before publish.
- **QA Gate:** New content cannot merge without passing `docs/qa-checklists.md` section 1.
- **Owner:** Content pipeline
- **Status:** Open

## 2) Linguistic metadata quality
- **Risk:** Incorrect case/aspect/lemma labels break trust and practice quality.
- **Mitigation:** Manual checklist + reviewer pass for each content item (cases/aspect/lemma), with merge-blocking defects.
- **QA Gate:** Required-field and tag-validity checks from `docs/qa-checklists.md` section 1.
- **Owner:** Data quality
- **Status:** In progress

## 3) Recommendation instability (low data)
- **Risk:** Early recommendations fluctuate or feel random.
- **Mitigation:** Conservative smoothing (`updateMasteryScore`), deterministic ordering, explicit threshold rules, explain-why labels.
- **QA Gate:** Stability + explainability checks from `docs/qa-checklists.md` section 2.
- **Owner:** Skill engine
- **Status:** In progress

## 4) UX drift from media-first
- **Risk:** Product turns into quiz worksheet app.
- **Mitigation:** Prioritize Watch/Read interaction quality before adding more drill surfaces.
- **QA Gate:** End-to-end flow checks across Watch/Read/Games/Lessons/Review/Dashboard/SkillTree/Progress/Homework.
- **Owner:** Product UX
- **Status:** In progress

## 5) Deployment fragility
- **Risk:** Local/private deployment breaks due to process/env mismatch.
- **Mitigation:** Production runbook now defines required env vars, startup order, smoke checks, and reversible rollback; process supervision options documented (systemd recommended, pm2/docker-lite optional).
- **QA Gate:** Validate runbook end-to-end on target host before release candidate.
- **Owner:** Ops
- **Status:** In progress

## 6) Private access misconfiguration
- **Risk:** Service ports are accidentally exposed publicly instead of tailnet-only/private access.
- **Mitigation:** Runbook enforces loopback binding by default, Tailscale/private access pattern, and regular `ss` + `tailscale status` verification.
- **QA Gate:** Pre-release port exposure check confirms only intended ingress path.
- **Owner:** Ops/Security
- **Status:** In progress

## 7) Backup/restore drift
- **Risk:** Backups exist but cannot be restored quickly during incident.
- **Mitigation:** Added backup scope (repo + `.env.local` + `.convex`), tar-based backup commands, and monthly restore drill with smoke validation.
- **QA Gate:** Monthly restore drill log with pass/fail and restore duration.
- **Owner:** Ops
- **Status:** In progress
