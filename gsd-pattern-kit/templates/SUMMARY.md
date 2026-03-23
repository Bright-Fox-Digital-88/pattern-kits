<!--
  SUMMARY.md — Task Summary Template

  PURPOSE: Record what happened during task execution. This is the primary
  vehicle for context transfer between sessions, tasks, and agents.

  DUAL FORMAT:
  - YAML frontmatter: machine-readable metadata. Parsed by the orchestrator
    to build dependency graphs, determine what's available, and inject
    relevant context into downstream tasks.
  - Markdown body: human/LLM-readable narrative. Read by agents that need
    to understand what happened in detail.

  CRITICAL: SUMMARY.md existence IS the task completion signal.
  If this file exists in a task directory, the task is considered done.

  AUDIENCE:
  - Orchestrator (reads YAML frontmatter to determine what this task provides)
  - Downstream planning agents (reads frontmatter to understand dependencies)
  - Future executor agents (reads narrative for context when working on related tasks)
  - Verifier agents (reads to cross-reference claims against reality)
  - Humans (reads narrative to understand project history)

  LIFECYCLE:
  - Created during the Summarize phase, after execution and verification
  - Never modified after creation (write-once artifact)
  - Referenced by downstream tasks via "provides" and "requires" fields

  USAGE: Copy this template. Fill in all YAML fields and narrative sections.
  Remove comments before finalizing.
-->

---
# === MACHINE-READABLE METADATA ===
# All fields below are parsed by the orchestrator.
# Use consistent naming: lowercase, hyphens for multi-word.

type: summary
scope: {milestone-id}/{slice-id}/{task-id}
title: "{task-title}"
status: complete
completed: {YYYY-MM-DD}
duration: "{estimated-time-spent}"

# What capabilities or outputs this task produced.
# Other tasks reference these in their "requires" field.
# Use descriptive, grep-able names.
#
# Examples:
#   - jwt-validation-function
#   - user-database-schema
#   - api-route-handlers
#   - test-suite-for-auth
provides:
  - {capability-1}
  - {capability-2}
  - {capability-3}

# What capabilities or outputs this task depended on.
# Should match "provides" entries from upstream tasks.
#
# Examples:
#   - database-connection-config
#   - user-type-definitions
requires:
  - {dependency-1}
  - {dependency-2}

# Files or directories that were created or modified.
# Absolute paths from project root.
# Used by the orchestrator for conflict detection and scope tracking.
#
# Examples:
#   - src/auth/validate.ts
#   - tests/auth/validate.test.ts
#   - src/types/auth.ts
affects:
  - {file-path-1}
  - {file-path-2}
  - {file-path-3}
  - {file-path-4}

# The most important files produced by this task.
# A subset of "affects" — the files a downstream agent should read first.
# Limited to 3-5 files maximum.
#
# Examples:
#   - src/auth/validate.ts (main implementation)
#   - src/types/auth.ts (shared types)
key_files:
  - {file-path-1}
  - {file-path-2}
  - {file-path-3}

# Decisions made during execution that other tasks need to respect.
# Brief descriptions. Full rationale in the narrative below.
#
# Examples:
#   - "Used bcrypt over argon2 for password hashing (simpler API)"
#   - "Token payload includes role field for RBAC support"
#   - "Error codes follow HTTP status code conventions"
key_decisions:
  - "{decision-1}"
  - "{decision-2}"

# Patterns established by this task that other tasks should follow.
# These become conventions for the rest of the project.
#
# Examples:
#   - "Error handling: throw typed AuthError with code + message"
#   - "Test structure: describe(function) > it(behavior) with arrange/act/assert"
#   - "Config access: import from src/config, never read env directly"
patterns_established:
  - "{pattern-1}"
  - "{pattern-2}"

# Verification result. Did all must-haves pass?
# Reference the verification report if one exists.
verification: passed
verification_report: "{path-to-verification-report-if-exists}"

# If this task was continued from a checkpoint, reference it.
# Otherwise omit this field.
# continued_from: "{path-to-continue-here-file}"
---

# Summary: {task-id} — {task-title}

## What Was Done

<!--
  Narrative description of what was accomplished.
  Write for a future agent that needs to understand this task's output
  without reading all the source files.

  Include:
  - What was built/created/changed
  - The approach taken (briefly)
  - Any notable implementation details

  Keep it focused: 2-4 paragraphs. This is a summary, not a blow-by-blow.
  A reader should finish this section knowing what exists now that didn't
  exist before.
-->

{narrative-of-what-was-done}

<!--
  Example:

  Created the JWT validation function in src/auth/validate.ts. The function
  takes a raw token string, verifies it against the JWT secret from config,
  and returns a typed TokenPayload object containing userId, role, and
  expiration timestamp.

  Error handling follows the AuthError pattern established in src/auth/index.ts:
  specific error codes for INVALID_TOKEN (malformed or wrong signature) and
  EXPIRED_TOKEN (valid signature but past expiration). Both throw AuthError
  instances that the middleware can catch and convert to HTTP responses.

  Added 5 test cases covering: valid token, expired token, malformed token,
  missing token, and token with wrong secret. All tests pass.
