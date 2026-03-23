# 05 — Failure Modes

> "Assume everything will fail at some point; design so that failures are detectable, recoverable, and never silent."

This document catalogs error prevention, detection, and recovery patterns for AI agent orchestration systems. The philosophy is simple: failures are inevitable, silent failures are catastrophic, and recovery must be automated wherever possible.

---

## The Three Categories

Every error handling pattern falls into one of three categories:

| Category | When | Goal |
|----------|------|------|
| **Prevention** | Before failure occurs | Stop predictable failures from happening |
| **Detection** | During or after execution | Find failures that prevention missed |
| **Recovery** | After detection | Return the system to a working state |

Prevention reduces failure frequency. Detection reduces failure duration. Recovery reduces failure impact. You need all three.

---

## Prevention Patterns

Prevention patterns stop predictable failures before they occur. They are guardrails, not suggestions.

### Tool Restrictions as Guardrails

**The Pattern**: Remove tools that agents should not use, rather than instructing them not to use them.

**Why**: Instructions fail under pressure. Tool restrictions are absolute. A verifier without write access CANNOT corrupt the codebase, regardless of how confused it gets in a long context window.

**Implementation**:

| Agent | Restricted Tools | What This Prevents |
|-------|-----------------|-------------------|
| Verifier | Write, Edit | Verifier fixing instead of reporting |
| Researcher | Edit | Research corrupting existing artifacts |
| Plan-Checker | Write, Edit, Shell | Plan checker modifying the plan it's reviewing |
| Mapper | Write, Edit | Documentation agent modifying source code |

**Key insight**: Every tool restriction eliminates an entire class of failures. The agent does not need discipline; it needs structural impossibility.

### Scope Boundaries

**The Pattern**: Each executor is explicitly told which files it can and cannot modify. Enforce at the tool level if possible.

**Why**: Executors "helpfully" fix things in other scopes. This causes merge conflicts, breaks other tasks' assumptions, and makes verification unreliable.

**Implementation**:
```
SCOPE BOUNDARIES:

You may modify files in: src/auth/, tests/auth/
You may read (but NOT modify): src/types/, src/config/
You must NOT touch: src/api/, src/database/, any file outside src/

If you discover a problem outside your scope:
1. Document it in your execution notes
2. Do NOT fix it
3. Report it in your return status
```

**Graduated rules for boundary violations**:
1. File in your scope: Fix freely
2. File in a shared scope (types, config): Fix and report the change
3. File outside your scope: Do NOT fix. Document and report.
4. File in the forbidden list: Do NOT read, modify, or reference

### Fix Attempt Limits

**The Pattern**: Cap the number of attempts to fix any single issue at 3.

**Why**: LLMs enter fix loops where each "fix" introduces a new problem. After 3 attempts, the model is usually making the problem worse, not better. Escalation to a fresh context window (or human) is cheaper than a 10th failed attempt.

**Implementation**:
```
FIX ATTEMPT PROTOCOL:

When you encounter an error:
- Attempt 1: Diagnose and apply the minimum fix. Verify.
- Attempt 2: If Attempt 1 failed, re-diagnose from scratch. Do not layer fixes.
- Attempt 3: If Attempt 2 failed, try a fundamentally different approach.
- After Attempt 3: STOP. Report the issue with all three attempts documented.
  Return status: failed with diagnostics.

Do NOT attempt a 4th fix. The next agent will have a fresh perspective.
```

### Graduated Autonomy

**The Pattern**: Four levels of deviation from the plan, with increasing human involvement.

| Level | Trigger | Action | Example |
|-------|---------|--------|---------|
| 1: Auto-fix | Obvious, low-risk issue | Fix without asking | Missing import, lint error |
| 2: Fix and report | Non-obvious but clear fix | Apply fix, document in notes | Wrong function signature (clear from context) |
| 3: Report with recommendation | Ambiguous, reversible | Report issue, suggest fix, continue | Two valid approaches, one seems better |
| 4: Block and ask | High-risk, irreversible | Stop execution, request human input | Architecture decision, data deletion, scope change |

**Why**: Not every issue deserves the same response. Auto-fixing a missing import is obviously correct. Auto-fixing an architecture decision is obviously wrong. Graduated autonomy distinguishes between them.

