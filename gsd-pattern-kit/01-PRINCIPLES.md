# 01 — The 8 Axioms

These are foundational engineering axioms for building AI agent orchestration systems. They are stated as transferable principles — not documentation of any specific system. Each axiom includes evidence from the GSD system (the case study that produced these principles) and a transferable rule you can apply directly to your own system.

---

## Axiom 1: Context Window as Central Constraint

### Statement

The context window is a hard physical constraint with measurable quality degradation. All architecture decisions must trace back to this constraint.

### Why It Matters

LLMs do not degrade gracefully — they degrade predictably. As context fills, the model's ability to follow instructions, maintain coherence, and produce correct output declines along a measurable curve. Ignoring this is like ignoring memory limits in systems programming: it works fine until it does not, and then the failure is catastrophic and hard to diagnose.

This is not a soft suggestion to "keep prompts short." It is a quantitative engineering constraint with specific thresholds that can be measured empirically in your system.

### Quality Degradation Zones

| Zone | Context Usage | Quality Level | Characteristics |
|------|--------------|---------------|-----------------|
| PEAK | 0–30% | Excellent | Full instruction following, accurate reasoning, reliable output format |
| GOOD | 30–50% | Reliable | Minor degradation, occasional missed instructions, still useful |
| DEGRADING | 50–70% | Unreliable | Frequent missed instructions, hallucination risk increases, output format breaks |
| POOR | 70%+ | Dangerous | Severe hallucination, instruction ignoring, format collapse, confabulation |

### Evidence from GSD

GSD sizes every task to execute within the PEAK zone (0–30% context utilization). Plans are budgeted at ~2,500 tokens of injected prior context. Tasks that would exceed one context window are split into two tasks — no exceptions. This is the "iron rule" of the system.

Early versions did not enforce this constraint. The result was predictable: tasks that ran long produced subtly wrong output that passed casual inspection but failed verification. The fix was architectural — size all work units to the constraint.

### Transferable Rule

> Treat AI context windows as quantitative engineering constraints. Measure quality degradation empirically. Size all work units and artifacts to operate within the measured quality zone.

### Practical Application

1. **Measure your curve.** Run the same task at different context utilization levels. Record quality metrics. Find your specific thresholds.
2. **Set a budget.** Pick a target zone (PEAK is recommended). Calculate the token budget for injected context + task instructions + expected output.
3. **Design to the budget.** Size artifacts, task granularity, and injected context to stay within the budget.
4. **Monitor in production.** Track context utilization per task. Flag tasks that exceed the budget for splitting.

---

## Axiom 2: Adversarial Trust Architecture

### Statement

No single agent's claims go unverified. Verification agents must be structurally incapable of fixing what they find.

### Why It Matters

LLMs are confident liars. An agent that executes a task will report success even when it has failed — not maliciously, but because the model optimizes for coherent, positive-sounding output. If your verification relies on asking the executor "did you do it right?", you will get "yes" regardless of reality.

The solution is structural, not procedural. Verification agents must be unable to fix problems — not just told not to. When a verifier can fix issues, the incentive structure collapses: the verifier becomes another executor, and nobody is actually checking.

### Trust Layers

| Layer | Mechanism | What It Catches |
|-------|-----------|-----------------|
| Self-distrust | Executor verifies own work before reporting | Obvious mistakes, missing files, broken imports |
| Peer distrust | Separate verifier checks executor's claims against reality | Stubs reported as complete, missed requirements, silent failures |
| Scope distrust | Integration checker verifies cross-scope wiring | Components that work in isolation but fail when connected |

### Evidence from GSD

GSD verifier agents are given read-only tool access — they literally cannot write or edit files. Their prompt explicitly states: "Do NOT trust SUMMARY.md claims. Verify against the actual codebase." Early versions allowed verifiers to fix small issues they found. This consistently degraded verification quality because verifiers focused on fixing rather than finding.

The structural restriction — removing write/edit tools — eliminated the problem entirely. Verifiers now produce reports. A separate process handles fixes.

