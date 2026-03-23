# 06 — Context Management

Context windows are the central engineering constraint for Claude Code extensions. This document covers the patterns for working within that constraint: how to hand off work between sessions, how to detect and respond to context exhaustion, how to use fresh contexts for execution, and how to budget context across multi-step workflows.

---

## The Whats-Next Handoff Pattern

The most critical context management pattern: a structured document that captures the complete state of work in progress, enabling zero-information-loss continuation in a fresh session.

### Structure

The handoff document uses six XML sections, each serving a distinct purpose:

```xml
<original_task>
What was initially requested — the precise scope.
NOT scope creep. NOT what it evolved into.
The original ask, verbatim if possible.
</original_task>

<work_completed>
Everything accomplished with specific references:
- Files created/modified with paths
- Changes made with descriptions
- Decisions made and reasoning behind them
- Commit hashes if applicable
</work_completed>

<work_remaining>
Actionable steps with precise locations:
- Step 1: {what to do} in {file path}:{line range}
- Step 2: {what to do} — depends on Step 1
- Validation steps needed after implementation
</work_remaining>

<attempted_approaches>
What was tried, including failures:
- Approach A: {what} — failed because {why}
- Approach B: {what} — partially worked, but {limitation}
Dead ends to avoid in the next session.
</attempted_approaches>

<critical_context>
Decisions, constraints, and discoveries:
- Key trade-off: chose X over Y because {reason}
- Constraint: must use library Z version >= 2.0
- Discovery: the API returns paginated results (undocumented)
- Environment: Node 18, TypeScript strict mode
</critical_context>

<current_state>
Status of deliverables:
- Auth module: 80% complete (missing refresh token rotation)
- Tests: 3 of 7 passing
- Config: finalized, committed
- Temporary workaround in place at src/auth.ts:45
</current_state>
```

### Usage Protocol

```
End of session:    /whats-next → generates whats-next.md
Start of session:  @whats-next.md → loads full context
After completion:  Delete whats-next.md
```

### Key Rules

1. **Precision over brevity.** A verbose handoff that captures everything is better than a concise one that loses context.
2. **Include failures.** The next session needs to know what did NOT work to avoid repeating dead ends.
3. **Snapshot, not log.** The file is overwritten each time, not appended. It represents the CURRENT state.
4. **Delete when done.** Stale handoff files cause confusion. Delete when the work is complete.

---

## Todo Capture and Resume

Separate from the handoff pattern, the todo system captures ideas and issues that arise mid-work but are not part of the current task.

### The Distinction

| Mechanism | Purpose | Timeframe |
|-----------|---------|-----------|
| `whats-next.md` | "I will finish this after lunch" | Hours |
| `TO-DOS.md` | "I will get to this eventually" | Days to weeks |

### Capture Format

```markdown
## Brief Context Title - 2025-11-15 14:23

- **[Action verb] [Component]** - Brief description.
  **Problem:** What is wrong or why this is needed.
  **Files:** path/to/file.ts:123-145
  **Solution:** Approach hints (optional).
```

### Resume Protocol

When resuming a todo:
1. Display compact numbered list of all todos
2. User selects one
3. Load full context including referenced files at specified line numbers
4. Detect matching workflows (check skills/, CLAUDE.md for relevant patterns)
5. Remove the todo from the list when work begins

### Why Both Mechanisms

Without the todo system, ideas discovered during work are either:
- Acted on immediately (scope creep, context pollution)
- Forgotten entirely (lost value)

The todo system captures them with enough context to resume later without acting on them now.

---

## Auto-Handoff Protocol

Proactive context management: the system monitors context usage and takes progressive action as it fills.

### Warning Thresholds

| Remaining Context | Action | Urgency |
|-------------------|--------|---------|
| 25% | Mention that context is getting full | Low |
| 15% | Pause work, offer to create handoff | Medium |
| 10% | Auto-create handoff, stop work | High |

### Implementation

Embed the auto-handoff protocol in skills that perform long-running work:

