<!--
  DECISIONS.md — Append-Only Decision Register

  PURPOSE: Record every significant decision made during the project.
  This is the canonical source of "why was it done this way?" for any
  agent or human who encounters a choice they don't understand.

  CRITICAL RULE: APPEND ONLY. Never edit or delete existing rows.

  If a decision is revised:
  - Add a NEW row with the new decision
  - Reference the old decision number in the new row's rationale
  - Example: "Supersedes D-5. Changed because..."

  This preserves the decision history and makes it possible to understand
  how thinking evolved over time.

  AUDIENCE:
  - Executor agents: check before making choices (is this already decided?)
  - Planner agents: reference in plans to prevent relitigating
  - Verifier agents: confirm implementations match decisions
  - Humans: understand project history and rationale

  LIFECYCLE:
  - Created at project start (empty table)
  - Appended to throughout the project
  - Never modified, never truncated
  - Referenced by PLAN.md (prior decisions section) and SUMMARY.md (key_decisions)

  WHEN TO ADD AN ENTRY:
  - Choosing between two valid approaches
  - Establishing a convention that future tasks should follow
  - Deferring a feature or scope item
  - Accepting a tradeoff (choosing speed over completeness, etc.)
  - User makes a preference known (from Discuss phase)
  - Overriding or revising a previous decision

  WHEN NOT TO ADD AN ENTRY:
  - Obvious implementation details with only one reasonable choice
  - Choices dictated by existing patterns (following convention is not a decision)
  - Temporary debugging choices (not worth recording)

  USAGE: Copy this template to your project. Add rows as decisions are made.
  Never remove these instructions until the project is complete.
-->

# Decision Register

> **Rule**: Append only. Never edit existing rows. If a decision changes, add a new row referencing the old one.

---

## Decisions

<!--
  Column definitions:

  #         - Sequential decision number (D-1, D-2, ...). Never reuse numbers.
  When      - Date the decision was made (YYYY-MM-DD)
  Scope     - Which scope this applies to ({milestone-id}/{slice-id}/{task-id}
              or "project" for project-wide decisions)
  Decision  - The question that was answered (framed as a choice)
  Choice    - What was chosen
  Rationale - Why this choice over alternatives (brief but specific)
  Revisable - Can this be changed later without major rework? (yes/no/costly)

  Keep each cell brief. If rationale needs more than 2 sentences,
  add a "Detail" section below the table referencing the decision number.
-->

| # | When | Scope | Decision | Choice | Rationale | Revisable? |
|---|------|-------|----------|--------|-----------|------------|
| D-1 | {YYYY-MM-DD} | {scope} | {What choice was made?} | {The chosen option} | {Why this over alternatives} | {yes / no / costly} |