### Transferable Rule

> Build verification agents structurally incapable of fixing what they find. Separate doer and checker roles. Trust architecture is a function of tool access, not instructions.

### Practical Application

1. **Remove tools, not just instructions.** If your verifier has write access, it will write. Remove the capability at the API level.
2. **Design three layers.** Self-check by the executor, peer verification by a separate agent, integration verification across scopes.
3. **Verify against reality.** Verifiers check the actual artifacts (files, code, data), not the executor's claims about them.
4. **Separate finding from fixing.** Verification produces a report. A separate pipeline consumes the report and plans fixes.

---

## Axiom 3: Goal-Backward Methodology

### Statement

Define success criteria BEFORE beginning work. Derive verification from goals, not task lists.

### Why It Matters

Forward planning (list tasks, execute them, check if done) fails with LLM agents because "done" is ambiguous. An agent that completes all tasks on a list may have produced output that satisfies none of the actual goals. The task list is not the goal — it is one possible path to the goal.

Goal-backward planning starts with: "What must be TRUE when this is complete?" These truths become mechanically verifiable contracts. Planning then becomes: "What work produces these truths?" Verification then becomes: "Are these truths actually true?"

### The Foundational Question

At every scope — milestone, slice, task — the first question is:

> **"What must be TRUE for {scope} to be achieved?"**

The answer produces three categories of must-haves:

| Category | What It Is | Example |
|----------|-----------|---------|
| **Observable Truths** | Statements that must be true in the final state | "All tests pass", "API returns 200 for /health" |
| **Artifacts** | Files or outputs that must exist | "schema.sql exists and is valid", "SUMMARY.md has YAML frontmatter" |
| **Key Links** | Connections that must work | "Module A imports Module B", "Config references correct endpoints" |

### Evidence from GSD

Every GSD plan starts with must-haves: truths, artifacts, and key links. These are written BEFORE the task steps. The verification agent checks these must-haves against reality — it does not check whether the steps were followed. This means an executor can deviate from the plan entirely, as long as the must-haves are satisfied.

This decoupling of "how" from "what" is critical. It gives executors creative freedom while maintaining verifiable contracts.

### Transferable Rule

> Define success at every scope BEFORE work begins. Derive verification criteria from goals, not task lists. Make criteria mechanically verifiable — a machine should be able to check them.

### Practical Application

1. **Write must-haves first.** Before any task decomposition, write the truths that must hold when work is complete.
2. **Make them mechanical.** "Code is well-structured" is not mechanically verifiable. "All public functions have JSDoc comments" is.
3. **Derive verification.** The verification checklist IS the must-haves list with pass/fail columns.
4. **Decouple from steps.** If an executor satisfies all must-haves by a different path than planned, that is a success.

---

## Axiom 4: File System as Database

### Statement

Use the file system as the primary database: markdown for human-readable content, YAML frontmatter for machine-readable metadata, git for transaction history.

### Why It Matters

In-memory state dies with the process. Database state requires infrastructure. File state survives everything — process crashes, session resets, context window limits, even complete system restarts. For AI agent orchestration, where sessions are inherently transient and context windows are limited, file-based state is the only state that reliably persists.

Beyond persistence, files have a unique advantage: they can serve two audiences simultaneously. A markdown file with YAML frontmatter is human-readable documentation AND machine-parseable data. This dual-format design eliminates the translation layer between "what the human sees" and "what the machine processes."

### Dual-Format Design

```yaml
---
# Machine-readable metadata (parsed programmatically)
status: complete
provides: [auth-module, user-model]
requires: [database-schema]
affects: [api-routes, middleware]
key_files: [src/auth.ts, src/models/user.ts]
---

# Human-readable narrative (read by people and LLMs)
## What Happened
Implemented the authentication module using JWT tokens...
```

### State Mechanisms

