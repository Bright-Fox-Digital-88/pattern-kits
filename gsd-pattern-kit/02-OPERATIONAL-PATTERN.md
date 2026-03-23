# 02 — The Machine

This document describes the operational pattern: how work is decomposed, how it flows through a pipeline, how state is tracked, and how context is managed. This is the runtime engine of the system.

---

## Work Hierarchy

All work is organized into a three-tier hierarchy. The tiers exist for one reason: to size work units to the context window constraint (see Axiom 1).

```
Milestone
  A shippable version. Contains 4-10 slices.
  Represents a coherent set of capabilities that can be demonstrated or deployed.

  Slice
    One demoable vertical capability. Contains 1-7 tasks.
    Represents a feature or capability that works end-to-end.
    A slice should be demonstrable: "Look, this works now."

    Task
      One context-window-sized unit of work.
      The atomic unit. Cannot be subdivided further.
      Must complete within one fresh context window.
```

### The Iron Rule

> A task MUST fit in one context window. If it cannot, it is two tasks.

This is not a guideline. It is a hard constraint. When a task exceeds the context window, the agent enters the DEGRADING or POOR quality zone, and the output cannot be trusted. Splitting the task is always cheaper than debugging bad output.

### Sizing Heuristics

| Scope | Typical Size | Duration | Contains |
|-------|-------------|----------|----------|
| Milestone | 4-10 slices | Days to weeks | A shippable version |
| Slice | 1-7 tasks | Hours to a day | One demoable feature |
| Task | One context window | Minutes to an hour | One coherent change |

### How to Know When to Split

A task needs splitting when:

- The plan exceeds ~2,500 tokens of injected context (leaving insufficient room for execution)
- The task touches more than 5-7 files
- The task requires understanding two unrelated subsystems simultaneously
- You find yourself writing "first do X, then do Y" where X and Y are independently verifiable
- The must-haves list has more than 5 items

### Naming Convention

Use hierarchical IDs that encode position:

```
{milestone-id}/
  {slice-id}/
    {task-id}/
```

Example: `m01/s03/t02/` — Milestone 1, Slice 3, Task 2.

This encoding makes it trivial to navigate the hierarchy, construct file paths, and identify relationships.

---

## The Pipeline

Work flows through a pipeline. Some phases are optional. The pipeline loops.

```
[Discuss] --> [Research] --> Plan --> Execute --> Verify --> Summarize --> Advance --> [Reassess] --> Next
    ^                                                                                    |
    |                                                                                    |
    +------------------------------------------------------------------------------------+
```

Brackets indicate optional phases. The core loop is: **Plan --> Execute --> Verify --> Summarize --> Advance**.

### Phase Details

#### Discuss (Optional)

**When**: Requirements are ambiguous, the human has preferences not yet captured, or a previous reassessment raised questions.

**What happens**: Interactive conversation between the human and the system to clarify goals, constraints, preferences, and decisions. Output is captured in CONTEXT.md.

**Output**: Updated CONTEXT.md with decisions recorded.

**Key principle**: Discuss happens BEFORE planning, never during execution. The executor should never need to ask questions — all ambiguity should be resolved before it starts.

#### Research (Optional)

**When**: The domain is unfamiliar, the codebase is large, or the technology choices are not yet made.

**What happens**: A research agent scouts the codebase, reads documentation, searches the web, and produces a structured research artifact. The researcher writes new artifacts but does not modify existing ones.

**Output**: RESEARCH.md with findings, recommendations, and relevant file/API listings.

**Key principle**: Research is hypothesis-generating. It says "here is what I found" — not "here is what we should do." Planning consumes research; research does not make decisions.

#### Plan (Required)

**When**: Always. Every scope gets a plan before execution begins.

**What happens**: A planning agent takes the goals (from ROADMAP.md for slices, from the slice plan for tasks) and decomposes them into:
1. Must-haves (truths, artifacts, key links)
2. Steps (ordered, specific, LLM-executable)
3. Context (relevant files, prior decisions, constraints)