```xml
<essential_principles>
  <principle name="context_awareness">
    Monitor context usage throughout execution.
    - At 25% remaining: mention context getting full
    - At 15% remaining: pause, offer handoff
    - At 10% remaining: auto-create handoff, stop
    NEVER start large operations below 15% without user confirmation.
  </principle>
</essential_principles>
```

### The Handoff File

When auto-handoff triggers, the system creates `.continue-here.md` with:
- Current position in the workflow
- What has been completed
- What remains
- All context needed for seamless resumption

### Resume Detection

On the next invocation, the skill's context scan detects the handoff file:

```bash
find . -name ".continue-here.md" -type f 2>/dev/null
```

If found, the intake changes from "What do you want to do?" to "Found a handoff file. Resume where you left off?"

---

## Fresh Context per Execution

The most powerful context management technique: use subagents with clean context windows for execution work.

### The Problem

A single conversation accumulates context from:
- Exploration and research
- Requirements gathering
- Error messages and debugging
- Previous execution attempts

By the time the next execution begins, 30-60% of context is noise from previous work.

### The Solution

Spawn a subagent (Task tool) with only the specification:

```
Main Conversation                    Subagent
┌────────────────────┐              ┌────────────────────┐
│ 40% context used   │              │ 0% context used    │
│ (exploration,      │──spec file──>│ Only the spec      │
│  discussion,       │              │ in context          │
│  debugging)        │              │ PEAK quality zone   │
└────────────────────┘              └────────────────────┘
```

### Patterns

| Pattern | How It Works |
|---------|-------------|
| `/run-prompt` | Reads prompt file, spawns subagent with fresh context |
| `/run-plan` Strategy A | Spawns single subagent for plans without checkpoints |
| Meta-prompt execution | Task tool with `subagent_type="general-purpose"` |
| Ralph loops | `while :; do cat PROMPT.md \| claude ; done` — fresh context every iteration |

### Parallel Execution

For true parallelism, spawn ALL subagents in a single message:

```
In a single message, spawn:
- Task 1: Execute prompt A
- Task 2: Execute prompt B
- Task 3: Execute prompt C
```

This is not a stylistic preference — it is a technical requirement. Spawning agents in separate messages results in sequential execution.

### When to Use Fresh Contexts

| Scenario | Use Fresh Context? |
|----------|-------------------|
| Executing a plan | Yes — subagent gets only the plan |
| Running a prompt | Yes — subagent gets only the prompt |
| Debugging interactively | No — user interaction needed |
| Auditing an artifact | Yes — auditor is already a subagent |
| Requirements gathering | No — conversation with user needed |

---

## Context Budget Management

Plan the context budget before execution, not during.

### The 50% Rule

Plans should be scoped to use no more than 50% of the context window. This leaves room for:
- The plan instructions themselves (~10%)
- Domain knowledge references (~15%)
- Actual work output (~15%)
- Safety margin (~10%)

### Scope Control Strategy

```
Better: 10 small, high-quality plans (each ~30% context)
Worse:  3 large, degraded plans (each ~70% context)
```

The quality degradation curve is not linear. A plan at 30% context produces dramatically better output than one at 70%. The marginal cost of splitting work into smaller units is trivial compared to the quality gain.

### Budget Calculation

| Component | Typical Budget |
|-----------|---------------|
| Plan instructions | 5-7k tokens |
| Domain context (selective references) | 10-15k tokens |
| Working space for output | 15-20k tokens |
| Safety margin | 5-10k tokens |
| **Total plan footprint** | **35-52k tokens** |

If total context is 100k tokens, a plan using 35-52k tokens stays comfortably in the PEAK-to-GOOD zone.

### Atomicity Principle

When in doubt, make plans smaller:
- Each plan: 2-3 tasks maximum
- Each task: one clear deliverable
- Each commit: surgical, focused, reviewable

---

## Plans-as-Prompts Lifecycle

The full lifecycle of a plan from inception to completion, with context management at every stage:

```
BRIEF.md          User's vision (written or dictated)
    │
ROADMAP.md        Phase structure (overview)
    │
RESEARCH.md       Research prompt (optional, for unknowns)
    │
FINDINGS.md       Research output
    │
PLAN.md           THE PROMPT (Claude executes this directly)
    │
SUMMARY.md        Outcome (existence = phase complete)
```