| Mechanism | What It Stores | How It Works |
|-----------|---------------|--------------|
| File presence | Completion signals | SUMMARY.md exists = task is done |
| Checkbox state | Progress tracking | `- [x]` in ROADMAP.md = slice complete |
| YAML frontmatter | Structured metadata | Machine-parsed dependency graphs, status flags |
| File content | Narrative context | Human/LLM-readable descriptions, decisions, rationale |
| Git history | Transaction log | Every state change is a commit, rollback is trivial |

### Evidence from GSD

GSD uses no database. All state lives in markdown files on disk. STATE.md is a derived cache — it is regenerated from ROADMAP checkboxes, PLAN checkboxes, and SUMMARY existence. Any session can reconstruct the current state by reading the file system. This has proven resilient across hundreds of session resets.

The YAML frontmatter on SUMMARY files enables the orchestrator to build dependency graphs without reading narrative content. The narrative content enables humans and LLM agents to understand context without parsing YAML.

### Transferable Rule

> Design file formats that serve dual purposes: human-readable content with machine-readable metadata. Use file presence as state signals and git as your transaction log.

### Practical Application

1. **YAML frontmatter on every artifact.** Define a schema for your metadata. Parse it programmatically.
2. **File presence = state.** Do not store "completed" flags. Check if the completion artifact exists.
3. **Git commit after every state change.** Your transaction log is built in.
4. **Derived caches, not primary state.** Dashboard files are regenerated from source-of-truth files. Never edit the dashboard directly.

---

## Axiom 5: Automation-First, Human-Judgment-Second

### Statement

Default to automation. Make human interaction an exception that must be justified.

### Why It Matters

Human interaction is the most expensive operation in an AI agent system — not in money, but in latency. Every time the system stops to ask a human, it blocks. The human context-switches, reads the question, thinks, responds, and the system resumes. This can take minutes to hours. For a system designed to execute autonomously, these interruptions destroy throughput.

The distribution should be roughly: 90% automated verification, 9% decision checkpoints (where the system presents options and a recommendation), 1% human-in-the-loop actions (where only a human can act).

### Automation Distribution

| Category | Percentage | Examples |
|----------|-----------|----------|
| Auto-verify | 90% | File exists, tests pass, imports resolve, types check |
| Decision checkpoints | 9% | Ambiguous requirements, architecture choices, risk acceptance |
| Human action | 1% | External system access, credential provision, deployment approval |

### The Automation Test

For any operation that currently requires human interaction, ask:

1. **Can the AI do it?** If yes, automate it. No exceptions.
2. **Can the AI present options?** If yes, have the AI recommend an option and proceed unless the human overrides.
3. **Does it require human-only access?** Only then is human action justified.

### Evidence from GSD

GSD implements graduated autonomy with 4 deviation levels:
- **Level 1: Auto-fix** — Obvious issues (missing imports, lint errors) are fixed without asking.
- **Level 2: Fix and report** — Non-obvious fixes are applied and documented for human review.
- **Level 3: Report with recommendation** — Ambiguous issues are flagged with a suggested resolution.
- **Level 4: Block and ask** — Only for decisions that could not be reversed (destructive operations, architecture changes).

The vast majority of operations fall into Levels 1 and 2. The system rarely blocks.

### Transferable Rule

> Default to automation. Make human interaction an exception that must be justified. If the AI CAN automate it, the AI MUST automate it.

### Practical Application

1. **Audit your human touchpoints.** List every place your system stops for human input. Challenge each one.
2. **Implement graduated autonomy.** Not everything needs the same level of human oversight.
3. **Measure block time.** Track how long the system waits for humans. Optimize for reducing this.
4. **Pre-decide gray areas.** Use a CONTEXT artifact where the human pre-decides common gray areas.

---

## Axiom 6: Plans as Prompts

### Statement

Plan files are direct LLM consumption artifacts. They are execution instructions, not human specifications requiring translation.

### Why It Matters

When a plan requires human translation before an agent can execute it, you have introduced two failure points: the translation itself (which may be lossy or incorrect) and the dependency on the translator being available. A plan that IS a prompt eliminates both.

The specificity test: "Could a different agent instance execute this plan without asking clarifying questions?" If the answer is no, the plan is not specific enough.