-->

---

## Key Decisions

<!--
  Decisions made during execution with rationale.
  These are the choices that downstream tasks need to know about.

  Format: Decision, then rationale, then impact.

  Reference the decision number if it was added to DECISIONS.md.
-->

### {decision-1-title}

**Decision**: {what was decided}
**Rationale**: {why this choice over alternatives}
**Impact**: {what downstream tasks need to know}

<!--
  Example:

  ### Token Validation Library

  **Decision**: Used jsonwebtoken over jose for JWT validation.
  **Rationale**: jsonwebtoken is already a project dependency (used in
  src/auth/sign.ts). Adding jose would introduce a second JWT library
  with different APIs and potentially different behavior. Consistency
  outweighs jose's slightly better TypeScript support.
  **Impact**: All token operations in this project should use jsonwebtoken.
  Do not introduce jose.
-->

### {decision-2-title}

**Decision**: {what was decided}
**Rationale**: {why}
**Impact**: {what downstream tasks need to know}

---

## Patterns Established

<!--
  Patterns that this task established or followed that downstream tasks
  should replicate. These become project conventions.

  Be specific enough that an agent can follow the pattern without reading
  this task's source code.
-->

### {pattern-1-name}

{description-of-pattern}

File to reference: `{file-path}`

<!--
  Example:

  ### Error Handling Pattern

  All auth errors throw AuthError with a specific code:
  - AuthError('INVALID_TOKEN') for malformed or wrong-signature tokens
  - AuthError('EXPIRED_TOKEN') for valid tokens past expiration
  - AuthError('UNAUTHORIZED') for missing tokens

  The middleware in src/middleware/error.ts catches AuthError and converts
  to HTTP responses: INVALID_TOKEN → 401, EXPIRED_TOKEN → 401,
  UNAUTHORIZED → 401.

  File to reference: `src/auth/validate.ts`
-->

### {pattern-2-name}

{description-of-pattern}

File to reference: `{file-path}`

---

## What's Next

<!--
  Context for the next task or the next session.
  What should the next agent know? What was deferred?
  What would you tell a colleague taking over?

  Keep it brief: 1-2 paragraphs or a short list.
-->

{what-comes-next-and-what-context-they-need}

<!--
  Example:

  The next task (t03) should create the auth middleware that uses
  validateToken. The middleware should:
  - Call validateToken on the Authorization header
  - Set req.user from the returned TokenPayload
  - Call next() on success, send 401 on failure

  Note: The auth middleware should use the AuthError codes from this task
  to determine the HTTP response. Do not create new error types.
-->

---

## Issues and Caveats

<!--
  Anything that didn't go perfectly. Known limitations. Edge cases
  that were deferred. Technical debt introduced.

  Be honest. A future agent or human needs to know what to watch for.

  If there are no issues, state "None" explicitly.
-->

{issues-and-caveats-or-"None"}

<!--
  Example:

  - Token refresh is not implemented yet (out of scope for this task,
    planned for s02/t05). Current tokens expire after 1 hour with no
    refresh mechanism.
  - Error messages are in English only. Internationalization is deferred
    to milestone 2.
  - The test for "token with wrong secret" uses a hardcoded test secret.
    This works but could be more robust with a test fixture.
-->

---

## Verification Notes

<!--
  Brief notes from verification. Did everything pass on the first try?
  Were there fixes needed? What did the verifier flag?

  If verification passed cleanly, a one-liner is fine.
  If there were issues, document them for learning.
-->

{verification-outcome}

<!--
  Examples:

  Clean pass:
  "All must-haves verified on first attempt. No issues found."

  With fixes:
  "First verification found missing JSDoc on validateToken. Fixed in
  round 2. All must-haves passed after fix. See VERIFICATION-REPORT.md
  for details."

  Escalated:
  "Verification found that the expired token test was flaky (timing-dependent).
  Flagged for human review. All other must-haves passed."
-->

---

<!--
  SUMMARY QUALITY CHECKLIST:

  - [ ] YAML frontmatter has all required fields
  - [ ] provides list accurately describes what was created
  - [ ] requires list matches upstream task provides
  - [ ] affects list includes ALL modified files
  - [ ] key_files list is limited to 3-5 most important
  - [ ] key_decisions are specific and actionable
  - [ ] patterns_established can be followed without reading source
  - [ ] Narrative explains what exists now (not just what was done)
  - [ ] Issues and caveats are honest (no "everything is perfect")
  - [ ] What's Next gives the successor enough context to start
  - [ ] Total narrative length: 200-500 words (concise but complete)
-->
