<!--
  CONTEXT.md — User Decisions and Agent Discretion Template

  PURPOSE: Capture user preferences, pre-decisions on gray areas, areas
  where agents have discretion to decide without asking, and ideas that
  are deferred for later consideration.

  WHY THIS EXISTS: Without this file, executor agents block on ambiguous
  requirements. They either guess (risky) or ask the user (slow). CONTEXT.md
  pre-answers the questions that agents are likely to ask, so execution
  flows without interruption.

  AUDIENCE:
  - Planner agents: read to understand constraints before decomposing work
  - Executor agents: read to avoid blocking on ambiguous requirements
  - Verifier agents: read to understand what "correct" means for gray areas

  LIFECYCLE:
  - Created during the Discuss phase (or at project start)
  - Updated whenever new gray areas are identified
  - Referenced by PLAN.md (prior decisions context section)
  - Active throughout the project lifetime

  THREE SECTIONS:
  1. Implementation Decisions — User-made choices on ambiguous requirements
  2. Agent's Discretion — Boundaries where agents decide without asking
  3. Deferred Ideas — Things to consider later, not now

  USAGE: Copy this template. Fill in during Discuss phase. Update as new
  gray areas emerge. Remove these comments when populated.
-->

---
type: context
scope: {milestone-id or "project"}
created: {YYYY-MM-DD}
last_updated: {YYYY-MM-DD}
---

# Context: User Decisions and Agent Discretion

> This file captures pre-made decisions and discretion boundaries.
> Agents: read this before asking questions. Your answer may already be here.

---

## 1. Implementation Decisions

<!--
  These are decisions the USER has made about ambiguous requirements.
  They are binding — agents must follow them.

  For each decision:
  - State the gray area (what was ambiguous)
  - State the user's choice
  - State the rationale (if provided)

  These differ from DECISIONS.md entries because they come from the user
  (in Discuss phase), not from agents during execution. They may be
  duplicated in DECISIONS.md for completeness, but this file is the
  quick-reference for agents.
-->

### Architecture & Design

<!--
  Choices about system architecture, patterns, technology selections
  that affect multiple tasks.

  Examples:
  - "Use REST, not GraphQL"
  - "Monorepo, not multi-repo"
  - "Server-side rendering, not SPA"
  - "PostgreSQL, not MongoDB"
-->