### Characteristics of Plans-as-Prompts

| Property | Bad Plan | Good Plan (Prompt) |
|----------|----------|-------------------|
| Audience | Human reader | LLM executor |
| Specificity | "Implement auth" | "Create src/auth.ts exporting authenticate(token: string): Promise<User> using jsonwebtoken library" |
| Success criteria | Implicit | Explicit must-haves with mechanical verification |
| Context | Assumed | Injected (relevant files, decisions, constraints) |
| Format | Prose paragraphs | Structured sections: Goal, Must-Haves, Steps, Context |

### Evidence from GSD

GSD plan files include explicit must-haves (truths, artifacts, key links), step-by-step instructions written for LLM consumption, relevant file paths, and prior decisions. A fresh agent instance receiving only the plan file and access to the codebase can execute the task. No additional briefing is needed.

The plan is the prompt. The prompt is the plan. They are the same artifact.

### Transferable Rule

> Design inter-agent artifacts to be directly consumable by receiving agents. A plan should be executable by any agent instance without additional context or clarification.

### Practical Application

1. **Write for the LLM.** Use the same clarity and structure you would use in an API prompt.
2. **Include all context.** File paths, relevant decisions, constraints, prior art — everything the executor needs.
3. **Test with a fresh instance.** Give the plan to a fresh agent with no prior context. If it asks questions, the plan is incomplete.
4. **Define must-haves explicitly.** The executor should know exactly what "done" looks like before starting.

---

## Axiom 7: Solo Developer Anti-Enterprise

### Statement

Only include patterns that serve technical necessity, not organizational ceremony.

### Why It Matters

Enterprise software practices exist primarily to coordinate large teams of humans: RACI matrices manage accountability across departments, sprint ceremonies synchronize parallel workstreams, stakeholder reviews ensure political alignment. None of these serve a solo developer with AI agents.

Including enterprise patterns in an AI agent system does not make it "more professional" — it makes it slower. Every unnecessary coordination pattern is latency added to the pipeline. Strip ruthlessly.

### The Necessity Test

For any process or artifact in your system, ask:

| Question | If Yes | If No |
|----------|--------|-------|
| Does this coordinate multiple humans? | Challenge it — do you have multiple humans? | Keep evaluating |
| Does this serve a technical function? | Keep it | Remove it |
| Would removing it cause a technical failure? | Keep it | Remove it |
| Does it exist because "that's how projects work"? | Remove it | Keep evaluating |

### Patterns to Strip

These patterns exist for human coordination, not technical necessity:

- **Sprint ceremonies** (standups, retrospectives, sprint planning) — Your agent does not need a daily standup.
- **RACI matrices** — One developer, multiple agents. Accountability is trivial.
- **Stakeholder reviews** — You are the stakeholder.
- **Change advisory boards** — Git revert is your change advisory board.
- **Status reports** — STATE.md is your status report, generated automatically.
- **Team structures** — You do not have a team. You have agents.

### Evidence from GSD

GSD actively identifies and removes enterprise patterns. Its prompts include anti-pattern catalogs: "Delete if seen: team structures, RACI matrices, sprint ceremonies, stakeholder alignment." This is not laziness — it is a design decision. Every removed ceremony is time returned to execution.

The work hierarchy (Milestone/Slice/Task) exists because it serves a technical function (sizing work to context windows), not because "projects need milestones."

### Transferable Rule

> Only include patterns that serve technical necessity, not organizational ceremony. Identify which patterns exist for human coordination vs. genuine technical necessity, and strip the former ruthlessly.

### Practical Application

1. **Audit your process.** List every ceremony, artifact, and checkpoint. Apply the necessity test.
2. **Ask "who is this for?"** If the answer is "the team" and you do not have a team, remove it.
3. **Keep technical patterns.** Verification, state management, rollback — these serve technical functions.
4. **Resist cargo culting.** "Best practices" are often best for a context you do not share.

---

## Axiom 8: Deterministic Reliability Boundary

### Statement