### Forbidden Files List

**The Pattern**: Explicitly name files that no agent should modify.

**Why**: Some files are shared infrastructure that agents should never touch: root configuration, CI pipelines, package lock files, environment configs. Naming them prevents accidental modification.

```
FORBIDDEN FILES (DO NOT MODIFY):

- package-lock.json (managed by npm, not by agents)
- .env, .env.* (contains secrets)
- tsconfig.json (shared configuration, modify only via explicit task)
- .github/ (CI pipeline, modify only via explicit task)
- docker-compose.yml (infrastructure, modify only via explicit task)
```

### Iteration Caps

**The Pattern**: Limit revision rounds to 3 per task.

**Why**: After 3 revision rounds, one of three things is true: (1) the plan is flawed and needs replanning, (2) the task is too large and needs splitting, or (3) the executor is struggling with something that needs a different approach. None of these are solved by a 4th revision.

```
ITERATION PROTOCOL:

- Round 1: Initial execution
- Round 2: Fix issues found in verification
- Round 3: Fix remaining issues
- After Round 3: Mark task as needs-human-review, document all outstanding issues

Do NOT start Round 4. Escalate.
```

---

## Detection Patterns

Detection patterns find failures that prevention did not stop. The goal is speed — find failures as soon as possible, before they propagate.

### Three-Level Artifact Check

**The Pattern**: Check artifacts at three levels of depth.

| Level | Question | How to Check | Catches |
|-------|----------|-------------|---------|
| EXISTS | Does the artifact exist? | File system check | Missing files, forgotten outputs |
| SUBSTANTIVE | Is it real content, not a stub? | Content analysis | Placeholder implementations, TODO bodies |
| WIRED | Is it connected to the system? | Import/usage analysis | Orphaned code, unused functions |

**Why three levels**: A file can exist (EXISTS) but contain only `// TODO: implement` (not SUBSTANTIVE). It can contain real implementation (SUBSTANTIVE) but never be imported by anything (not WIRED). Each level catches a different class of silent failure.

**Implementation**:
```
VERIFICATION CHECKLIST for each must-have artifact:

1. EXISTS: Does {file-path} exist?
   - [ ] File found at expected path
   - [ ] Expected exports/functions present

2. SUBSTANTIVE: Is it real, not a stub?
   - [ ] No TODO/FIXME markers in critical paths
   - [ ] No empty function bodies
   - [ ] No console.log-only implementations
   - [ ] No placeholder return values (null, [], {}, "placeholder")
   - [ ] No pass/noop statements where logic is expected
   - [ ] Has meaningful test coverage (not just "test exists")

3. WIRED: Is it connected?
   - [ ] Imported by expected consumers
   - [ ] Used in expected code paths
   - [ ] Configuration references correct values
   - [ ] No dead code (exists but unreachable)
```

### Stub Detection Catalog

**The Pattern**: Maintain an explicit catalog of patterns that look complete but are not.

**The Catalog**:

| Pattern | Language | What It Looks Like | Why It's Dangerous |
|---------|----------|-------------------|-------------------|
| TODO comment | Any | `// TODO: implement auth check` | Looks like a note, is actually a missing feature |
| FIXME comment | Any | `// FIXME: this is wrong` | Acknowledged bug, not fixed |
| Console.log body | JS/TS | `function auth() { console.log('auth called'); }` | Function "exists" and "runs" but does nothing |
| Pass statement | Python | `def validate(): pass` | Valid Python, empty implementation |
| Empty body | Any | `function process() {}` | Syntactically valid, semantically empty |
| NotImplementedError | Python | `raise NotImplementedError()` | Explicit declaration of incompleteness |
| Trivial return | Any | `return null`, `return []`, `return {}` | Function "returns something" but it's meaningless |
| Hardcoded data | Any | `return [{ id: 1, name: "test" }]` | Looks real, is actually fake |
| Placeholder string | Any | `"placeholder"`, `"not yet"`, `"TBD"` | Looks like a real value in quick review |
| Comment-only logic | Any | `/* authentication logic goes here */` | Comment describes intent, code does not execute it |
| Catch-all handler | Any | `catch(e) { /* ignore */ }` | Error silently swallowed |
| Type assertion | TS | `as any` | Type system bypassed, bugs hidden |

