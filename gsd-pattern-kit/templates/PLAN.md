<!--
  PLAN.md — Task Plan Template

  PURPOSE: Decompose a single bottom-tier work item into mechanically
  verifiable must-haves and executable steps. This file IS a prompt —
  a fresh agent receiving only this file should be able to execute the
  task without asking clarifying questions.

  THE SPECIFICITY TEST: "Could a different agent instance execute this
  plan without asking clarifying questions?" If no, the plan is not
  specific enough.

  SIZING CONSTRAINT: The plan (must-haves + steps + context) should fit
  within ~1,000 tokens. If it exceeds this, split into two tasks.
  The full injected context (STATE + prior summaries + decisions + this plan)
  should stay within ~2,500 tokens total.

  AUDIENCE: Executor agents (primary), plan-checker agents (QA),
  verifier agents (must-haves section only).

  LIFECYCLE:
  - Created by the planner agent during the Plan phase
  - Optionally reviewed by the plan-checker agent
  - Consumed by the executor agent during execution
  - Must-haves consumed by the verifier agent during verification
  - Archived after task completion (never modified after execution starts)

  USAGE: Copy this template for each bottom-tier work item.
  Fill in all sections. Remove comments before execution.
-->

---
type: plan
scope: {milestone-id}/{slice-id}/{task-id}
title: "{task-title}"
status: pending
created: {YYYY-MM-DD}
depends_on: [{list-of-task-ids-this-depends-on}]
estimated_complexity: {low / medium / high}
---

# Task: {task-id} — {task-title}

## Goal

<!--
  One sentence describing what this task achieves.
  Write in terms of outcomes, not activities.

  Bad: "Work on the authentication module"
  Good: "Create a JWT validation function that authenticates incoming requests"

  Bad: "Research API options"
  Good: "Produce a comparison of REST vs GraphQL for our data access patterns"
-->

{one-sentence-goal}

---

## Must-Haves

<!--
  CRITICAL SECTION. This is what verification checks.

  Define success BEFORE starting work. Everything here must be
  mechanically verifiable — a verifier agent (with read-only access)
  must be able to check each item by reading files or running commands.

  Three categories:
  1. Observable Truths — statements that must be true when done
  2. Artifacts — files or outputs that must exist
  3. Key Links — connections that must work

  Each must-have should be checkable with a yes/no answer.
  No subjective criteria ("code is clean"). Only objective criteria
  ("no lint warnings", "all functions have JSDoc comments").
-->

### Observable Truths

<!--
  Statements about the state of the system that must be true.
  These are verified by inspection, running commands, or testing.

  Examples:
  - "All tests in tests/auth/ pass"
  - "TypeScript compiles without errors"
  - "POST /api/auth/login returns 200 with valid credentials"
  - "No console.log statements in production code"
  - "Function handles null input without throwing"
-->

- [ ] {truth-1}
- [ ] {truth-2}
- [ ] {truth-3}

### Artifacts

<!--
  Files or outputs that must exist with substantive content.
  "Substantive" means: not a stub, not a placeholder, not a TODO.

  For each artifact, specify:
  - The file path (absolute or relative to project root)
  - What it must contain (exports, functions, sections)

  Examples:
  - "src/auth/validate.ts exists and exports validateToken(token: string): Promise<TokenPayload>"
  - "tests/auth/validate.test.ts exists with at least 3 test cases"
  - "docs/auth-flow.md exists with sequence diagram"
-->

- [ ] {artifact-1: path + what it must contain}
- [ ] {artifact-2: path + what it must contain}
- [ ] {artifact-3: path + what it must contain}

### Key Links

<!--
  Connections between components that must work.
  These verify integration, not just existence.

  Examples:
  - "src/api/routes.ts imports and uses validateToken from src/auth/validate.ts"
  - "src/config/index.ts exports JWT_SECRET referenced by src/auth/validate.ts"
  - "package.json includes jsonwebtoken as a dependency"
  - "tsconfig.json paths resolve src/auth/* imports"
-->

- [ ] {link-1: what connects to what}
- [ ] {link-2: what connects to what}

---

## Steps

<!--
  Ordered, specific, executable steps.

  Write these as instructions for an LLM agent. Use imperative mood.
  Be specific about file paths, function names, patterns to follow.

  Each step should be:
  - Concrete: "Create src/auth/validate.ts" not "implement validation"
  - Ordered: steps that depend on prior steps come after them
  - Scoped: no step reaches outside this task's territory

  Include relevant code patterns, naming conventions, or existing
  examples to follow. The executor should not have to infer style.

  SIZING: If you have more than 7-10 steps, the task may be too large.
  Consider splitting.
-->

1. **{step-1-title}**
   {detailed-instructions}
   <!--
     Example:
     1. **Read existing auth patterns**
        Read src/auth/index.ts and src/middleware/auth.ts to understand
        the existing authentication patterns. Note the error handling
        convention (AuthError class) and the token format (JWT with
        { userId, role, exp } payload).
   -->

