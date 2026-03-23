<!--
  STATE.md — Dashboard Template

  PURPOSE: Quick-reference showing current position in the work hierarchy.

  CRITICAL: This file is a DERIVED CACHE. It is regenerated from source-of-truth
  files (ROADMAP checkboxes, PLAN checkboxes, SUMMARY existence). Do NOT edit
  this file directly — it will be overwritten on the next state regeneration.

  SOURCE OF TRUTH:
  - Active milestone/slice: ROADMAP.md (first unchecked items)
  - Active task: PLAN.md in active slice (first unchecked item)
  - Completion: SUMMARY.md existence in task directories
  - Decisions: DECISIONS.md

  AUDIENCE: Every agent reads this FIRST when starting a session.
  It answers: "Where are we? What phase? What's next?"

  REGENERATION: This file should be regenerated after every state-advancing
  operation (task completion, slice completion, milestone completion).

  USAGE: Copy this template into your project root or state directory.
  Replace all {placeholders} with actual values. Remove these comments.
-->

# Project State

> Last updated: {YYYY-MM-DD HH:MM}
> Generated from: ROADMAP.md, active PLAN.md, DECISIONS.md

---

## Current Position

| Field | Value |
|-------|-------|
| **Active Milestone** | {milestone-id}: {milestone-title} |
| **Active Slice** | {slice-id}: {slice-title} |
| **Active Task** | {task-id}: {task-title} |
| **Current Phase** | {phase: discuss / research / plan / execute / verify / summarize / advance / reassess} |

<!--
  PHASE DETERMINATION LOGIC:
  - No PLAN.md for active scope → phase = plan (or discuss/research if those are pending)
  - PLAN.md exists, no work artifacts → phase = execute
  - Work artifacts exist, no SUMMARY.md → phase = verify (or still executing)
  - SUMMARY.md exists, no VERIFICATION-REPORT.md → phase = verify
  - VERIFICATION-REPORT.md exists with all PASS → phase = advance
  - VERIFICATION-REPORT.md exists with FAILs → phase = execute (fix round)
  - continue-here file exists → phase = execute (continuation)
-->

---

## Progress Overview

### Milestone: {milestone-id} — {milestone-title}

| Slice | Status | Tasks | Notes |
|-------|--------|-------|-------|
| {slice-01-id}: {title} | {done / in-progress / pending} | {completed}/{total} | {brief note or blank} |
| {slice-02-id}: {title} | {done / in-progress / pending} | {completed}/{total} | {brief note or blank} |
| {slice-03-id}: {title} | {done / in-progress / pending} | {completed}/{total} | {brief note or blank} |
| {slice-04-id}: {title} | {done / in-progress / pending} | {completed}/{total} | {brief note or blank} |
| {slice-05-id}: {title} | {done / in-progress / pending} | {completed}/{total} | {brief note or blank} |

<!--
  Add or remove slice rows as needed.
  Status is derived from ROADMAP.md checkbox state:
  - [x] = done
  - [ ] with active tasks = in-progress
  - [ ] with no active tasks = pending
-->

### Active Slice: {slice-id} — {slice-title}

| Task | Status | Summary |
|------|--------|---------|
| {task-01-id}: {title} | {done / in-progress / pending / blocked} | {one-line summary or blank} |
| {task-02-id}: {title} | {done / in-progress / pending / blocked} | {one-line summary or blank} |
| {task-03-id}: {title} | {done / in-progress / pending / blocked} | {one-line summary or blank} |
| {task-04-id}: {title} | {done / in-progress / pending / blocked} | {one-line summary or blank} |
| {task-05-id}: {title} | {done / in-progress / pending / blocked} | {one-line summary or blank} |

<!--
  Task status is derived from:
  - SUMMARY.md exists in task directory → done
  - continue-here file exists → in-progress (interrupted)
  - PLAN.md exists but no SUMMARY → in-progress or pending
  - Verification failed → blocked (note the failure)
-->

---

## Recent Decisions

<!--
  Pull the last 3-5 decisions from DECISIONS.md.
  These give agents quick context without reading the full register.
-->

| # | Decision | Choice | When |
|---|----------|--------|------|
| {n} | {decision-question} | {choice-made} | {date} |
| {n-1} | {decision-question} | {choice-made} | {date} |
| {n-2} | {decision-question} | {choice-made} | {date} |

---

## Blockers

<!--
  List any items preventing forward progress.
  If no blockers, state "None" explicitly — do not leave empty.
-->

| Blocker | Scope | Impact | Since |
|---------|-------|--------|-------|
| {description} | {scope-id} | {what it blocks} | {date} |

<!-- If no blockers: -->
None.

---

## Next Action

<!--
  One clear statement of what should happen next.
  This is the single most important field in STATE.md.
  A fresh agent reading only this field should know what to do.
-->

**{Next action statement}**

<!--
  Examples:
  - "Execute task m01/s02/t03: Create authentication middleware"
  - "Verify task m01/s02/t02: Check must-haves against implementation"
  - "Plan slice m01/s03: Decompose API routes into tasks"
  - "Discuss: Requirements for m01/s04 are ambiguous (see blockers)"
  - "Reassess: Slice m01/s02 verification revealed scope issues"
-->

Context needed: {brief description of what context to load, or "standard" if normal pipeline}

<!--
  Examples:
  - "Standard: load task plan + prior task summaries"
  - "Load m01/s02/t02 VERIFICATION-REPORT.md — has failures to address"
  - "Load CONTEXT.md — user decisions needed before planning"
  - "Load RESEARCH.md from m01/s03 — findings inform this task"
-->

---

## Session Notes

<!--
  Optional section for notes that don't fit elsewhere.
  Things like: "Model X is performing better for this task type",
  "Consider splitting s03 — it's larger than estimated",
  "User will be available for questions after 2pm".

  Clear this section when notes become stale.
-->

{notes or "None"}

---

<!--
  REGENERATION CHECKLIST:
  When regenerating this file, verify:
  - [ ] Active milestone matches first unchecked milestone in ROADMAP.md
  - [ ] Active slice matches first unchecked slice in active milestone
  - [ ] Active task matches first unchecked task in active slice's PLAN.md
  - [ ] Phase matches file-presence logic (see phase determination above)
  - [ ] Progress table matches ROADMAP.md checkbox counts
  - [ ] Recent decisions match last entries in DECISIONS.md
  - [ ] Blockers are current (remove resolved blockers)
  - [ ] Next action is specific and actionable
-->
