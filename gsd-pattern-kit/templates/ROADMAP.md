<!--
  ROADMAP.md — Milestone Plan Template

  PURPOSE: High-level plan for a milestone. Contains the vision, success criteria,
  slice decomposition, dependencies, and boundary map.

  CRITICAL: Checkbox state is SOURCE OF TRUTH for slice completion.
  - [x] = slice is complete
  - [ ] = slice is not complete

  Do NOT mark a slice as complete unless ALL its tasks are done and verified.

  AUDIENCE: Planning agents (to plan slices), reassessment process (to check
  if the plan still makes sense), humans (to review progress).

  LIFECYCLE:
  - Created during milestone planning
  - Updated as slices complete (checkboxes)
  - Potentially revised during reassessment
  - Archived when milestone completes

  USAGE: Copy this template for each milestone. Replace {placeholders}.
  Remove these comments when the file is populated.
-->

---
type: roadmap
milestone: {milestone-id}
title: "{milestone-title}"
status: in-progress
created: {YYYY-MM-DD}
target: {YYYY-MM-DD}
slices_total: {N}
slices_complete: {n}
---

# Milestone: {milestone-id} — {milestone-title}

## Vision

<!--
  One paragraph describing what this milestone achieves when complete.
  Write for a fresh agent: if it reads only this paragraph, it should
  understand what we are building and why.

  Be specific. "Improve the system" is not a vision.
  "Ship a working authentication flow with JWT tokens, role-based access
  control, and session management" is a vision.
-->

{vision-paragraph}

---

## Success Criteria

<!--
  Milestone-level must-haves. These are the truths that must hold when
  ALL slices are complete. They are the acceptance test for the milestone.

  Format as mechanically verifiable statements. A verifier should be able
  to check each one by reading files, running commands, or testing endpoints.

  Bad: "System works well"
  Good: "All API endpoints return correct status codes for valid and invalid inputs"
-->

### Observable Truths

<!--
  Statements that must be true when the milestone is complete.
-->

- [ ] {truth-1: specific, verifiable statement}
- [ ] {truth-2: specific, verifiable statement}
- [ ] {truth-3: specific, verifiable statement}
- [ ] {truth-4: specific, verifiable statement}
- [ ] {truth-5: specific, verifiable statement}

### Required Artifacts

<!--
  Files or outputs that must exist when the milestone is complete.
-->

- [ ] {artifact-1: file path or output description}
- [ ] {artifact-2: file path or output description}
- [ ] {artifact-3: file path or output description}

### Key Integrations

<!--
  Cross-cutting connections that must work when the milestone is complete.
  These are tested by the integration checker at milestone boundaries.
-->

- [ ] {integration-1: what connects to what}
- [ ] {integration-2: what connects to what}

---

## Slices

<!--
  CHECKBOX STATE IS SOURCE OF TRUTH.

  Mark [x] only when ALL tasks in the slice are complete and verified.

  Each slice entry includes:
  - ID and title
  - One-line description of what "done" means (demoable capability)
  - Risk level (low/medium/high) — how uncertain is this work?
  - Dependencies — which other slices must complete first?
  - Task count estimate (refined during slice planning)

  Ordering: Slices should be ordered by dependency and risk.
  High-risk slices go early. Dependent slices go after their dependencies.
-->

### Phase 1: Foundation

<!--
  Group slices into phases if there are dependency waves.
  Phase 1 slices have no dependencies on other slices.
  Remove phase groupings if all slices are independent.
-->

- [ ] **{slice-01-id}: {slice-01-title}**
  - Demoable: {what can be demonstrated when this slice is done}
  - Risk: {low / medium / high} — {one-line risk description}
  - Depends on: none
  - Estimated tasks: {N}

- [ ] **{slice-02-id}: {slice-02-title}**
  - Demoable: {what can be demonstrated when this slice is done}
  - Risk: {low / medium / high} — {one-line risk description}
  - Depends on: none
  - Estimated tasks: {N}

### Phase 2: Core Features

<!--
  Phase 2 slices depend on Phase 1 slices.
-->

- [ ] **{slice-03-id}: {slice-03-title}**
  - Demoable: {what can be demonstrated when this slice is done}
  - Risk: {low / medium / high} — {one-line risk description}
  - Depends on: {slice-01-id}
  - Estimated tasks: {N}

- [ ] **{slice-04-id}: {slice-04-title}**
  - Demoable: {what can be demonstrated when this slice is done}
  - Risk: {low / medium / high} — {one-line risk description}
  - Depends on: {slice-01-id}, {slice-02-id}
  - Estimated tasks: {N}