**Verifier instruction**: "For each artifact in the must-haves, scan for EVERY pattern in the stub detection catalog. A single match is a FAIL, not a warning."

### Self-Check Protocol

**The Pattern**: Executors verify their own work before reporting success.

```
SELF-CHECK PROTOCOL (run before reporting success):

1. Re-read every file you created or modified
2. For each file:
   - Does it compile/parse without errors?
   - Does it contain any patterns from the stub catalog?
   - Does it match what you intended to write?
3. Run available linters or type checkers
4. Check that imports resolve (the files you import actually exist)
5. Verify that your changes don't break existing imports (nothing else imported
   a function you renamed or removed)

If ANY self-check fails: fix it (within fix attempt limits) or report partial.
Do NOT report success if self-check finds issues.
```

### Spot-Checking After Execution Waves

**The Pattern**: After each wave of parallel tasks, run quick verification before starting the next wave.

**Why**: Errors in Wave 1 propagate to Wave 2. A quick spot-check catches them before they multiply.

```
SPOT-CHECK PROTOCOL (between waves):

1. For each task in the completed wave:
   - Does SUMMARY.md exist? (completion signal)
   - Does the summary's "provides" list match the plan's must-haves?
   - Quick EXISTS check on declared artifacts

2. For cross-task dependencies:
   - Does what Task A "provides" match what Task B "requires"?
   - Do shared interfaces (types, schemas) agree?

3. Decision: proceed, replan, or block
   - All spot-checks pass: proceed to next wave
   - Minor issues: note them for Wave 2 executors to handle
   - Major issues: replan affected tasks before proceeding
```

### Three-Source Cross-Reference

**The Pattern**: At milestone boundaries, cross-reference three sources to detect drift.

| Source | What It Says | Compared To |
|--------|-------------|-------------|
| ROADMAP.md | What was planned | SUMMARY files (was it done?) |
| SUMMARY files | What was done | Actual codebase (is it true?) |
| Actual codebase | What exists | ROADMAP.md (does it match the plan?) |

**Drift types**:
- **Plan-Summary drift**: Roadmap says X, summaries do not mention X. Planned work was not done (or not summarized).
- **Summary-Reality drift**: Summary says Y was created, but Y does not exist in the codebase. Work was claimed but not completed.
- **Plan-Reality drift**: Roadmap planned Z, codebase has Z but it is different from what was planned. Implementation diverged from plan.

### Health Check with Optional Repair

**The Pattern**: A periodic health check that scans the project state for inconsistencies.

```
HEALTH CHECK:

1. STATE CONSISTENCY:
   - Does STATE.md match ROADMAP.md checkboxes?
   - Are all "done" tasks actually done (SUMMARY exists)?
   - Are all "in-progress" tasks actually in progress (PLAN exists, no SUMMARY)?

2. ARTIFACT COMPLETENESS:
   - Does every completed task have: PLAN.md, SUMMARY.md?
   - Does every completed slice have: all task SUMMARYs?
   - Are DECISIONS.md entries sequential (no gaps)?

3. GIT CONSISTENCY:
   - Are all changes committed?
   - Are there uncommitted files that should be committed?
   - Do branches exist for expected scopes?

4. OPTIONAL REPAIR (if enabled):
   - Regenerate STATE.md from source-of-truth files
   - Fix checkbox states to match SUMMARY existence
   - Flag but do not fix: missing SUMMARYs for "done" tasks
```

---

## Recovery Patterns

Recovery patterns return the system to a working state after a failure is detected. The goal is automation — recover without human intervention wherever possible.

### File-Based Crash Recovery

**The Pattern**: Update state files BEFORE performing the action, not after.

**Why**: If the system crashes between the action and the state update, state is wrong. If it crashes between the state update and the action, the state is "ahead" but the action can be retried safely.

```
STATE UPDATE PROTOCOL:

WRONG ORDER (state after action):
1. Execute task
2. Crash here = task done but state says "not started"
3. Update state

RIGHT ORDER (state before action):
1. Update state to "in-progress"
2. Execute task
3. Crash here = state says "in-progress", resume is obvious
4. Update state to "done"
```

