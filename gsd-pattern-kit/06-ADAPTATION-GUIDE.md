# 06 — Make It Yours

This guide walks you through adapting the GSD operational pattern to your own domain. The pattern originated in software development with AI coding agents, but the principles transfer to research, writing, data analysis, operations, and any domain where LLM agents do structured work.

Each step includes what to decide, how to decide it, and examples from multiple domains.

---

## Step 1: Define Your Hierarchy

### What to Decide

Every system needs a three-tier work hierarchy where the bottom tier fits in one context window. The tiers represent:

| Tier | Role | Constraint |
|------|------|-----------|
| Top | The shippable unit | Contains 4-10 middle-tier items |
| Middle | The demoable capability | Contains 1-7 bottom-tier items |
| Bottom | The atomic work unit | MUST fit in one context window |

The iron rule applies regardless of domain: **the bottom tier MUST fit in one context window.** If it cannot, split it.

### How to Decide

1. Start with your deliverable. What do you ship? That is your top tier.
2. Break the deliverable into independently demoable parts. Each part is your middle tier.
3. Break each part into context-window-sized chunks. Each chunk is your bottom tier.
4. Test: Can a fresh agent execute one bottom-tier item in one context window? If not, it is too large.

### Domain Examples

| Domain | Top Tier | Middle Tier | Bottom Tier |
|--------|----------|-------------|-------------|
| Software development | Milestone (shippable version) | Slice (one feature) | Task (one context-window change) |
| Research paper | Paper (submitted draft) | Section (intro, methods, results) | Paragraph cluster (one argument or finding) |
| Data pipeline | Pipeline release | Stage (ingest, transform, output) | Component (one transformer, one validator) |
| Course creation | Course (published) | Module (one topic) | Lesson (one learning objective) |
| Documentation | Doc set (published) | Guide (one workflow) | Page (one concept or procedure) |
| Legal analysis | Brief (filed) | Argument (one legal theory) | Point (one supporting analysis) |

### Common Mistakes

- **Bottom tier too large**: "Implement authentication" is not one context window. "Create JWT validation function" probably is.
- **Middle tier not demoable**: "Refactor internals" is not demoable. "Auth flow works end-to-end" is demoable.
- **Top tier too small**: If your top tier has only 1-2 middle-tier items, your hierarchy is too shallow. Either the top tier is really a middle tier, or you need more middle-tier items.

### Your Hierarchy

Fill in:

```
{your-top-tier-name}
  Contains: 4-10 {your-middle-tier-name}s
  Represents: {what-a-completed-top-tier-means}

  {your-middle-tier-name}
    Contains: 1-7 {your-bottom-tier-name}s
    Represents: {what-a-completed-middle-tier-means}

    {your-bottom-tier-name}
      Constraint: Fits in one context window
      Represents: {what-a-completed-bottom-tier-means}
```

---

## Step 2: Design Your Artifacts

### What to Decide

Artifacts are the files that carry state, context, and instructions between agents and sessions. You need to choose which artifacts your system requires.

### The Minimum Viable Artifact Set

Start with these three. Add others only when you need them.

| Artifact | Purpose | When You Need It |
|----------|---------|-----------------|
| **STATE** | Dashboard showing current position | Always. Every system needs to know "where are we?" |
| **PLAN** | Task decomposition with must-haves | Always. Every task needs a definition of "done." |
| **SUMMARY** | What happened during execution | Always. Context transfer between sessions is essential. |

### The Extended Artifact Set

Add these as your system grows:

| Artifact | Purpose | When You Need It |
|----------|---------|-----------------|
| **DECISIONS** | Append-only decision register | When agents make choices that future agents need to respect |
| **ROADMAP** | Multi-scope plan with dependencies | When you have multiple middle-tier items with dependencies |
| **CONTEXT** | User pre-decisions on gray areas | When agents block on ambiguous requirements |
| **RESEARCH** | Domain/codebase scouting | When the domain is unfamiliar to the agents |
| **VERIFICATION-REPORT** | Pass/fail against must-haves | When you implement adversarial verification |
| **BOUNDARY-MAP** | What each scope produces/consumes | When parallel scopes need to integrate |

### Artifact Design Principles

1. **Dual-format**: YAML frontmatter for machines, markdown body for humans/LLMs.
2. **Self-contained**: Each artifact should be useful without reading others.
3. **Append-only where possible**: DECISIONS is always append-only. SUMMARY is write-once. Immutable artifacts prevent corruption.
4. **Derived caches are cheap**: STATE is regenerated, never edited directly. If it gets corrupted, regenerate it.

### File Format Template

Every artifact should follow this structure:

