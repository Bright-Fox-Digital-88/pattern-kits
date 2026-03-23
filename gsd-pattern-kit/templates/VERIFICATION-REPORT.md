<!--
  VERIFICATION-REPORT.md — Verification Report Template

  PURPOSE: Document the results of adversarial verification against
  a task's must-haves. This is the output of the Verify phase.

  CRITICAL RULES:
  1. This file is produced by a READ-ONLY verification agent.
     The verifier CANNOT fix what it finds. It can only report.
  2. Verification checks the must-haves from PLAN.md against REALITY
     (actual files, actual code, actual outputs) — NOT against the
     executor's claims in SUMMARY.md.
  3. Every must-have gets a PASS or FAIL. No "partial" or "mostly".
     If it's not fully satisfied, it's FAIL.

  AUDIENCE:
  - Orchestrator: reads the verdict to decide next action (advance or replan)
  - Gap closure pipeline: reads FAIL items to plan fixes
  - Executor (on retry): reads to understand what needs fixing
  - Humans: reads to assess quality and catch systemic issues

  LIFECYCLE:
  - Created during the Verify phase
  - Read by the orchestrator to determine next action
  - Read by the executor if fixes are needed
  - Archived after task completion

  VERIFICATION PROTOCOL:
  For each must-have in PLAN.md:
  1. EXISTS check: Does the artifact/truth/link exist?
  2. SUBSTANTIVE check: Is it real, not a stub?
  3. WIRED check: Is it connected and used?
  All three must pass for a PASS verdict.

  USAGE: Copy this template. Fill in during verification.
  The verifier agent should populate all tables and provide evidence.
  Remove comments when populated.
-->

---
type: verification-report
scope: {milestone-id}/{slice-id}/{task-id}
task_title: "{task-title}"
verified: {YYYY-MM-DD}
plan_reference: "{path-to-PLAN.md}"
verdict: {PASS / FAIL}
pass_count: {N}
fail_count: {N}
total_checks: {N}
---

# Verification Report: {task-id} — {task-title}

## Verdict: {PASS / FAIL}

<!--
  PASS: All must-haves satisfied. Task can advance.
  FAIL: One or more must-haves not satisfied. Task needs fixes.

  A single FAIL on any must-have makes the overall verdict FAIL.
-->

**Summary**: {pass_count}/{total_checks} checks passed. {fail_count} failures found.

<!--
  One-sentence summary of the overall finding.

  Examples:
  - "All 8 must-haves verified. No issues found."
  - "6/8 must-haves passed. 2 failures: missing test file and unresolved import."
  - "3/8 must-haves passed. Multiple stubs detected in core implementation."
-->

---

## Observable Truths

<!--
  Check each observable truth from the plan's must-haves section.

  For each truth:
  - State the expected truth (from PLAN.md)
  - State what was actually found (from reading files/running commands)
  - Provide evidence (file paths, command output, code snippets)
  - Give a verdict: PASS or FAIL

  IMPORTANT: Check the ACTUAL STATE, not the executor's claims.
  "SUMMARY.md says tests pass" is NOT evidence. Running the tests and
  seeing them pass IS evidence.
-->

| # | Expected Truth | Actual Finding | Evidence | Verdict |
|---|---------------|----------------|----------|---------|
| T1 | {truth from plan} | {what was actually found} | {file path, command output, or observation} | {PASS / FAIL} |
| T2 | {truth from plan} | {what was actually found} | {evidence} | {PASS / FAIL} |
| T3 | {truth from plan} | {what was actually found} | {evidence} | {PASS / FAIL} |

<!--
  EXAMPLE:

  | # | Expected Truth | Actual Finding | Evidence | Verdict |
  |---|---------------|----------------|----------|---------|
  | T1 | All tests in tests/auth/ pass | All 5 tests pass | Ran `npm test tests/auth/` — 5 passed, 0 failed | PASS |
  | T2 | TypeScript compiles without errors | Compiles clean | Ran `npx tsc --noEmit` — no errors | PASS |
  | T3 | No console.log in production code | Found 1 console.log | src/auth/validate.ts:42 — `console.log('token:', token)` | FAIL |
-->

### Truth Failures Detail

<!--
  For each FAIL verdict above, provide detailed analysis.
  What exactly failed? How severe is it? What would fix it?

  Skip this section if all truths passed.
-->

#### T{N}: {truth-title}

**Expected**: {what the plan required}
**Found**: {what actually exists}
**Evidence**:
```
{code snippet, command output, or file content showing the failure}
```
**Severity**: {critical / major / minor}
**Suggested fix**: {what needs to change — for the gap closure pipeline}

---

## Artifacts

