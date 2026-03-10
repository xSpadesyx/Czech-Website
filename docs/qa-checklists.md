# QA Checklists (M3 Risk/Quality Pass)

This file is the practical QA gate for Czech MVP surfaces and learning logic.

---

## 1) Czech linguistic metadata quality checklist (Watch/Read content)

Applies to token metadata in:
- `src/lib/watch-data.ts` (`SubtitleToken`)
- `src/lib/read-data.ts` (`ReaderToken`)

### 1.1 Required-field gate (per token)
- [ ] `text` is present and non-empty.
- [ ] `lemma` is present and non-empty.
- [ ] `translation` is present and non-empty.
- [ ] `partOfSpeech` is one of: `noun | verb | adj | pron | adv | other`.
- [ ] If `partOfSpeech` is `noun` or `verb`, `grammar` is present.

### 1.2 Lemma quality gate
- [ ] Lemma is dictionary/base form (not just copied inflected token form unless genuinely identical).
- [ ] Reflexive verbs include reflexive particle in lemma when relevant (e.g., `učit se`, `objednat si`).
- [ ] Multi-word lemma is allowed when it is lexicalized (e.g., `dobrý den`, `dát si`), but avoid accidental phrase capture.
- [ ] Capitalization is intentional (proper names can stay capitalized, common lemmas should be lowercase).

### 1.3 Case-tag quality gate (nouns/pronouns/adjectival forms)
Use explicit case names in `grammar` string and keep singular/plural/gender when needed.

Allowed case labels:
- `nominative`
- `genitive`
- `dative`
- `accusative`
- `vocative`
- `locative`
- `instrumental`

Checklist:
- [ ] Case label exists and is one of allowed labels.
- [ ] Number is specified where relevant (`singular` / `plural`).
- [ ] Gender appears when relevant (`masculine animate`, `masculine inanimate`, `feminine`, `neuter`).
- [ ] Case agrees with usage in sentence context (not only dictionary guess).

### 1.4 Aspect-tag quality gate (verbs)
Use only:
- `perfective`
- `imperfective`

Checklist:
- [ ] Verb `grammar` includes tense/mood info when known (`present`, etc.).
- [ ] Verb `grammar` includes exactly one aspect tag (`perfective` or `imperfective`).
- [ ] Aspect tag matches lemma semantics (e.g., `jít` imperfective, `objednat si` perfective).

### 1.5 Consistency gate (per item)
- [ ] `grammarFocus` on content item is consistent with token-level evidence in the same item.
- [ ] `skillIds` include at least one skill that aligns with grammar focus.
- [ ] No contradictory grammar tags for the same token occurrence.

### 1.6 Lightweight validation runbook (no new infra required)
1. Manual pass on every new content item before merge.
2. Spot-check at least 10 tokens/item (or all tokens if fewer than 10).
3. Second reviewer checks only linguistic tags (not UI), focusing on cases/aspect/lemma.
4. Block merge if any of these are wrong:
   - missing lemma
   - missing/invalid case tag on noun token with grammar target
   - missing/invalid aspect tag on verb token with grammar target

Optional quick text scans:
```bash
# find tokens with grammar but no lemma nearby in data files (heuristic)
rg -n "grammar:" src/lib/watch-data.ts src/lib/read-data.ts

# enumerate aspect labels used
rg -n "perfective|imperfective" src/lib/watch-data.ts src/lib/read-data.ts

# find case labels used
rg -n "nominative|genitive|dative|accusative|vocative|locative|instrumental" src/lib/watch-data.ts src/lib/read-data.ts
```

---

## 2) Recommendation stability + explainability checks

Applies to `src/lib/skill-engine.ts` (`recommendTodayPath`, `updateMasteryScore`).

### 2.1 Stability checks
- [ ] **Deterministic output:** same input node set/order produces same recommendation payload.
- [ ] **No random jumps:** tiny score change should not fully reshuffle all picks unless threshold boundary is crossed.
- [ ] **Threshold behavior is explicit:** transitions around `< 40` and `> 70` are intentional and testable.
- [ ] **Tie-handling documented:** equal mastery scores do not create non-deterministic ordering.
- [ ] **Bounded updates:** mastery score updates always remain in `[0, 100]` after repeated activity updates.