**Recovery**: When a session starts and finds state = "in-progress" with no completion signal, it knows to resume that task. The continue-here protocol takes over.

### Session Resume via Continue-Here Files

**The Pattern**: When work is interrupted, write a checkpoint file that enables a fresh agent to continue.

**Checkpoint format**:
```yaml
---
task: {task-id}
interrupted_at: {timestamp}
phase: execution
---

## Completed
- Created src/auth/authenticate.ts with JWT validation
- Created src/auth/types.ts with User and Token interfaces
- Written tests for authenticate function (3/5 test cases)

## Remaining
- Write remaining 2 test cases (edge cases: expired token, malformed token)
- Create src/auth/index.ts barrel export
- Update src/auth/README.md with usage docs

## In Progress
- tests/auth/authenticate.test.ts is partially written (3 of 5 cases)

## Decisions Made
- Chose jsonwebtoken over jose (reason: simpler API, project already uses it)
- Token expiry set to 1 hour (from CONTEXT.md decision #3)

## Notes for Next Agent
- The test file compiles and 3 cases pass. Add the remaining 2 at the end.
- Do not modify the existing 3 test cases.
```

**Recovery**: Fresh agent receives: original PLAN.md + continue-here file. It reads both, understands what is done and what remains, and continues.

### Gap Closure Pipeline

**The Pattern**: Verification finds gaps. A pipeline automatically plans and executes fixes.

```
GAP CLOSURE FLOW:

1. Verifier produces VERIFICATION-REPORT.md with FAIL items
2. Orchestrator reads the report
3. For each FAIL:
   a. Can it be auto-fixed? (missing import, formatting issue)
      --> Auto-fix, re-verify
   b. Does it need a plan? (missing implementation, wrong approach)
      --> Generate a fix plan with must-haves
      --> Execute the fix plan
      --> Re-verify
   c. Is it beyond auto-fix? (architecture issue, requirement ambiguity)
      --> Flag for human review
4. After all fixes: run full verification again
5. If verification passes: advance state
6. If verification still fails after 3 rounds: escalate to human
```

**Key constraint**: Gap closure respects the same iteration cap (3 rounds) and fix attempt limit (3 per issue) as normal execution. Infinite fix loops are structurally impossible.

### Debug Session Persistence

**The Pattern**: When debugging a tricky issue, persist the diagnostic information so it survives context resets.

**Why**: Debugging often requires multiple attempts. If the agent's context window fills during debugging, all diagnostic work is lost. Writing diagnostic findings to a file preserves them.

```
DEBUG PERSISTENCE PROTOCOL:

When debugging:
1. Create a DEBUG-{task-id}.md file
2. After each diagnostic step, APPEND your findings to this file:
   - What hypothesis you tested
   - What evidence you found
   - Whether the hypothesis was confirmed or refuted
3. If your context runs long:
   - Write a checkpoint with current hypothesis and remaining tests
   - The next agent reads DEBUG-{task-id}.md and continues

This file is NOT a deliverable. Delete it when the bug is fixed.
```

### State Reconstruction from Artifacts

**The Pattern**: If STATE.md is corrupted or missing, reconstruct it from source-of-truth files.

**Algorithm**:
```
RECONSTRUCT STATE:

1. Read ROADMAP.md
   - Find first unchecked milestone = active milestone
   - Within that milestone, find first unchecked slice = active slice

2. Read active slice's PLAN.md
   - Find first unchecked task = active task

3. Determine phase:
   - No PLAN.md for active scope: phase = planning
   - PLAN.md exists, no execution artifacts: phase = ready-to-execute
   - Execution artifacts exist, no SUMMARY: phase = executing (or interrupted)
   - SUMMARY exists but no verification report: phase = verifying
   - Verification report exists: phase = verified (check pass/fail)
   - Continue-here file exists: phase = interrupted (resume)

4. Read recent DECISIONS.md entries (last 5-10)

5. Write reconstructed STATE.md
```

**This works because**: All state is derived from files. STATE.md is a convenience cache, not a source of truth. Reconstruction is always possible.