### Lifecycle Rules

| Rule | Implementation |
|------|---------------|
| Roadmap requires Brief | Cannot create ROADMAP without BRIEF existing |
| Phase plan requires Roadmap | Cannot create phase PLAN without ROADMAP existing |
| PLAN.md IS the execution prompt | Not documentation that becomes a prompt |
| SUMMARY.md existence marks completion | File presence is the state signal |
| Each level can look UP for context | Phase plan references ROADMAP and BRIEF |
| Fresh context for execution | Plan runs in subagent, not main conversation |

### Directory Structure

```
.planning/
  BRIEF.md
  ROADMAP.md
  phases/
    01-foundation/
      01-01-PLAN.md
      01-01-SUMMARY.md        # Exists = phase 01-01 complete
      01-02-PLAN.md
    02-auth/
      02-01-RESEARCH.md
      02-01-FINDINGS.md
      02-02-PLAN.md
      02-02-SUMMARY.md        # Exists = phase 02-02 complete
```

### Deviation Rules

Plans embed handling rules for unexpected situations during execution:

| Deviation Type | Action | Interaction |
|---------------|--------|-------------|
| Bug discovered | Auto-fix, document in summary | None |
| Missing critical item | Auto-add, document in summary | None |
| Blocker encountered | Auto-fix, document in summary | None |
| Architectural change needed | STOP and ask user | Required |
| Nice-to-have discovered | Auto-log to ISSUES.md, continue | None |

Only architectural changes require user interaction. Everything else is handled autonomously and documented transparently.

---

## Git Versioning Strategy

Context management extends to version control. Commit strategy should support context management, not fight it.

### Commit Timing

| Event | Commit? | Why |
|-------|---------|-----|
| Project initialization | Yes | Baseline state |
| Phase completion (SUMMARY.md exists) | Yes | Outcome captured |
| Handoff created | Yes | State preserved for resume |
| Intermediate artifacts (PLAN.md, RESEARCH.md) | No | Process, not outcome |

### The Rule

**Commit outcomes, not process.** A phase's planning documents and implementation are committed together as one unit. Git history shows shipped outcomes, not work-in-progress artifacts.

### Commit Format

```
feat({phase}-{plan}): [summary of what was accomplished]
```

---

## Source References

> The following files in `sources/taches-cc-resources/` contain the concrete implementations of concepts discussed above.

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Whats-next handoff | `sources/taches-cc-resources/commands/whats-next.md` | 6-section XML handoff document structure |
| Handoff documentation | `sources/taches-cc-resources/docs/context-handoff.md` | Full context handoff protocol |
| Todo capture | `sources/taches-cc-resources/commands/add-to-todos.md` | Todo format with timestamp and file references |
| Todo resume | `sources/taches-cc-resources/commands/check-todos.md` | Resume workflow with workflow detection |
| Todo documentation | `sources/taches-cc-resources/docs/todo-management.md` | Complete todo system documentation |
| Auto-handoff | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `context_awareness` principle with 25%/15%/10% thresholds |
| Context management ref | `sources/taches-cc-resources/skills/create-plans/references/context-management.md` | Detailed context budget management |
| Fresh context execution | `sources/taches-cc-resources/commands/run-prompt.md` | Subagent spawning for fresh context |
| Fresh context execution | `sources/taches-cc-resources/commands/run-plan.md` | Strategy A: subagent execution |
| Scope control | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `scope_control` principle with atomicity rules |
| Planning hierarchy | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | Hierarchy and output_structure sections |
| Deviation rules | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `deviation_rules` principle with 5 handling rules |
| Git versioning | `sources/taches-cc-resources/skills/create-plans/references/git-integration.md` | Commit strategy and format |
| Handoff template | `sources/taches-cc-resources/skills/create-plans/templates/continue-here.md` | .continue-here.md template |
| Ralph fresh context | `sources/taches-cc-resources/skills/setup-ralph/SKILL.md` | Loop pattern with fresh context per iteration |
| Scope estimation | `sources/taches-cc-resources/skills/create-plans/references/scope-estimation.md` | Task sizing and context budgeting |