### 2.2 Explainability checks
- [ ] Response includes `explain.weak`, `explain.maintenance`, and `explain.media`.
- [ ] Every selected item has at least one human-readable reason.
- [ ] Reason text references concrete rule boundaries (`below 40`, `above 70`) rather than vague labels.
- [ ] Media pick reason explicitly states listening/media rationale.

### 2.3 Edge-case checks
- [ ] Empty node list does not crash recommendation path.
- [ ] Node list with no `listening` domain still returns valid media fallback.
- [ ] All-strong and all-weak datasets return coherent (not contradictory) explanations.

---

## 3) End-to-end verification checklist (surface-by-surface)

Use this before milestone sign-off. Mark each row Pass/Fail with notes.

### Home
- [ ] Home renders without runtime errors.
- [ ] "Today's Path" shows weak/maintenance/media picks.
- [ ] Links navigate correctly to Dashboard/Skill Tree/Watch/Read/Games/Progress.

### Watch
- [ ] Watch item renders subtitle lines and token interactions.
- [ ] Token click reveals lemma/translation/grammar metadata.
- [ ] Save-to-review action adds token to review store/path.
- [ ] Activity event updates skill state (local or backend path used by current build).

### Read
- [ ] Reading sentence/token interactions render correctly.
- [ ] Parallel translation toggle works.
- [ ] Save-to-review from Read works and de-duplicates sensibly.
- [ ] Read quiz submission records outcome and impacts mastery path.

### Games
- [ ] All 3 game loops load and can be completed.
- [ ] Game completion logs scored result to skill engine/state.
- [ ] Failed/partial attempts do not produce invalid scores.

### Lessons
- [ ] Lesson modules load with expected blocks.
- [ ] Completion scoring is emitted and persisted to learning state.
- [ ] Lesson-linked skills are reflected in downstream recommendations.

### Review
- [ ] Unified queue contains saves from both Watch and Read.
- [ ] Item states (new/known/again) update without corruption.
- [ ] Review interactions influence mastery in expected direction.

### Dashboard
- [ ] Current mastery summary loads from active data path.
- [ ] Recommended cards/path align with `recommendTodayPath` logic.
- [ ] Recommendation explanation text is visible and understandable.

### Skill Tree
- [ ] Nodes render with mastery bands (weak/medium/strong).
- [ ] Band coloring/labels match score thresholds.
- [ ] Updates after activity are reflected without manual data edits.

### Progress
- [ ] Progress page loads without broken placeholders or crashes.
- [ ] Metrics/radar/streak placeholders match current implemented scope.
- [ ] No misleading fake precision (clearly marked MVP where placeholder).

### Homework
- [ ] Homework page loads and communicates current MVP behavior clearly.
- [ ] Weekly bundle assumptions match current backend capability.
- [ ] No UI element implies "generated" if generation is not implemented yet.

---

## 4) Known current quality gaps (found in this pass)

1. **Metadata structure is string-based**
   - `grammar` is currently free text, which makes strict validation difficult.
   - Practical next step: introduce a normalized metadata object (case/aspect/number/gender as enums) when moving beyond MVP.

2. **No automated metadata validator in repo yet**
   - Checklist exists, but enforcement is manual.
   - Practical next step: add a lightweight TS script (`scripts/validate-linguistics.ts`) to fail CI on invalid tags.

3. **Recommendation QA lacks dedicated unit tests**
   - Rule logic is simple/explainable, but stability checks are not encoded as tests.
   - Practical next step: add unit tests for threshold edges, ties, and deterministic ordering.

4. **Progress/Homework remain placeholder-heavy**
   - Surface checks can verify rendering and messaging, but not full feature outcomes.
   - Practical next step: keep placeholder messaging explicit until mutations/UI are live.