### Stuck Detection with Retry and Diagnostics

**The Pattern**: Detect when the system is stuck (same task failing repeatedly) and escalate.

**Stuck indicators**:
- Same task has failed verification 3+ times
- Gap closure pipeline has looped 3+ times on the same gap
- Agent returns "blocked" status for the same blocker 2+ times
- No state advancement in the last N agent invocations

**Response**:
```
STUCK DETECTION PROTOCOL:

When stuck is detected:
1. Collect diagnostics:
   - All VERIFICATION-REPORTs for the stuck task
   - All execution notes and summaries
   - The current state of the codebase (relevant files)
2. Generate a diagnostic summary:
   - What was attempted
   - What failed and why
   - Patterns in the failures
3. Determine response:
   - If the pattern suggests a plan issue: replan from scratch
   - If the pattern suggests a code issue: debug with a fresh mapper agent
   - If the pattern is unclear: escalate to human with the diagnostic summary
4. NEVER retry the same approach a 4th time
```

---

## The Error Philosophy in Practice

### Design Principles

1. **Failures are expected.** Design for them. Every agent will occasionally produce wrong output. Every file operation will occasionally fail. Every context window will occasionally produce degraded reasoning.

2. **Silent failures are catastrophic.** A failed task that is detected and recovered is a minor hiccup. A failed task that is reported as successful propagates errors downstream and contaminates everything it touches. Detection is more important than prevention.

3. **Recovery must be automated.** Manual recovery requires a human to understand the failure, determine the fix, and apply it. Automated recovery requires only detection — the fix is pre-programmed. Invest in automated recovery early.

4. **Guardrails beat discipline.** Telling an agent "do not modify files outside your scope" works most of the time. Removing the agent's ability to modify files outside its scope works all of the time. Prefer structural constraints over behavioral instructions.

5. **Limits prevent spirals.** Fix attempt limits, iteration caps, and stuck detection prevent the system from spinning endlessly on a problem it cannot solve. Escalation is not failure — it is efficient resource allocation.

### Error Handling Decision Tree

```
Error occurs
  |
  +--> Is it in the prevention catalog?
  |     Yes --> The guardrail failed. Fix the guardrail.
  |     No  --> Continue
  |
  +--> Was it detected automatically?
  |     Yes --> Good. Continue to recovery.
  |     No  --> Add detection. This is a gap in your detection patterns.
  |
  +--> Can it be recovered automatically?
  |     Yes --> Good. Verify recovery worked.
  |     No  --> Can a recovery pattern be built?
  |             Yes --> Build it. This is the most valuable work you can do.
  |             No  --> Escalate to human. Document the failure class.
  |
  +--> Has this type of error occurred before?
        Yes --> Your prevention/detection/recovery is insufficient. Improve it.
        No  --> Document it. Add to the catalog. Move on.
```

### Measuring Error System Health

Track these metrics:

| Metric | What It Tells You | Target |
|--------|-------------------|--------|
| Prevention rate | % of errors caught before execution | >80% of known error classes |
| Detection latency | How quickly errors are found after they occur | <1 pipeline cycle |
| Recovery automation rate | % of detected errors recovered without human | >90% |
| Silent failure rate | % of errors that propagated undetected | 0% (aspiration) |
| Stuck frequency | How often the system enters a stuck state | <5% of tasks |
| Escalation rate | % of errors requiring human intervention | <10% |

The most important metric is **silent failure rate**. An error that is detected and recovered is a success story. An error that propagates silently is a system design failure.

---

## Summary

Prevention, detection, and recovery are three legs of a stool. Remove any one and the system falls.

- **Prevention** through tool restrictions, scope boundaries, fix limits, graduated autonomy, forbidden files, and iteration caps.
- **Detection** through three-level artifact checks, stub detection, self-check protocols, spot-checking, cross-reference, and health checks.
- **Recovery** through file-based crash recovery, continue-here protocol, gap closure pipelines, debug persistence, state reconstruction, and stuck detection.

Build all three. Measure all three. Improve all three. The system that handles failure well is the system that actually ships.

---

## Source References

> The following files in `sources/` contain the concrete GSD implementations of concepts discussed above. Paths prefixed with `sources/gsd-2-next/` refer to the full v2 TypeScript application.