Draw a sharp boundary between probabilistic LLM execution and deterministic code execution. Move mechanical operations to deterministic code.

### Why It Matters

LLMs are powerful but probabilistic. They occasionally produce wrong output even for simple mechanical tasks. Parsing a YAML file, incrementing a counter, writing to a specific file path, running a git command — these operations have deterministic correct answers. Having an LLM do them introduces unnecessary failure probability.

The solution is a clear boundary: deterministic code handles mechanical operations and exposes them as tools. The LLM handles judgment, planning, and creative problem-solving — the things it is genuinely better at than code.

### The Boundary

| Deterministic Code | LLM Judgment |
|-------------------|--------------|
| File I/O (read, write, copy, move) | Deciding WHAT to write |
| YAML/JSON parsing | Deciding what the data MEANS |
| Git operations (commit, branch, merge) | Deciding WHEN to commit and what message to use |
| State machine transitions | Deciding what the NEXT state should be |
| Template rendering | Deciding which template and what content |
| Validation (schema, types) | Deciding whether validation results are acceptable |
| Directory traversal and file listing | Deciding which files are RELEVANT |

### Evidence from GSD

GSD v2 moved all mechanical operations to a deterministic CLI layer. Agents invoke CLI commands to advance state, create files from templates, parse YAML frontmatter, and manage git operations. The LLM never directly manipulates state — it calls a tool that does it deterministically.

This eliminated an entire class of bugs: corrupted YAML, misformatted file paths, inconsistent state transitions. The LLM focuses on judgment (what to do) and the CLI handles execution (how to do it reliably).

### Transferable Rule

> Move mechanical operations to deterministic code. Let the LLM focus on judgment. Expose mechanical operations as tools the LLM can invoke.

### Practical Application

1. **Identify mechanical operations.** List every operation in your system that has a deterministic correct answer.
2. **Build tools.** Wrap each mechanical operation in a deterministic tool the LLM can call.
3. **Restrict direct access.** If possible, prevent the LLM from doing the operation directly (e.g., use a tool for state transitions instead of letting the LLM edit a state file).
4. **Test the tools.** Deterministic tools can have deterministic tests. Use them.

---

## Summary of Transferable Rules

| # | Axiom | Transferable Rule |
|---|-------|-------------------|
| 1 | Context Window as Central Constraint | Treat AI context windows as quantitative engineering constraints. Measure quality degradation empirically. |
| 2 | Adversarial Trust Architecture | Build verification agents structurally incapable of fixing what they find. Separate doer and checker roles. |
| 3 | Goal-Backward Methodology | Define success at every scope BEFORE work begins. Derive verification criteria from goals. |
| 4 | File System as Database | Design file formats that serve dual purposes: human-readable content with machine-readable metadata. |
| 5 | Automation-First, Human-Judgment-Second | Default to automation. Make human interaction an exception that must be justified. |
| 6 | Plans as Prompts | Design inter-agent artifacts to be directly consumable by receiving agents. |
| 7 | Solo Developer Anti-Enterprise | Only include patterns that serve technical necessity, not organizational ceremony. |
| 8 | Deterministic Reliability Boundary | Move mechanical operations to deterministic code. Let the LLM focus on judgment. |

These axioms are not independent — they reinforce each other. Context window constraints (1) drive work sizing, which drives the hierarchy in the operational pattern. Adversarial trust (2) requires goal-backward methodology (3) to define what verification checks. File-based state (4) enables crash recovery and session independence. Automation-first (5) requires plans-as-prompts (6) to minimize human translation. Anti-enterprise (7) strips overhead so the system can be automation-first. Deterministic boundaries (8) make the whole thing reliable enough to trust.

The system is the axioms. The axioms are the system.

---

## Source References

> The following files in `sources/` contain the concrete GSD implementations of concepts discussed above. Paths prefixed with `sources/gsd-2-next/` refer to the full v2 TypeScript application.