```yaml
---
# Machine-readable metadata
type: {artifact-type}
scope: {scope-id}
status: {current-status}
created: {timestamp}
# ... artifact-specific fields
---

# Human/LLM-readable content
## Section 1
...

## Section 2
...
```

### Your Artifact Set

List the artifacts your system will use:

```
Required:
- STATE: {what it tracks in your domain}
- PLAN: {what it decomposes in your domain}
- SUMMARY: {what it records in your domain}

Optional (add as needed):
- DECISIONS: {yes/no, why}
- ROADMAP: {yes/no, why}
- CONTEXT: {yes/no, why}
- RESEARCH: {yes/no, why}
- VERIFICATION-REPORT: {yes/no, why}
- BOUNDARY-MAP: {yes/no, why}
- {custom artifact}: {purpose}
```

---

## Step 3: Choose Your Agents

### What to Decide

Agents are the roles in your system. Each role has specific inputs, outputs, and tool access. You need to choose which roles your system requires.

### The Minimum Viable Agent Set

| Agent | Role | Tool Access | Always Needed? |
|-------|------|------------|---------------|
| **Planner** | Decomposes work into bottom-tier items with must-haves | Read + Write | Yes |
| **Executor** | Does the actual work | Full (within scope) | Yes |
| **Verifier** | Checks executor output against must-haves | Read-only | Yes |

These three form the core loop: Plan, Execute, Verify. Start here.

### The Extended Agent Set

| Agent | Role | Tool Access | When Needed |
|-------|------|------------|-------------|
| **Researcher** | Scouts domain/codebase | Read + Write (new) | Unfamiliar domains |
| **Plan-Checker** | QA gate for plans | Read-only | Complex or early-stage planning |
| **Integration Checker** | Cross-scope verification | Read-only | Multi-scope systems |
| **Synthesizer** | Merge parallel outputs | Read + Write | Parallel execution |
| **Mapper** | Explore and document | Read-only | Large/unknown codebases |

### Agent Design Principles

1. **Minimum tools**: Give each agent only the tools it needs. Extra tools are extra failure modes.
2. **Structural restrictions**: Remove tools at the API level, do not just instruct agents not to use them.
3. **Single responsibility**: Each agent does one thing well. Do not create "super agents" that plan, execute, and verify.
4. **Parameterize over duplicate**: One verifier with scope flags beats three separate verifier definitions.

### Your Agent Set

```
Core Agents:
- Planner: tools = {list}, special instructions = {any}
- Executor: tools = {list}, scope restrictions = {any}
- Verifier: tools = Read-only, distrust instructions = {any}

Extended Agents (if needed):
- {role}: tools = {list}, when used = {trigger}
```

---

## Step 4: Set Your Pipeline

### What to Decide

The pipeline is the sequence of phases that work flows through. Some phases are always needed. Others are optional.

### The Core Pipeline

```
Plan --> Execute --> Verify --> Summarize --> Advance
```

This is the minimum. Every system needs at least this. Work is planned, executed, verified, summarized, and state is advanced.

### Optional Phases

| Phase | When to Add | Where It Goes |
|-------|------------|--------------|
| **Discuss** | Ambiguous requirements, user preferences | Before Plan |
| **Research** | Unfamiliar domain, technology scouting | Before Plan |
| **Plan-Check** | Complex tasks, early project stages | After Plan, before Execute |
| **Reassess** | Long-running projects, changing requirements | After Advance, before next Plan |

### Pipeline Configurations by Domain

| Domain | Pipeline |
|--------|----------|
| Greenfield coding | Research --> Plan --> Execute --> Verify --> Summarize --> Advance |
| Maintenance coding | Plan --> Execute --> Verify --> Summarize --> Advance |
| Research paper | Discuss --> Research --> Plan --> Execute --> Verify --> Summarize --> Advance --> Reassess |
| Data pipeline | Plan --> Execute --> Verify --> Advance (minimal summaries) |
| Content creation | Discuss --> Plan --> Execute --> Verify --> Summarize --> Advance |

### Your Pipeline

```
{your pipeline phases, in order}

Optional phases and triggers:
- {phase}: triggered when {condition}
```

---

## Step 5: Establish Tool Restrictions

### What to Decide

Which tools each agent can access. This IS your trust architecture.

### The Restriction Principle

> If an agent has a tool, it will use it. If it should not use a tool, remove the tool.

### Restriction Design Process

1. For each agent, list the tools it NEEDS to do its job.
2. Remove everything else.
3. Pay special attention to verifiers: they must be read-only.
4. Pay special attention to executors: they need full access but scoped to their domain.

### Restriction Matrix Template