<!--
  Check each required artifact from the plan's must-haves section.
  Apply the three-level check: EXISTS, SUBSTANTIVE, WIRED.
-->

| # | Required Artifact | EXISTS | SUBSTANTIVE | WIRED | Verdict |
|---|-------------------|--------|-------------|-------|---------|
| A1 | {artifact from plan: file path + what it must contain} | {yes/no} | {yes/no/n/a} | {yes/no/n/a} | {PASS/FAIL} |
| A2 | {artifact from plan} | {yes/no} | {yes/no/n/a} | {yes/no/n/a} | {PASS/FAIL} |
| A3 | {artifact from plan} | {yes/no} | {yes/no/n/a} | {yes/no/n/a} | {PASS/FAIL} |

<!--
  Three-level check explanation:

  EXISTS: Does the file exist at the expected path? Does it export the expected
  functions/types/components?

  SUBSTANTIVE: Is the content real, not a stub? Apply the stub detection catalog:
  - No TODO/FIXME in critical paths
  - No empty function bodies
  - No console.log-only implementations
  - No placeholder return values (null, [], {}, "placeholder")
  - No pass/noop statements where logic is expected
  - Has meaningful content (not just boilerplate)

  WIRED: Is it imported and used by expected consumers? Is it part of the
  actual execution path, not just an orphaned file?

  EXAMPLE:

  | # | Required Artifact | EXISTS | SUBSTANTIVE | WIRED | Verdict |
  |---|-------------------|--------|-------------|-------|---------|
  | A1 | src/auth/validate.ts exports validateToken() | yes | yes | yes (imported by middleware) | PASS |
  | A2 | tests/auth/validate.test.ts with 3+ test cases | yes | yes (5 cases) | n/a (test file) | PASS |
  | A3 | src/types/auth.ts exports TokenPayload type | yes | no — contains only `type TokenPayload = any` | yes (imported) | FAIL |
-->

### Artifact Failures Detail

<!--
  For each FAIL verdict above, detail which level failed and why.
  Skip this section if all artifacts passed.
-->

#### A{N}: {artifact-path}

**EXISTS**: {yes/no — did the file exist?}
**SUBSTANTIVE**: {yes/no — was it real content?}
**WIRED**: {yes/no — was it connected?}

**Failure at level**: {EXISTS / SUBSTANTIVE / WIRED}
**Detail**:
```
{code snippet or file content showing the problem}
```

**Stub patterns detected** (if SUBSTANTIVE failed):
- [ ] TODO/FIXME markers: {found / not found}
- [ ] Empty function bodies: {found / not found}
- [ ] Console.log implementations: {found / not found}
- [ ] Placeholder return values: {found / not found}
- [ ] Type assertions (`as any`): {found / not found}
- [ ] Comment-only logic blocks: {found / not found}

**Suggested fix**: {what needs to change}

---

## Key Links

<!--
  Check each required connection from the plan's must-haves section.
  These verify integration — that components are actually wired together.
-->

| # | Required Link | Status | Evidence | Verdict |
|---|-------------- |--------|----------|---------|
| L1 | {link from plan: what connects to what} | {connected / broken / missing} | {import statement, config reference, test output} | {PASS / FAIL} |
| L2 | {link from plan} | {connected / broken / missing} | {evidence} | {PASS / FAIL} |

<!--
  EXAMPLE:

  | # | Required Link | Status | Evidence | Verdict |
  |---|-------------- |--------|----------|---------|
  | L1 | src/middleware/auth.ts imports validateToken from src/auth/validate.ts | connected | Line 3: `import { validateToken } from '../auth/validate'` | PASS |
  | L2 | src/config/index.ts exports JWT_SECRET used by src/auth/validate.ts | broken | Config exports JWT_SECRET but validate.ts reads process.env directly | FAIL |
-->

### Link Failures Detail

<!--
  For each FAIL verdict above, detail what's broken.
  Skip this section if all links passed.
-->

#### L{N}: {link-description}

**Expected**: {what the plan required to be connected}
**Found**: {what actually exists}
**Evidence**:
```
{code showing the broken or missing connection}
```
**Suggested fix**: {what needs to change to establish the link}

---

## Anti-Patterns Found

<!--
  Anti-patterns detected during verification that were NOT part of the
  must-haves but are worth flagging. These are quality observations
  that may indicate deeper issues.

  Flag them but do not make them FAIL conditions (unless they violate
  a must-have). They inform the executor and planner about quality trends.
-->

| # | Pattern | Location | Severity | Description |
|---|---------|----------|----------|-------------|
| AP1 | {anti-pattern-name} | {file:line} | {warning / concern} | {brief-description} |
| AP2 | {anti-pattern-name} | {file:line} | {warning / concern} | {brief-description} |