### Markdown & v1 Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Context Window as Central Constraint | `sources/v1-agents/gsd-planner.md` | Line 81: "## Quality Degradation Curve" — the 0-30% PEAK / 30-50% GOOD / 50-70% DEGRADING / 70%+ POOR table that drives all sizing |
| Context Window as Central Constraint | `sources/v1-taxonomy.js` | `philosophy.principles[0]` — "Context Window as Central Constraint" with evidence string referencing plan sizing and STATE.md brevity |
| Adversarial Trust Architecture | `sources/v1-agents/gsd-verifier.md` | Line 13: "Do NOT trust SUMMARY.md claims. SUMMARYs document what Claude SAID it did. You verify what ACTUALLY exists." |
| Adversarial Trust Architecture | `sources/v1-agents/gsd-plan-checker.md` | Eight verification dimensions — the plan-checker validates the planner's output independently |
| Goal-Backward Methodology | `sources/v1-agents/gsd-roadmapper.md` | Line 71: "What must be TRUE for users when this phase completes?" — the foundational question at every scope |
| Goal-Backward Methodology | `sources/v1-agents/gsd-planner.md` | The must_haves derivation process — truths, artifacts, key links defined BEFORE task steps |
| File System as Database | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## State Management" — how STATE.md is derived from roadmap checkboxes and SUMMARY existence |
| File System as Database | `sources/v1-agents/gsd-executor.md` | Per-task commits and STATE.md updates — file presence as completion signal |
| Automation-First | `sources/v1-taxonomy.js` | `philosophy.principles[4]` — "If Claude CAN automate it, Claude MUST automate it" with checkpoint distribution (90%/9%/1%) |
| Automation-First | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## The Phases" — automated pipeline with optional human touchpoints |
| Plans as Prompts | `sources/v1-agents/gsd-planner.md` | Line 17: "Plans are prompts, not documents that become prompts" — the core statement |
| Plans as Prompts | `sources/v1-agents/gsd-executor.md` | Line 13: "Execute the plan completely" — executors consume plans directly as instructions |
| Solo Developer Anti-Enterprise | `sources/v1-agents/gsd-roadmapper.md` | Line 44: "No teams, stakeholders, sprints, resource allocation" — active rejection of enterprise patterns |
| Solo Developer Anti-Enterprise | `sources/gsd-2-next/VISION.md` | "Enterprise patterns" listed under "What we won't accept" — dependency injection containers, abstract factories, etc. |
| Deterministic Reliability Boundary | `sources/v1-taxonomy.js` | `orchestration.runtimeModules` — 15 deterministic CLI modules handling state, parsing, git, verification |
| Deterministic Reliability Boundary | `sources/gsd-2-next/src/resources/GSD-WORKFLOW.md` | "## Git Strategy" — deterministic git operations, not LLM-driven git commands |

### TypeScript Implementation Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Context Window as Central Constraint | `sources/gsd-2-next/src/resources/extensions/gsd/context-budget.ts` | Programmatic enforcement of context window budgets |
| Context Window as Central Constraint | `sources/gsd-2-next/src/resources/extensions/gsd/auto-loop.ts` | Fresh session per work unit — architectural enforcement of the constraint |
| Adversarial Trust Architecture | `sources/gsd-2-next/src/resources/extensions/gsd/verification-gate.ts` | Verification enforcement gate — structural separation of doer and checker |
| Automation-First | `sources/gsd-2-next/src/resources/extensions/gsd/auto.ts` | Auto-mode entry point — the automation itself |
| Automation-First | `sources/gsd-2-next/src/resources/extensions/gsd/auto-loop.ts` | Main execution loop — fully automated pipeline |
| Deterministic Reliability Boundary | `sources/gsd-2-next/src/resources/extensions/gsd/state.ts` | Deterministic state machine — reads/writes STATE.md programmatically |
| Deterministic Reliability Boundary | `sources/gsd-2-next/src/resources/extensions/gsd/git-service.ts` | Deterministic git operations — branch, commit, merge via code |
| Plans as Prompts | `sources/gsd-2-next/src/resources/extensions/gsd/auto-dispatch.ts` | Context pre-loading into prompts — plans become the dispatch payload |