### Markdown & v1 Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Tool Restrictions as Guardrails | `sources/v1-taxonomy.js` | Each agent in `GSD_DATA.agents` has `deniedTools` array — API-level enforcement, not just instructions |
| Tool Restrictions (verifier) | `sources/v1-agents/gsd-verifier.md` | Agent denied Write and Edit tools — structurally cannot fix what it finds |
| Scope Boundaries | `sources/v1-agents/gsd-executor.md` | Deviation rules — 4 levels from auto-fix to block-and-ask, only fixes within own scope |
| Graduated Autonomy | `sources/v1-agents/gsd-executor.md` | Line 9: deviation handling — Pattern A (autonomous), Pattern B (checkpoints), Pattern C (continuation) |
| Graduated Autonomy | `sources/v1-taxonomy.js` | `agents[2]` (gsd-executor): "Deviation rules as graduated autonomy: 4 rules ranked from auto-fix to ask-human" |
| Fix Attempt Limits | `sources/v1-taxonomy.js` | `agents[2].techniques` — "3 auto-fix attempt limit" |
| Three-Level Artifact Check | `sources/v1-agents/gsd-verifier.md` | Lines 152-174: bash functions for EXISTS, SUBSTANTIVE, WIRED checks — concrete implementation |
| Stub Detection Catalog | `sources/v1-agents/gsd-verifier.md` | Line 188: `check_stubs()` — bash function scanning for TODO, console.log, empty bodies, placeholder strings |
| Three-Source Cross-Reference | `sources/v1-taxonomy.js` | `errorPhilosophy.detection` — "3-source milestone cross-reference" |
| Crash Recovery | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | Search "continue-here" — file-based crash recovery protocol |
| Crash Recovery | `sources/v2-readme-excerpt.md` | "Crash recovery" — lock files, session forensics, recovery briefing from surviving tool calls |
| Gap Closure Pipeline | `sources/v1-agents/gsd-planner.md` | Line 834: `<gap_closure_mode>` — triggered by --gaps flag, auto-plans fixes from verification failures |
| Gap Closure | `sources/v1-taxonomy.js` | `errorPhilosophy.recovery` — "Gap closure pipeline (auto-plan fixes)" |
| State Reconstruction | `sources/v1-taxonomy.js` | `errorPhilosophy.recovery` — "State reconstruction from artifacts" |
| State Reconstruction | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## State Management" — STATE.md as derived cache, reconstructable from source-of-truth files |
| Stuck Detection | `sources/v2-readme-excerpt.md` | "Stuck detection" — retries once with deep diagnostic, then stops with exact file expected |
| Error Philosophy (complete) | `sources/v1-taxonomy.js` | `errorPhilosophy` object — prevention (6 items), detection (6 items), recovery (6 items) with quote |
| Self-Check Protocol | `sources/v1-taxonomy.js` | `errorPhilosophy.detection` — "Self-check protocol after SUMMARY.md" |

### TypeScript Implementation Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Crash Recovery | `sources/gsd-2-next/src/resources/extensions/gsd/crash-recovery.ts` | Crash recovery logic — lock files, session forensics |
| Crash Recovery (auto-mode) | `sources/gsd-2-next/src/resources/extensions/gsd/auto-recovery.ts` | Auto-mode crash recovery — resume from last known good state |
| Timeout Supervision | `sources/gsd-2-next/src/resources/extensions/gsd/auto-supervisor.ts` | Soft/idle/hard timeouts — prevents runaway sessions |
| Stuck Detection / Retry | `sources/gsd-2-next/src/resources/extensions/gsd/auto-loop.ts` | Retry logic in the main loop — stuck detection and recovery |
| Verification Enforcement | `sources/gsd-2-next/src/resources/extensions/gsd/auto-verification.ts` | Verification enforcement with auto-fix retries |
| Verification Gate | `sources/gsd-2-next/src/resources/extensions/gsd/verification-gate.ts` | Structural verification gate — pass/fail enforcement |
| Budget Ceiling | `sources/gsd-2-next/src/resources/extensions/gsd/auto-budget.ts` | Budget ceiling and cost tracking — prevents runaway spending |