<!--
  EXAMPLES:

  | # | Pattern | Location | Severity | Description |
  |---|---------|----------|----------|-------------|
  | AP1 | Catch-all error handler | src/auth/validate.ts:28 | warning | Catches Error instead of specific types. May swallow unexpected errors. |
  | AP2 | Hardcoded test data | tests/auth/validate.test.ts:15 | concern | Test token generated with hardcoded secret "test-secret". Consider test fixtures. |
  | AP3 | Missing error typing | src/auth/validate.ts:35 | warning | Error in catch block typed as `any`. Should be `unknown` or `Error`. |

  If no anti-patterns found, state "None found." explicitly.
-->

---

## Gaps

<!--
  Things that are missing but were not explicitly listed in must-haves.
  These represent requirements that the planner may have missed, or
  things that the executor should have known to include.

  Gaps are informational — they do not change the verdict (which is
  based strictly on must-haves). But they should be considered during
  planning of future tasks or during reassessment.
-->

| # | Gap Description | Impact | Recommendation |
|---|----------------|--------|----------------|
| G1 | {what's missing} | {how it affects the system} | {suggested action} |
| G2 | {what's missing} | {how it affects the system} | {suggested action} |

<!--
  EXAMPLES:

  | # | Gap Description | Impact | Recommendation |
  |---|----------------|--------|----------------|
  | G1 | No input sanitization on token parameter | Security risk: injection possible | Add to next task or create dedicated security task |
  | G2 | No logging when validation fails | Debugging/monitoring blind spot | Add structured logging in next iteration |
  | G3 | No JSDoc on validateToken function | Plan didn't require it, but convention expects it | Add during gap closure or next task |

  If no gaps found, state "No gaps identified." explicitly.
-->

---

## Verification Method

<!--
  Document how verification was performed. This enables reproducibility
  and helps calibrate future verification.
-->

### Tools Used

| Tool | Purpose | Command |
|------|---------|---------|
| {tool-1} | {what it checked} | {command-run} |
| {tool-2} | {what it checked} | {command-run} |

<!--
  EXAMPLE:

  | Tool | Purpose | Command |
  |------|---------|---------|
  | TypeScript compiler | Type checking | `npx tsc --noEmit` |
  | Test runner | Test execution | `npm test tests/auth/` |
  | Grep | Stub detection | `grep -rn "TODO\|FIXME\|console.log" src/auth/` |
  | File system | Artifact existence | `ls -la src/auth/ tests/auth/` |
-->

### Files Inspected

<!--
  List every file the verifier read during verification.
  This documents the verification scope.
-->

- {file-path-1}
- {file-path-2}
- {file-path-3}
- {file-path-4}
- {file-path-5}

### Verification Duration

Started: {HH:MM}
Completed: {HH:MM}
Total checks: {N}

---

## Recommendation

<!--
  Based on the verdict, what should happen next?

  If PASS: "Advance to Summarize phase."
  If FAIL: Specific recommendations for each failure.
-->

### If PASS

Advance to Summarize phase. All must-haves verified. {Any advisory notes from anti-patterns or gaps.}

### If FAIL

Priority fixes needed:

1. **{failure-id}**: {what needs to happen} — Estimated effort: {trivial / small / medium}
2. **{failure-id}**: {what needs to happen} — Estimated effort: {trivial / small / medium}

<!--
  Order by priority: critical failures first, then major, then minor.
  Include effort estimates to help the gap closure pipeline plan.

  If fixes exceed the iteration cap (round 3), recommend escalation:
  "This is round {N} of fixes. Recommend escalation to human review.
  Systemic issue: {description of the pattern in failures}."
-->

Recommended action: {fix-and-reverify / replan-task / escalate-to-human}

Fix round: {1 / 2 / 3 — which iteration of fixes this would be}

<!--
  If this is round 3 and there are still failures:
  "Fix round 3 of 3 (maximum). If verification fails again, escalate to human.
  Do NOT attempt round 4."
-->

---

<!--
  VERIFICATION REPORT QUALITY CHECKLIST:

  - [ ] Every must-have from PLAN.md has a corresponding check
  - [ ] Every check has a clear PASS or FAIL verdict (no "partial")
  - [ ] Every FAIL has detailed evidence (not just "it failed")
  - [ ] Evidence comes from actual files/commands, not executor claims
  - [ ] Anti-patterns are flagged but do not affect the verdict
  - [ ] Gaps are identified for future planning
  - [ ] Verification method is documented (reproducible)
  - [ ] Recommendation matches the verdict
  - [ ] Fix round number is tracked (for iteration cap enforcement)
-->