### Phase 3: Integration & Polish

- [ ] **{slice-05-id}: {slice-05-title}**
  - Demoable: {what can be demonstrated when this slice is done}
  - Risk: {low / medium / high} — {one-line risk description}
  - Depends on: {slice-03-id}, {slice-04-id}
  - Estimated tasks: {N}

<!--
  Add or remove slices and phases as needed.
  Target: 4-10 slices per milestone.
  If you have fewer than 4, the milestone may be too small.
  If you have more than 10, consider splitting into two milestones.
-->

---

## Dependency Graph

<!--
  Visual representation of slice dependencies.
  Helps identify critical path and parallelization opportunities.

  Use ASCII art or a simple listing. Keep it simple — this is for
  quick reference, not formal documentation.
-->

```
Phase 1 (parallel):     {slice-01} ----+----> {slice-03} --+
                                       |                    |
                        {slice-02} ----+----> {slice-04} --+--> {slice-05}
```

<!--
  Critical path: the longest dependency chain determines minimum time.
  Identify it explicitly:
-->

**Critical path**: {slice-01} --> {slice-03} --> {slice-05} ({N} total tasks)

**Parallelizable**: {slice-01} and {slice-02} can execute in parallel. {slice-03} and {slice-04} can execute in parallel after their dependencies complete.

---

## Boundary Map

<!--
  What each slice PRODUCES and CONSUMES.

  This is the integration contract. The integration checker uses this
  to verify that producers and consumers agree on interfaces.

  Format:
  - Produces: capabilities, files, exports, APIs this slice creates
  - Consumes: capabilities, files, exports, APIs this slice requires from others
  - Interface: the specific connection point (type, endpoint, file)
-->

| Slice | Produces | Consumes | Interface Points |
|-------|----------|----------|-----------------|
| {slice-01-id} | {what it creates} | {nothing or external deps} | {types, files, APIs exposed} |
| {slice-02-id} | {what it creates} | {nothing or external deps} | {types, files, APIs exposed} |
| {slice-03-id} | {what it creates} | {slice-01 outputs} | {types, files, APIs exposed} |
| {slice-04-id} | {what it creates} | {slice-01 + slice-02 outputs} | {types, files, APIs exposed} |
| {slice-05-id} | {what it creates} | {slice-03 + slice-04 outputs} | {types, files, APIs exposed} |

<!--
  Example filled in:

  | Slice | Produces | Consumes | Interface Points |
  |-------|----------|----------|-----------------|
  | s01 | User model, DB schema | PostgreSQL connection | User type (src/types/user.ts) |
  | s02 | Auth functions | nothing | authenticate(), authorize() (src/auth/index.ts) |
  | s03 | API routes | User model, Auth functions | /api/users/*, /api/auth/* |
  | s04 | Middleware stack | Auth functions | authMiddleware (src/middleware/auth.ts) |
  | s05 | E2E test suite | All of the above | test/e2e/*.test.ts |
-->

---

## Risk Register

<!--
  Known risks for this milestone. Reviewed during reassessment.

  Likelihood: low / medium / high
  Impact: low / medium / high
  Mitigation: what we will do if the risk materializes
-->

| # | Risk | Likelihood | Impact | Mitigation |
|---|------|-----------|--------|------------|
| 1 | {risk-description} | {low/med/high} | {low/med/high} | {mitigation-strategy} |
| 2 | {risk-description} | {low/med/high} | {low/med/high} | {mitigation-strategy} |
| 3 | {risk-description} | {low/med/high} | {low/med/high} | {mitigation-strategy} |

---

## Reassessment Log

<!--
  Record reassessment outcomes here. After each reassessment phase,
  document what was reviewed and what (if anything) changed.

  This is append-only: add new entries, do not modify old ones.
-->

| Date | Trigger | Outcome | Changes Made |
|------|---------|---------|-------------|
| {date} | {why reassessment was triggered} | {plan holds / plan revised} | {what changed, or "none"} |

<!--
  Example:
  | 2024-01-15 | s02 completed | Plan revised | Moved auth middleware from s04 to s03 (simpler) |
  | 2024-01-18 | s03 verification failed | Plan holds | s03 tasks need re-execution, plan is correct |
-->

---

## Notes

<!--
  Anything that doesn't fit in the structured sections above.
  Architecture decisions that affect the whole milestone,
  external constraints, timeline considerations, etc.

  Keep brief. If it's a decision, put it in DECISIONS.md.
  If it's user context, put it in CONTEXT.md.
-->

{notes or "None"}