| Area | Decision | Rationale |
|------|----------|-----------|
| {area-1} | {user's-choice} | {why, or "user preference"} |
| {area-2} | {user's-choice} | {why, or "user preference"} |
| {area-3} | {user's-choice} | {why, or "user preference"} |

<!--
  Example filled in:

  | Area | Decision | Rationale |
  |------|----------|-----------|
  | API style | REST with JSON responses | Simpler than GraphQL for this project's needs |
  | Database | PostgreSQL with Prisma ORM | Type safety, migration support, team familiarity |
  | Auth | JWT with httpOnly cookies | Standard approach, no session server needed |
  | Deployment | Docker containers on Railway | Simple, cheap, auto-deploy from main branch |
  | Testing | Vitest for unit, Playwright for E2E | Fast unit tests, real browser E2E |
-->

### Coding Conventions

<!--
  Choices about code style, naming, structure that agents should follow.

  Examples:
  - "Use functional components, not class components"
  - "Prefer named exports over default exports"
  - "Error messages in English only (no i18n for now)"
-->

| Convention | Rule | Scope |
|-----------|------|-------|
| {convention-1} | {rule} | {where-it-applies} |
| {convention-2} | {rule} | {where-it-applies} |

<!--
  Example filled in:

  | Convention | Rule | Scope |
  |-----------|------|-------|
  | Exports | Named exports only, no default exports | All TypeScript files |
  | Error handling | Throw typed errors, never catch-and-ignore | All source code |
  | Comments | JSDoc on public functions, no inline comments restating code | All source code |
  | File structure | One component/module per file, barrel exports via index.ts | src/ directory |
  | Naming | camelCase functions/variables, PascalCase types/classes, SCREAMING_CASE constants | All |
-->

### Scope Boundaries

<!--
  What is in scope and what is explicitly out of scope for this milestone.
  Prevents agents from building things the user does not want (yet).
-->

**In scope for {milestone-id}**:
- {thing-1}
- {thing-2}
- {thing-3}
- {thing-4}

**Explicitly out of scope** (do not build, do not plan, do not even stub):
- {exclusion-1}: {reason, e.g., "deferred to milestone 2"}
- {exclusion-2}: {reason}
- {exclusion-3}: {reason}

<!--
  Example:

  In scope for m01:
  - User registration and login
  - JWT-based authentication
  - Role-based access control (admin, user)
  - Basic user profile CRUD

  Explicitly out of scope:
  - OAuth/social login: deferred to m02
  - Two-factor authentication: deferred to m02
  - User avatar upload: deferred to m02
  - Admin dashboard UI: deferred to m03
  - Internationalization: deferred to m03
  - Rate limiting: deferred to m02 (accept risk for now)
-->

### Quality & Performance

<!--
  Decisions about quality thresholds, performance requirements,
  and acceptable tradeoffs.
-->

| Aspect | Requirement | Flexibility |
|--------|------------|-------------|
| {aspect-1} | {requirement} | {how much flexibility agents have} |
| {aspect-2} | {requirement} | {how much flexibility agents have} |

<!--
  Example:

  | Aspect | Requirement | Flexibility |
  |--------|------------|-------------|
  | Test coverage | >80% line coverage for src/ | Strict — fail verification if below |
  | API response time | <200ms for standard endpoints | Target, not strict — document if exceeded |
  | Type safety | No `any` types in production code | Strict — no exceptions |
  | Bundle size | <500KB initial load | Soft target — document if significantly exceeded |
  | Accessibility | WCAG 2.1 AA for all user-facing pages | Strict for m01, will audit in m02 |
-->

---

## 2. Agent's Discretion

<!--
  These are areas where agents can make decisions WITHOUT asking the user.
  This section prevents execution blocking on minor choices.

  The principle: if the decision is easily reversible and low-impact,
  let the agent decide. If it's hard to reverse or high-impact, it
  should be in "Implementation Decisions" above (decided by the user).
-->

### Agents MAY decide on their own

<!--
  List the types of decisions agents can make without blocking.
  Be specific about the boundaries.
-->

- **Variable/function naming within conventions**: As long as names follow the conventions above, agents choose names freely.
- **Internal implementation details**: How a function achieves its result is up to the agent, as long as it meets the must-haves.
- **Test case selection**: Which specific test cases to write, as long as coverage targets are met.
- **Import ordering and file organization within a module**: Agent's choice, within the project conventions.
- **Error message wording**: Specific wording of error messages is agent's discretion, as long as they are descriptive and in English.
- **Comment placement and wording**: Where and how to add comments (within the JSDoc convention above).
- **Utility function extraction**: If code is repeated 3+ times, agents may extract to a utility without asking.
- **Minor dependency additions**: If a well-known, small utility library would simplify implementation (e.g., lodash.debounce), agents may add it. Record in DECISIONS.md.
- {additional-discretion-area}: {boundary}
- {additional-discretion-area}: {boundary}

### Agents MUST ask before

<!--
  List the types of decisions that REQUIRE user input.
  These are the "Level 4: Block and ask" items from graduated autonomy.
-->

- **New external dependencies over 100KB**: Large dependencies change the project footprint. Ask first.
- **Architecture changes**: Anything that changes the high-level structure (adding a new service, changing the data model, etc.).
- **Scope expansion**: Adding features or capabilities not listed in the "In scope" section above.
- **Destructive operations**: Deleting data, dropping tables, removing features.
- **Security-sensitive changes**: Authentication flow changes, permission model changes, encryption approach changes.
- **Breaking API changes**: Modifying existing public interfaces that other consumers depend on.
- {additional-must-ask-area}: {why}
- {additional-must-ask-area}: {why}

### Gray Zone Protocol

<!--
  For decisions that don't clearly fall into "discretion" or "must ask",
  define a protocol.
-->

When uncertain whether to decide or ask:

1. **Is it reversible in under 5 minutes?** If yes, decide and document in DECISIONS.md.
2. **Does it affect other scopes?** If yes, ask.
3. **Would a different choice change the project direction?** If yes, ask.
4. **Is it a matter of taste vs. technical correctness?** If taste, decide. If technical, decide based on evidence and document.

---

## 3. Deferred Ideas

<!--
  Ideas that came up during planning or discussion but are NOT in scope
  for the current milestone. Recording them here prevents:
  - Agents implementing them prematurely
  - The ideas being lost entirely
  - Re-discussion of the same ideas later

  Each idea has:
  - Description: what the idea is
  - Source: who suggested it and when
  - Earliest consideration: which milestone might include it
  - Notes: any initial thoughts on feasibility or approach
-->

### Deferred to {next-milestone-id}

| Idea | Source | Notes |
|------|--------|-------|
| {idea-1} | {who/when} | {brief-notes} |
| {idea-2} | {who/when} | {brief-notes} |
| {idea-3} | {who/when} | {brief-notes} |

<!--
  Example:

  ### Deferred to m02

  | Idea | Source | Notes |
  |------|--------|-------|
  | OAuth social login (Google, GitHub) | User, planning | Passport.js or next-auth. Research in m02 planning. |
  | Two-factor authentication | User, planning | TOTP via authenticator app. Adds complexity to auth flow. |
  | Rate limiting | User, planning | express-rate-limit or custom. Accept risk in m01. |
  | WebSocket notifications | User, discuss phase | For real-time updates. May need architecture changes. |
-->

### Deferred Indefinitely

<!--
  Ideas that were considered and explicitly set aside with no planned timeline.
  Not rejected — just not planned.
-->

| Idea | Source | Why Deferred |
|------|--------|-------------|
| {idea-1} | {who/when} | {reason-for-indefinite-deferral} |

<!--
  Example:

  | Idea | Source | Why Deferred |
  |------|--------|-------------|
  | GraphQL API | User, discuss | REST is sufficient. May revisit if mobile client needs arise. |
  | Microservices | Agent suggestion | Monolith is appropriate for current scale. Premature to split. |
-->

---

## Change History

<!--
  Track updates to this file. CONTEXT.md can be updated (unlike DECISIONS.md
  which is append-only), so recording what changed and when is important.
-->

| Date | What Changed | Reason |
|------|-------------|--------|
| {YYYY-MM-DD} | Initial creation | Discuss phase for {milestone-id} |
| {YYYY-MM-DD} | {what-changed} | {why} |

---

<!--
  CONTEXT.md QUALITY CHECKLIST:

  - [ ] Architecture decisions cover major technology choices
  - [ ] Coding conventions are specific enough to follow without interpretation
  - [ ] Scope boundaries clearly state what is IN and OUT
  - [ ] Agent discretion boundaries are specific (not "use your judgment")
  - [ ] Must-ask items cover irreversible and high-impact decisions
  - [ ] Gray zone protocol exists for ambiguous cases
  - [ ] Deferred ideas have enough detail to understand later
  - [ ] No contradictions between this file and DECISIONS.md
-->