<!--
  EXAMPLES (remove when populating with real decisions):

  | # | When | Scope | Decision | Choice | Rationale | Revisable? |
  |---|------|-------|----------|--------|-----------|------------|
  | D-1 | 2024-01-10 | project | Which JWT library to use? | jsonwebtoken | Already in deps, team familiar, adequate TypeScript support | costly |
  | D-2 | 2024-01-10 | project | Password hashing algorithm? | bcrypt | Standard, well-audited, project has no argon2 deps | costly |
  | D-3 | 2024-01-11 | m01/s01 | Database ORM? | Prisma | Type-safe queries, migration support, existing schema.prisma | costly |
  | D-4 | 2024-01-12 | m01/s01/t02 | User ID format? | UUIDv4 | No sequential IDs (security), standard format, Prisma native support | no |
  | D-5 | 2024-01-12 | m01/s02 | Token expiry duration? | 1 hour | Balance security (short-lived) vs UX (don't expire mid-session) | yes |
  | D-6 | 2024-01-15 | m01/s03 | API versioning strategy? | URL prefix (/api/v1/) | Simple, explicit, easy to add v2 later | costly |
  | D-7 | 2024-01-18 | m01/s03 | Error response format? | { error: { code, message, details } } | Consistent structure, machine-parseable, includes debug info | yes |
  | D-8 | 2024-01-20 | project | Supersedes D-5. Token expiry? | 2 hours | 1 hour caused too many re-auth prompts in testing. 2 hours acceptable risk. | yes |
-->

---

## Decision Detail

<!--
  For decisions that need more explanation than fits in a table cell,
  add detail sections here. Reference the decision number.

  This is optional — most decisions are simple enough for the table alone.
  Use this for architectural decisions, technology choices, or anything
  where future agents need to understand the full reasoning.
-->

### D-{N}: {decision-title}

<!--
  Structure:
  - Context: what situation led to this decision
  - Options considered: what alternatives existed
  - Analysis: pros/cons of each option (brief)
  - Choice: what was chosen and why
  - Consequences: what this decision implies for future work
-->

**Context**: {what-situation-led-to-this-decision}

**Options considered**:
1. {option-1}: {brief-description}
2. {option-2}: {brief-description}
3. {option-3}: {brief-description}

**Analysis**:
| Option | Pros | Cons |
|--------|------|------|
| {option-1} | {pros} | {cons} |
| {option-2} | {pros} | {cons} |
| {option-3} | {pros} | {cons} |

**Choice**: {option-N} — {one-sentence-rationale}

**Consequences**:
- {consequence-1: what this means for future tasks}
- {consequence-2: what this means for future tasks}

<!--
  EXAMPLE:

  ### D-3: Database ORM

  **Context**: The project needs database access for user management,
  session storage, and audit logging. Need to choose an ORM/query builder.

  **Options considered**:
  1. Prisma: Type-safe ORM with migration support
  2. Drizzle: Lightweight type-safe query builder
  3. Raw SQL with pg driver: Maximum control, no abstraction

  **Analysis**:
  | Option | Pros | Cons |
  |--------|------|------|
  | Prisma | Type-safe, migrations, schema-first | Heavy, slow cold start, opinionated |
  | Drizzle | Lightweight, fast, SQL-like | Newer, smaller ecosystem, manual migrations |
  | Raw SQL | Full control, no overhead | No type safety, manual everything, error-prone |

  **Choice**: Prisma — type safety and migration support outweigh the
  overhead for this project's scale. Schema-first design aligns with
  our file-system-as-database philosophy.

  **Consequences**:
  - All database queries go through Prisma client
  - Schema changes go through prisma migrate
  - schema.prisma is a forbidden file (only modified by explicit tasks)
-->

---

## Revision History

<!--
  Track which decisions have been superseded.
  This makes it easy to find the CURRENT decision on a topic
  without reading every row.
-->

| Original | Superseded By | Topic | Date |
|----------|--------------|-------|------|
| {D-N} | {D-M} | {topic} | {date-of-revision} |

<!--
  EXAMPLE:
  | D-5 | D-8 | Token expiry duration | 2024-01-20 |

  To find the current decision on token expiry: look at D-8 (not D-5).
-->

---

## Quick Reference: Active Decisions

<!--
  Optional section: a filtered view showing only the CURRENT (non-superseded)
  decisions. Regenerate this when decisions are revised.

  This is a DERIVED VIEW — regenerate it, don't edit it directly.
  If it conflicts with the main table, the main table wins.
-->

| # | Topic | Current Choice |
|---|-------|---------------|
| D-1 | {topic} | {choice} |

<!--
  Regeneration: Copy all decisions from the main table EXCEPT those
  that appear in the "Original" column of the Revision History.
-->

---

<!--
  DECISION REGISTER MAINTENANCE:

  - Never reuse decision numbers
  - Never edit existing rows (append new rows to revise)
  - Add detail sections only for complex decisions
  - Keep the revision history current
  - Reference decisions by number in PLAN.md and SUMMARY.md
  - When in doubt, record the decision. It's cheaper to have too many
    decisions recorded than to have future agents relitigate a choice
    because they didn't know it was already made.
-->