**Output**: PLAN.md with must-haves, steps, and context. For slices, a BOUNDARY-MAP.md mapping what each task produces and consumes.

**Key principle**: The plan IS a prompt. A fresh agent instance receiving only the plan should be able to execute the task without asking questions.

**Quality gate**: Before execution, an optional Plan-Checker agent reviews the plan for completeness, specificity, and context-window fit. Reject plans that are too large, too vague, or missing must-haves.

#### Execute (Required)

**When**: After planning (and optional plan-checking) is complete.

**What happens**: An executor agent receives the plan, reads the specified files, and does the work. One task per fresh context window. The executor produces code, content, or whatever the task requires.

**Output**: The work products specified in the plan's must-haves, plus notes about decisions made during execution.

**Key principle**: The executor is scoped. It only modifies files within its task's scope. It does not "helpfully" fix things in other tasks' territory. Scope boundaries are enforced, not requested.

**Constraints**:
- Fix attempt limit: 3 attempts to fix any single issue, then escalate
- Iteration cap: 3 revision rounds, then mark as needing human review
- Forbidden files: A list of files the executor must not modify (shared config, other scopes' files)

#### Verify (Required)

**When**: After execution completes.

**What happens**: A verification agent — with read-only tool access — checks the must-haves from the plan against reality. It does not trust the executor's claims. It checks file existence, reads actual content, runs tests if applicable, and verifies connections.

**Output**: VERIFICATION-REPORT.md with pass/fail for each must-have, plus any anti-patterns found.

**Key principle**: The verifier is structurally incapable of fixing what it finds. It produces a report. Period. If verification fails, the report goes back to the pipeline for replanning/re-execution.

**Three-level artifact check**:

| Level | Check | What It Catches |
|-------|-------|-----------------|
| EXISTS | Does the file/function/export exist? | Missing artifacts |
| SUBSTANTIVE | Is it more than a stub? (Not just `TODO`, not just `console.log`) | Placeholder implementations |
| WIRED | Is it imported, used, connected? | Orphaned code |

#### Summarize (Required)

**When**: After verification passes (or after recording verification failures).

**What happens**: A summary is written with YAML frontmatter for machine consumption and a narrative section for human/LLM consumption. The summary captures what was done, what decisions were made, what patterns were established, and what the next consumer needs to know.

**Output**: SUMMARY.md with structured frontmatter and narrative.

**Key principle**: The summary is the primary vehicle for context transfer between sessions. It must contain everything a future agent needs to understand what happened, without having to re-read all the files.

#### Advance (Required)

**When**: After summarization.

**What happens**: State is updated on disk:
- Task checkbox marked in the slice plan
- Slice checkbox marked in the roadmap (if all tasks complete)
- STATE.md regenerated from source-of-truth files
- Git commit capturing the state change

**Output**: Updated state files, git commit.

**Key principle**: State updates are deterministic operations performed by code, not by the LLM. The LLM decides WHAT state to advance to; code performs the actual update.

#### Reassess (Optional)

**When**: After completing a slice, or when verification reveals systemic issues, or when new information invalidates assumptions.

**What happens**: The system reviews the roadmap against current reality. Are the remaining slices still the right slices? Have priorities changed? Has new information made some work unnecessary or revealed new work?

**Output**: Updated ROADMAP.md if changes are warranted, or a confirmation that the plan still holds.

**Key principle**: Reassessment is cheap. Not reassessing is expensive. Plans made at the start of a milestone are hypotheses — they should be revisited as information accumulates.

---

## The Artifact System

Artifacts are the files that carry state, context, and instructions between agents and sessions. Each artifact has a specific purpose, format, and audience.

### Core Artifacts

#### STATE.md — The Dashboard

**Purpose**: Quick-reference dashboard showing current position in the work hierarchy.

**Format**: Structured markdown with current milestone, slice, task, phase, recent decisions, blockers, and next action.

**Critical property**: STATE.md is a **derived cache**. It is regenerated from source-of-truth files (ROADMAP checkboxes, PLAN checkboxes, SUMMARY existence). Never edit STATE.md directly — it will be overwritten.

**Audience**: The first thing any agent reads when starting a session. Answers "where are we and what's next?"

#### ROADMAP.md — The Plan of Plans

**Purpose**: Milestone-level plan with slices, dependencies, and success criteria.

**Format**: Markdown with:
- Vision statement
- Success criteria (milestone-level must-haves)
- Slice list with checkboxes (checkbox state = completion state)
- Risk and dependency annotations
- Boundary map (what each slice produces/consumes)

**Critical property**: Checkbox state is source of truth for slice completion. `- [x] S01: Auth module` means S01 is done. `- [ ] S02: API routes` means S02 is not done.

**Audience**: Planning agents, reassessment process, humans reviewing progress.

#### PLAN.md — The Execution Prompt

**Purpose**: Task decomposition with mechanically verifiable must-haves.

**Format**: Markdown with:
- Goal (one sentence)
- Must-haves (truths, artifacts, key links)
- Steps (ordered, specific)
- Context (relevant files, decisions, constraints)

**Critical property**: The plan IS a prompt. A fresh agent can execute from this file alone.

**Audience**: Executor agents, plan-checker agents.

#### SUMMARY.md — The Record

**Purpose**: What happened during execution. Context transfer artifact.

**Format**: YAML frontmatter (machine-readable) + narrative (human/LLM-readable).

```yaml
---
provides: [list of capabilities this task produced]
requires: [list of capabilities this task depended on]
affects: [list of files or systems modified]
key_files: [list of important file paths]
key_decisions: [list of decisions made during execution]
patterns_established: [list of patterns other tasks should follow]
---
```

**Critical property**: SUMMARY existence = task completion. The SUMMARY is the completion signal.

**Audience**: Downstream planning agents, future sessions, humans reviewing history.

#### DECISIONS.md — The Register

**Purpose**: Append-only record of every decision made.

**Format**: Table with columns: #, When, Scope, Decision, Choice, Rationale, Revisable?

**Critical property**: Append-only. Never edit existing rows. New decisions get new rows. If a decision is revised, add a new row referencing the old one.

**Audience**: Any agent or human needing to understand why something was done a certain way.

#### CONTEXT.md — The Pre-Decisions

**Purpose**: Captures user decisions on gray areas, agent discretion boundaries, and deferred ideas.

**Format**: Three sections:
1. Implementation Decisions — User-made choices on ambiguous requirements
2. Agent's Discretion — Areas where the agent should decide without asking
3. Deferred Ideas — Ideas to consider later, not now

**Critical property**: Populated during the Discuss phase. Consumed during Planning and Execution. Prevents the executor from blocking on questions that have already been answered.

**Audience**: Planning agents, executor agents.

#### VERIFICATION-REPORT.md — The Audit

**Purpose**: Pass/fail report from verification against must-haves.

**Format**: Tables for observable truths, artifacts, and key links — each with pass/fail status and notes. Anti-patterns section. Gaps section.

**Critical property**: Produced by read-only verification agents. Never modified by executors.

**Audience**: Pipeline (for deciding whether to advance or replan), humans reviewing quality.

### Supporting Artifacts

#### RESEARCH.md — The Scout Report

**Purpose**: Findings from codebase/ecosystem research.

**Format**: Structured findings with file listings, API documentation, technology assessment, and recommendations.

**Audience**: Planning agents.

#### BOUNDARY-MAP.md — The Wiring Diagram

**Purpose**: What each slice/task produces and consumes.

**Format**: Table with columns: Scope ID, Produces, Consumes, Interface Points.

**Audience**: Integration checkers, planning agents decomposing slices into tasks.

---

## State Machine

### How State Advances

State lives on disk. Not in memory, not in a database, not in environment variables. On disk, in files, tracked by git.

```
                    +---> [Discuss] --+
                    |                 |
                    |    +-> [Research] --+
                    |    |               |
New Milestone --> Plan --+----------> Execute --> Verify --> Summarize --> Advance
                    ^                                                        |
                    |                                                        |
                    +----------- [Reassess] <--------------------------------+
```

### Source of Truth

STATE.md is a derived cache. The actual sources of truth are:

| State Question | Source of Truth | How to Check |
|---------------|-----------------|--------------|
| Which milestone is active? | ROADMAP.md | First unchecked milestone |
| Which slice is active? | ROADMAP.md | First unchecked slice in active milestone |
| Which task is active? | PLAN.md (slice level) | First unchecked task in active slice |
| Is a task done? | SUMMARY.md existence | Does `{scope}/SUMMARY.md` exist? |
| What phase are we in? | File presence | PLAN exists but no SUMMARY = executing. SUMMARY exists = done. |
| What decisions have been made? | DECISIONS.md | Read the table |

### State Reconstruction

Any session — even one with zero prior context — can determine the current state by:

1. Reading ROADMAP.md to find the active milestone and slice
2. Reading the active slice's PLAN.md to find the active task
3. Checking for SUMMARY.md existence in each task directory
4. Reading DECISIONS.md for context
5. Regenerating STATE.md from the above

This is the power of file-based state: it is always reconstructable.

### State Transitions

State transitions are triggered by file operations:

| Transition | Trigger |
|-----------|---------|
| Task: pending --> in-progress | Executor starts writing files in task directory |
| Task: in-progress --> verifying | Executor completes, verification agent starts |
| Task: verifying --> done | SUMMARY.md written, checkbox marked |
| Task: verifying --> blocked | Verification fails, needs replanning |
| Slice: in-progress --> done | All task checkboxes marked, slice checkbox marked |
| Milestone: in-progress --> done | All slice checkboxes marked |

---

## Context Engineering

### The Problem

LLM agents do not have persistent memory. Every context window starts empty. The orchestrator must inject exactly the right context — enough for the agent to do its job, not so much that it enters the DEGRADING quality zone.

### Context Budget

Target: **~2,500 tokens of injected prior context** per task execution.

This leaves the majority of the context window for:
- The task plan itself
- Files the executor reads during execution
- The executor's own reasoning and output

### What Gets Injected

For a typical task execution, the injected context is:

| Component | Approx. Tokens | Content |
|-----------|----------------|---------|
| STATE.md snippet | ~200 | Current position, next action |
| Relevant SUMMARY excerpts | ~800 | What previous tasks produced (from YAML frontmatter) |
| DECISIONS.md (recent) | ~300 | Recent decisions affecting this task |
| CONTEXT.md (relevant) | ~200 | User decisions on gray areas |
| Task PLAN.md | ~1,000 | The task itself (goal, must-haves, steps) |

### Summary Injection Protocol

When injecting context from prior work:

1. **Start with the highest-level summary.** The milestone summary, if it exists.
2. **Drill down only if needed.** Only inject slice-level summaries for directly relevant slices.
3. **Use YAML frontmatter first.** The `provides`, `requires`, and `affects` fields tell you what is relevant without reading the full narrative.
4. **Inject narrative only for the immediate predecessor.** Only the task that ran right before this one gets its full narrative injected.

### Fresh Context per Task

Every task gets a fresh context window. This is non-negotiable. The reasons:

1. **Predictable quality.** A fresh context starts in the PEAK zone.
2. **Clean state.** No accumulated confusion from previous tasks.
3. **Debuggable.** If a task fails, you can reproduce the exact context it received.
4. **Parallelizable.** Tasks in the same wave can execute in parallel because they do not share context.

### Continue-Here Protocol

When a task is interrupted (context limit reached, crash, timeout):

1. The executor writes a continue-here file documenting:
   - What was completed
   - What remains
   - Current state of work in progress
   - Any decisions made so far
2. A fresh agent is spawned with:
   - The original plan
   - The continue-here file as additional context
   - No other prior context (fresh window)
3. The new agent resumes from the checkpoint

This protocol ensures that interruptions are recoverable without re-executing completed work.

---

## Putting It Together

The operational pattern is a machine. Work enters as milestones, gets decomposed through slices into tasks, flows through the pipeline, produces artifacts, and advances state. Every component traces back to the 8 axioms:

- The hierarchy exists because of context window constraints (Axiom 1)
- Verification is adversarial and structural (Axiom 2)
- Must-haves drive planning and verification (Axiom 3)
- State lives on disk in dual-format files (Axiom 4)
- The pipeline automates everything it can (Axiom 5)
- Plans are prompts consumed directly by agents (Axiom 6)
- No ceremony beyond what is technically necessary (Axiom 7)
- State transitions are deterministic code, not LLM operations (Axiom 8)

The machine runs. You feed it work. It produces verified output. That is the pattern.

---

## Source References

> The following files in `sources/` contain the concrete GSD implementations of concepts discussed above. Paths prefixed with `sources/gsd-2-next/` refer to the full v2 TypeScript application.

### Markdown & v1 Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Work Hierarchy (Milestone/Slice/Task) | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## The Hierarchy" — Milestone, Slice, Task definitions with the iron rule |
| Work Hierarchy | `sources/v2-readme-excerpt.md` | "## How It Works" — the three-tier diagram and iron rule statement |
| Pipeline Phases | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## The Phases" — Plan, Execute, Complete, Reassess cycle |
| Pipeline Phases (dispatch prompts) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/plan-slice.md` | Slice planning dispatch — how a plan phase is injected into a fresh context |
| Pipeline Phases (dispatch prompts) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/execute-task.md` | Task execution dispatch — how execute phase is injected |
| Pipeline Phases (dispatch prompts) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/complete-slice.md` | Slice completion dispatch — summary writing and state advancement |
| Pipeline Phases (dispatch prompts) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/reassess-roadmap.md` | Post-slice roadmap reassessment dispatch |
| Artifact System (STATE.md) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/state.md` | The STATE.md template — derived cache format |
| Artifact System (ROADMAP) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/roadmap.md` | Roadmap template with slice checkboxes, risk levels, dependencies |
| Artifact System (PLAN) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/plan.md` | Slice plan template with must-haves format |
| Artifact System (SUMMARY) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/task-summary.md` | Task summary with YAML frontmatter for machine parsing |
| Artifact System (DECISIONS) | `sources/gsd-2-next/src/resources/extensions/gsd/templates/decisions.md` | Append-only register format |
| State Machine | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## State Management" — how state advances via file presence |
| State Machine (auto mode) | `sources/v2-readme-excerpt.md` | "/gsd auto — The Main Event" — state machine driven by files on disk |
| Context Engineering | `sources/v2-readme-excerpt.md` | "### Context Engineering" — artifact table showing what gets pre-loaded |
| Context Engineering | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/system.md` | Base system prompt — what context is always present |
| Git Strategy | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## Git Strategy: Branch-Per-Slice with Squash Merge" |
| Git Strategy | `sources/v2-readme-excerpt.md` | "### Git Strategy" — branch diagram and squash merge protocol |
| Continue-Here Protocol | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | Search for "continue-here" — crash recovery via checkpoint files |

### TypeScript Implementation Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Pipeline / Auto-Mode | `sources/gsd-2-next/src/resources/extensions/gsd/auto-loop.ts` | The main execution loop — reads disk state, dispatches work units |
| State Machine | `sources/gsd-2-next/src/resources/extensions/gsd/state.ts` | Programmatic state machine — reads/writes STATE.md |
| Context Engineering | `sources/gsd-2-next/src/resources/extensions/gsd/auto-dispatch.ts` | Context pre-loading into dispatch prompts |
| Git Strategy | `sources/gsd-2-next/src/resources/extensions/gsd/git-service.ts` | Deterministic git operations — branch, commit, merge |
| Git Strategy (worktree isolation) | `sources/gsd-2-next/src/resources/extensions/gsd/auto-worktree.ts` | Git worktree isolation per milestone |
| Crash Recovery | `sources/gsd-2-next/src/resources/extensions/gsd/crash-recovery.ts` | Crash recovery logic — lock files, session forensics |