Fill in for your system:

| Agent | Read | Write | Edit | Shell/Execute | Domain-Specific Tools |
|-------|------|-------|------|--------------|----------------------|
| Planner | | | | | |
| Executor | | | | | |
| Verifier | | | | | |
| {other} | | | | | |

### Implementation Options

| Approach | Reliability | Complexity | When to Use |
|----------|------------|------------|------------|
| Prompt-level ("do not use X") | Low | Low | Prototyping only |
| API-level (only provide permitted tools) | High | Medium | Production systems |
| Wrapper-level (middleware rejects unauthorized calls) | High | High | When agents need tool awareness without access |

### Your Tool Restrictions

```
Agent: {name}
  Permitted: {tool list}
  Restricted: {tool list}
  Implementation: {prompt/API/wrapper}
  Rationale: {why these restrictions}
```

---

## Step 6: Define Your Must-Haves Format

### What to Decide

Must-haves are the mechanically verifiable criteria defined BEFORE execution. The GSD pattern uses three categories: Observable Truths, Artifacts, and Key Links. Your domain might need different or additional categories.

### The Requirement

Must-haves must be:
1. **Defined before execution** — not after
2. **Mechanically verifiable** — a machine (or an LLM reading files) can check them
3. **Complete** — if all must-haves pass, the task is done
4. **Independent of method** — they say what must be true, not how to achieve it

### Must-Have Categories by Domain

| Domain | Category 1 | Category 2 | Category 3 |
|--------|-----------|-----------|-----------|
| Software | Observable Truths ("tests pass") | Artifacts ("auth.ts exists") | Key Links ("API imports auth") |
| Research | Claims ("finding X is supported") | Evidence ("3+ sources cited") | Connections ("finding links to hypothesis") |
| Data pipeline | Outputs ("table has N rows") | Validation ("schema matches") | Integration ("downstream reads succeed") |
| Content | Completeness ("all topics covered") | Quality ("no placeholder text") | Structure ("follows template") |
| Legal | Arguments ("precedent cited") | Evidence ("case law referenced") | Logic ("conclusion follows premises") |

### Must-Have Specificity Test

For each must-have, ask: "Can a verifier check this by reading files/running commands, without subjective judgment?"

| Must-Have | Mechanically Verifiable? | Better Version |
|-----------|-------------------------|---------------|
| "Code is clean" | No | "No functions exceed 50 lines, no lint warnings" |
| "Auth works" | No | "POST /auth/login returns 200 with valid JWT" |
| "Well-documented" | No | "Every public function has a JSDoc comment" |
| "Research is thorough" | No | "At least 3 sources cited per major finding" |
| "Tests exist" | Partial | "Tests exist AND all pass AND coverage > 80%" |

### Your Must-Haves Format

```
Category 1: {name}
  Description: {what this category covers}
  Example: {one example must-have}

Category 2: {name}
  Description: {what this category covers}
  Example: {one example must-have}

Category 3: {name} (if needed)
  Description: {what this category covers}
  Example: {one example must-have}
```

---

## Step 7: Set Your Git Strategy

### What to Decide

How you use version control to support rollback, isolation, and history.

### The Principle

> Clean history that supports rollback. Every meaningful state change is a commit. Every scope gets isolation.

### Strategy Options

| Strategy | Description | Best For |
|----------|------------|----------|
| Branch-per-scope | Each middle-tier item gets its own branch, squash-merged when complete | Multi-scope projects with integration |
| Trunk-based | All work on main, frequent commits | Solo simple projects, rapid iteration |
| Branch-per-task | Each bottom-tier item gets a branch | Maximum isolation, complex dependencies |

### Git Commit Discipline

Regardless of strategy, these rules apply:

1. **Commit after every state change**: Plan created, task completed, verification passed.
2. **Commit messages reference scope IDs**: "m01/s02/t03: Implement auth validation"
3. **Never commit broken state**: If tests fail, fix before committing.
4. **State files committed with work files**: SUMMARY.md and state updates in the same commit as the work they describe.

### Branch Naming Convention

```
{top-tier-id}/{middle-tier-id}

Examples:
  m01/s01
  m01/s02
  m01/s03
```

### Your Git Strategy

```
Strategy: {branch-per-scope / trunk-based / branch-per-task}
Branch naming: {your convention}
Commit triggers: {when commits happen}
Merge strategy: {squash / rebase / merge commit}
```

---

## Step 8: Configure Quality Zones

### What to Decide

Your context window utilization thresholds and artifact size budgets.

### How to Measure