2. **{step-2-title}**
   {detailed-instructions}
   <!--
     Example:
     2. **Create the validation function**
        Create src/auth/validate.ts with:
        - Export: validateToken(token: string): Promise<TokenPayload>
        - Use jsonwebtoken.verify() with the secret from src/config/index.ts
        - Return typed TokenPayload on success
        - Throw AuthError('INVALID_TOKEN') on failure
        - Throw AuthError('EXPIRED_TOKEN') on expiration
        Follow the error handling pattern from src/auth/index.ts.
   -->

3. **{step-3-title}**
   {detailed-instructions}

4. **{step-4-title}**
   {detailed-instructions}

5. **{step-5-title}**
   {detailed-instructions}

<!--
  Add or remove steps as needed.
  Target: 3-7 steps per task.
  Fewer than 3: the task might be trivially simple (that's fine).
  More than 7: the task might need splitting.
-->

---

## Context

<!--
  Everything the executor needs to know that isn't in the steps.
  This section prevents the executor from asking questions or
  making incorrect assumptions.
-->

### Relevant Files

<!--
  Files the executor should read before or during execution.
  Use absolute paths from project root. Include brief descriptions
  of why each file matters.
-->

| File | Why It's Relevant |
|------|------------------|
| {path-1} | {reason: contains pattern to follow, has types to import, etc.} |
| {path-2} | {reason} |
| {path-3} | {reason} |
| {path-4} | {reason} |

### Prior Decisions

<!--
  Decisions from DECISIONS.md or CONTEXT.md that affect this task.
  Reference by decision number and restate the choice briefly.

  This prevents the executor from relitigating resolved questions.
-->

| Decision # | Choice | Impact on This Task |
|-----------|--------|-------------------|
| {D-N} | {choice-made} | {how it affects execution} |
| {D-M} | {choice-made} | {how it affects execution} |

<!--
  Example:
  | D-5 | Use jsonwebtoken over jose | Import from 'jsonwebtoken', not 'jose' |
  | D-8 | Token expiry = 1 hour | Set expiresIn: '1h' in sign() calls |
-->

### Patterns to Follow

<!--
  Existing patterns in the codebase that the executor should match.
  Reference specific files and describe the pattern briefly.

  This ensures consistency across tasks.
-->

- **Error handling**: Follow the pattern in {file-path}. Use {ErrorClass} with specific error codes.
- **Naming**: {convention description, e.g., "camelCase for functions, PascalCase for types"}
- **Testing**: Follow the pattern in {test-file-path}. Use {test framework} with {assertion style}.
- **Exports**: {convention, e.g., "barrel exports via index.ts in each module directory"}

### Scope Boundaries

<!--
  Explicit statement of what the executor CAN and CANNOT modify.
  This prevents scope creep.
-->

**May modify**:
- {directory-or-file-1}
- {directory-or-file-2}

**May read but NOT modify**:
- {directory-or-file-3}
- {directory-or-file-4}

**Must NOT touch**:
- {directory-or-file-5}
- {forbidden-files}

### Dependencies

<!--
  What this task depends on from other tasks.
  Reference specific outputs (files, exports, types) not just task IDs.
-->

| From Task | What This Task Needs | Where to Find It |
|-----------|---------------------|-----------------|
| {task-id} | {specific output} | {file path} |
| {task-id} | {specific output} | {file path} |

<!--
  If this task has no dependencies, state "None — this task is independent."
-->

### What This Task Produces (for downstream)

<!--
  What downstream tasks depend on from THIS task.
  Helps the executor understand which outputs are critical interfaces
  vs. internal details.
-->

| Consumer Task | What It Needs | Interface Point |
|--------------|---------------|----------------|
| {task-id} | {specific output} | {file path or export} |
| {task-id} | {specific output} | {file path or export} |

<!--
  If nothing depends on this task's output, state "None — this is a leaf task."
-->

---

## Notes

<!--
  Any additional context that doesn't fit above.
  Known gotchas, edge cases to watch for, related discussions.
  Keep brief — if it's important enough to act on, it should be in the steps.
-->

{notes or "None"}

---

<!--
  PLAN QUALITY CHECKLIST (for plan-checker agent):

  - [ ] Goal is one sentence, outcome-focused
  - [ ] Must-haves defined BEFORE steps
  - [ ] All must-haves are mechanically verifiable (no subjective criteria)
  - [ ] Must-haves are complete (if all pass, task is done)
  - [ ] Steps are in imperative mood, specific, ordered
  - [ ] File paths are absolute or project-root-relative
  - [ ] Scope boundaries are explicit
  - [ ] Prior decisions are referenced (no relitigating)
  - [ ] Patterns to follow are identified
  - [ ] Plan fits within ~1,000 tokens (steps + must-haves + context)
  - [ ] A fresh agent could execute this without asking questions
-->