1. Pick a representative bottom-tier task from your domain.
2. Execute it manually, tracking context utilization.
3. Repeat at different context fill levels (inject varying amounts of prior context).
4. Record output quality at each level.
5. Find your thresholds.

### Typical Thresholds

Most LLMs follow roughly the same degradation curve, but exact thresholds vary by model and task type:

| Zone | Context Usage | Expected Quality |
|------|--------------|------------------|
| PEAK | 0-30% | Full instruction following, accurate output |
| GOOD | 30-50% | Minor degradation, still reliable |
| DEGRADING | 50-70% | Noticeable quality loss, instruction gaps |
| POOR | 70%+ | Unreliable, do not use |

### Budget Calculation

```
Total context window:           {your model's context limit}
Target zone:                    PEAK (0-30%)
Available tokens:               {total * 0.30}

Budget allocation:
  System prompt + agent prompt: {tokens}
  Injected prior context:       {tokens} (target ~2,500)
  Task plan:                    {tokens}
  Expected source file reads:   {tokens}
  Reserved for output:          {tokens}
  Buffer:                       {tokens}
```

### Sizing Artifacts to Budget

| Artifact | Target Size | Why |
|----------|------------|-----|
| STATE.md | <500 tokens | Read at start of every session |
| PLAN.md (one task) | <1,000 tokens | Injected into executor context |
| SUMMARY.md (YAML only) | <200 tokens | Injected into downstream tasks |
| SUMMARY.md (full) | <800 tokens | Read by interested parties |
| Injected prior context | <2,500 tokens total | All context from prior work |

### Your Quality Configuration

```
Model: {your model}
Context window: {total tokens}
Target zone: {PEAK / GOOD}
Available budget: {tokens}

Artifact size budgets:
  STATE: {tokens}
  PLAN: {tokens}
  SUMMARY: {tokens}
  Prior context injection: {tokens}
```

---

## Quick Start Checklist

Use this checklist to track your adaptation progress:

- [ ] Hierarchy defined (3 tiers, bottom tier fits one context window)
  - Top tier: _______________
  - Middle tier: _______________
  - Bottom tier: _______________

- [ ] Minimum artifacts chosen (STATE, PLAN, SUMMARY)
  - Additional artifacts: _______________

- [ ] Minimum agents chosen (Planner, Executor, Verifier)
  - Additional agents: _______________

- [ ] Pipeline phases selected
  - Core: Plan --> Execute --> Verify --> Summarize --> Advance
  - Optional phases: _______________

- [ ] Tool restrictions established
  - Verifier is read-only: [ ] Yes
  - Executor is scoped: [ ] Yes
  - Restrictions enforced at: [ ] Prompt / [ ] API / [ ] Wrapper level

- [ ] Must-haves format defined
  - Categories: _______________
  - Specificity test applied: [ ] Yes

- [ ] Git strategy chosen
  - Strategy: _______________
  - Branch naming: _______________
  - Commit discipline: _______________

---

## Common Adaptation Pitfalls

### Pitfall 1: Over-Engineering on Day One

You do not need all 8 agent types, all 9 artifacts, and all optional pipeline phases on day one. Start with Planner + Executor + Verifier, STATE + PLAN + SUMMARY, and the core pipeline. Add complexity when you have evidence that you need it.

### Pitfall 2: Skipping Verification

"We will add verification later" means "we will never add verification." The verifier is part of the minimum viable system, not an optimization. Ship Plan + Execute + Verify from the start.

### Pitfall 3: Enterprise Creep

The pattern is designed for lean operation. Every time you add a process, artifact, or ceremony, ask: "Does this serve a technical function?" If it serves a coordination function and you are a solo operator, delete it.

### Pitfall 4: Ignoring Context Window Limits

"My model has a 200K context window, so I do not need to worry about sizing." You do. The quality degradation curve exists regardless of window size. A 200K window at 50% utilization (100K tokens) produces worse output than one at 20% utilization (40K tokens). Size to the quality zone, not the window.

### Pitfall 5: Prompt-Level Tool Restrictions

"I told the verifier not to edit files." This works until the verifier is confused, under context pressure, or encounters an edge case. Then it edits files. Use API-level restrictions for critical boundaries.

### Pitfall 6: Mutable State Files

If your STATE file is both the source of truth and editable by multiple agents, it will become corrupted. Make STATE a derived cache. Store truth in immutable or append-only artifacts.

### Pitfall 7: No Checkpoint Protocol

Long tasks will be interrupted. Context windows will fill up. Sessions will crash. If your system has no checkpoint-and-resume protocol, interrupted work must be restarted from scratch. Build the continue-here protocol early.

### Pitfall 8: Not Measuring

"I think the system works well" is not evidence. Track: tasks completed per session, verification pass rate, fix attempt frequency, stuck rate, escalation rate. If you are not measuring, you are guessing.

---

## Next Steps

1. Fill out the Quick Start Checklist above.
2. Copy the templates from `templates/` into your project structure.
3. Build your first Planner prompt using the techniques from [04-PROMPT-ENGINEERING.md](./04-PROMPT-ENGINEERING.md).
4. Build your first Verifier prompt with read-only tool restrictions.
5. Run one bottom-tier item through the full pipeline: Plan --> Execute --> Verify --> Summarize.
6. Measure what happened. Iterate.

The pattern is a starting point. Your system will evolve. That is expected. The principles (01-PRINCIPLES.md) are stable. The implementation details are yours to adapt.

---

## Source References

> The following files in `sources/` contain the concrete GSD implementations of concepts discussed above. Paths prefixed with `sources/gsd-2-next/` refer to the full v2 TypeScript application.

### Markdown & v1 Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Step 1: Define Hierarchy | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## The Hierarchy" — Milestone/Slice/Task with sizing heuristics and the iron rule |
| Step 1: Define Hierarchy | `sources/v2-readme-excerpt.md` | "## How It Works" — the three-tier diagram: Milestone (4-10 slices), Slice (1-7 tasks), Task (one context window) |
| Step 2: Design Artifacts | `sources/gsd-2-next/src/resources/extensions/gsd/templates/` | All 18 template files — concrete artifact formats for STATE, ROADMAP, PLAN, SUMMARY, DECISIONS, CONTEXT, etc. |
| Step 2: Design Artifacts (STATE) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/state.md` | The derived-cache STATE.md format — regenerated, never edited directly |
| Step 2: Design Artifacts (PLAN) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/task-plan.md` | "## Must-Haves" — the Truths/Artifacts/Key Links format |
| Step 2: Design Artifacts (SUMMARY) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/task-summary.md` | YAML frontmatter format — provides, requires, affects, key_files for machine parsing |
| Step 2: Design Artifacts (DECISIONS) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/decisions.md` | Append-only register format — concrete example of immutable artifact design |
| Step 3: Choose Agents (full set) | `sources/v1-agents/` | 11 agent files — see how a rich, methodology-heavy agent set works in practice |
| Step 3: Choose Agents (minimal set) | `sources/gsd-2-next/src/resources/agents/` | 5 agent files — see how a lean dispatch-oriented set achieves the same goals |
| Step 3: Agent tool restrictions | `sources/v1-taxonomy.js` | Each agent's `tools` and `deniedTools` arrays — concrete tool restriction matrix |
| Step 4: Set Pipeline | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## The Phases" — the concrete GSD pipeline phases |
| Step 4: Set Pipeline (dispatch prompts) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/` | 27 dispatch prompts — one prompt per pipeline phase, showing how phases map to agent invocations |
| Step 4: Pipeline (key prompts) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/plan-slice.md` | Slice planning dispatch — context pre-loading for planners |
| Step 4: Pipeline (key prompts) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/execute-task.md` | Task execution dispatch — how executors receive scoped context |
| Step 4: Pipeline (key prompts) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/validate-milestone.md` | Milestone validation gate — reconciliation after all slices complete |
| Step 5: Tool Restrictions | `sources/v1-taxonomy.js` | `GSD_DATA.agents` — every agent has explicit tool and deniedTool lists |
| Step 6: Must-Haves Format | `sources/gsd-2-next/src/resources/extensions/gsd/templates/task-plan.md` | "## Must-Haves" — the concrete format for mechanically verifiable criteria |
| Step 6: Must-Haves Format | `sources/gsd-2-next/src/resources/extensions/gsd/templates/plan.md` | Slice-level plan template — must-haves at slice scope |
| Step 7: Git Strategy | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## Git Strategy: Branch-Per-Slice with Squash Merge" — complete git protocol |
| Step 7: Git Strategy | `sources/v2-readme-excerpt.md` | "### Git Strategy" — branch diagram showing commit structure |
| Step 8: Quality Zones | `sources/v1-agents/gsd-planner.md` | Line 81: "## Quality Degradation Curve" — the measured thresholds and context budget |

### TypeScript Implementation Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Full Application as Reference | `sources/gsd-2-next/` | The complete working GSD v2 application — the reference implementation for all patterns |
| Extension System | `sources/gsd-2-next/src/resource-loader.ts` | How extensions and agents are loaded — syncs bundled resources to ~/.gsd/agent/ |
| Headless / CI Mode | `sources/gsd-2-next/src/headless.ts` | Headless orchestrator — spawns RPC child, auto-responds, detects completion |
