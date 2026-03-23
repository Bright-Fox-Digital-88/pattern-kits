# 03 — The Agents

This document describes the agent taxonomy, tool restriction patterns, orchestration strategies, and trust model. Agents are the actors in the system. Their design is driven by the axioms — particularly Adversarial Trust Architecture (Axiom 2) and Deterministic Reliability Boundary (Axiom 8).

---

## Agent Taxonomy

These are roles, not implementations. A single codebase might implement these as separate agent definitions, parameterized variants of one agent, or different prompt templates. The role distinctions matter; the implementation details do not.

### Researcher

**Purpose**: Scouts the codebase, ecosystem, documentation, or any unfamiliar domain and produces structured findings.

**Inputs**: Research questions, scope boundaries, relevant file paths.

**Outputs**: RESEARCH.md — structured findings with file listings, API documentation, technology assessments, and recommendations.

**Tool access**: Read + Write (new files only). The researcher creates new artifacts but does not modify existing ones. This prevents research from accidentally corrupting existing state.

**Behavioral constraints**:
- Produces hypotheses, not decisions. "The codebase uses pattern X" is a finding. "We should use pattern X" is a recommendation that the planner evaluates.
- Explicitly marks confidence levels: HIGH (verified in source), MEDIUM (inferred from multiple signals), LOW (training data only, not verified).
- Does not assume training data is current. Treats prior knowledge as hypothesis requiring verification.

**When to use**: Unfamiliar codebases, new technology domains, before major architecture decisions, when the planner needs more information than is currently available.

### Planner

**Purpose**: Decomposes work into tasks with mechanically verifiable must-haves.

**Inputs**: Goals (from ROADMAP.md or parent scope), research findings, context decisions, prior summaries.

**Outputs**: PLAN.md with goal, must-haves (truths/artifacts/key links), steps, and context. For slice-level planning, also BOUNDARY-MAP.md.

**Tool access**: Read + Write. The planner reads existing artifacts and produces plans.

**Behavioral constraints**:
- Every plan starts with must-haves BEFORE steps. Define success, then derive the path.
- Plans must pass the specificity test: "Could a fresh agent execute this without asking clarifying questions?"
- Plans are sized to the context window. If the plan + injected context exceeds the PEAK zone budget, split the task.
- Plans include relevant file paths, not just file names. Absolute paths prevent ambiguity.
- Plans reference prior decisions from DECISIONS.md and CONTEXT.md to prevent relitigating resolved questions.

**When to use**: Always. Every scope gets a plan before execution.

### Executor

**Purpose**: Does the actual work. Writes code, creates content, implements changes.

**Inputs**: PLAN.md for the current task, relevant files listed in the plan.

**Outputs**: The work products specified in the must-haves, plus execution notes.

**Tool access**: Full access within scope. Read, Write, Edit, Shell — whatever is needed. But scoped: only files within the current task's territory.

**Behavioral constraints**:
- Operates within scope boundaries. Does not "helpfully" fix things in other tasks' files.
- Self-checks before reporting completion. Reads back written files, runs available tests, verifies imports resolve.
- Respects fix attempt limits: 3 attempts per issue, then escalate.
- Respects iteration caps: 3 revision rounds, then mark for human review.
- Forbidden files list: explicitly named files the executor must not modify.
- Documents decisions made during execution for the summary.

**When to use**: After planning is complete and (optionally) plan-checked.

### Verifier

**Purpose**: Adversarially checks executor claims against reality.

**Inputs**: PLAN.md (specifically the must-haves), access to the codebase/outputs.

**Outputs**: VERIFICATION-REPORT.md with pass/fail for each must-have, anti-patterns found, and gaps identified.

**Tool access**: Read-only. No Write, no Edit. Structurally cannot fix what it finds. This is the keystone of the trust architecture.

**Behavioral constraints**:
- Explicitly distrusts executor claims. The prompt states: "Do NOT trust SUMMARY.md claims. Verify against the actual codebase."
- Checks at three levels: EXISTS (does the artifact exist?), SUBSTANTIVE (is it more than a stub?), WIRED (is it imported and used?).
- Maintains a stub detection catalog: `console.log` placeholders, TODO comments, empty function bodies, pass statements, trivial return values.
- Reports findings but does not prioritize or filter them. Every finding gets reported; triage happens elsewhere.

**When to use**: After every execution. No exceptions.

### Plan-Checker

**Purpose**: Pre-execution quality gate for plans.

**Inputs**: PLAN.md produced by the planner.

**Outputs**: Approval, rejection with specific reasons, or revision requests.

**Tool access**: Read-only. Like the verifier, the plan-checker cannot fix the plan — it can only report issues.

**Behavioral constraints**:
- Checks for completeness: Are must-haves defined? Are they mechanically verifiable?
- Checks for specificity: Could a fresh agent execute this without questions?
- Checks for sizing: Will this fit in one context window?
- Checks for context: Are all referenced files listed? Are prior decisions included?
- Checks for boundary respect: Does this task stay in its lane?

**When to use**: Optionally, before execution. Especially valuable for complex tasks or early in a project when planning patterns are still being established.

### Integration Checker

**Purpose**: Verifies cross-scope wiring after multiple slices or tasks complete.

**Inputs**: BOUNDARY-MAP.md, summaries from completed tasks, access to the codebase.

**Outputs**: Integration report with wiring verification, missing connections, and interface mismatches.

**Tool access**: Read-only.

**Behavioral constraints**:
- Focuses on boundaries between scopes, not within scopes (that is the verifier's job).
- Checks that what one task `provides` matches what another task `requires`.
- Verifies that shared interfaces (types, APIs, schemas) are consistent across consumers.
- Tests end-to-end paths that cross scope boundaries.

**When to use**: After completing a slice (when tasks need to work together), or at milestone boundaries.

### Synthesizer

**Purpose**: Aggregates outputs from parallel workers into a coherent whole.

**Inputs**: Outputs from N parallel workers (files, summaries, reports).

**Outputs**: A single coherent artifact that combines, reconciles, and deduplicates the parallel outputs.

**Tool access**: Read + Write.

**Behavioral constraints**:
- Does not re-do work. Combines existing outputs.
- Resolves conflicts between parallel workers (e.g., if two workers made different assumptions about a shared interface).
- Produces a summary documenting what was combined and any conflicts resolved.

**When to use**: After a wave of parallel tasks completes, when results need to be merged.

### Mapper

**Purpose**: Explores and documents an unfamiliar codebase or domain.

**Inputs**: Entry points (key files, top-level directories), specific questions to answer.

**Outputs**: Analysis documents: architecture diagrams (as markdown), dependency maps, pattern catalogs.

**Tool access**: Read-only.

**Behavioral constraints**:
- Descriptive, not prescriptive. Documents what IS, not what should be.
- Follows import chains and call graphs to understand actual (not documented) architecture.
- Identifies patterns, conventions, and anti-patterns present in the codebase.

**When to use**: When onboarding to a new codebase, before major refactoring, or when research needs to go deeper than file-level scouting.

---

## Tool Restriction Pattern

Tool restrictions are the mechanical enforcement of the trust architecture. They are not suggestions — they are API-level constraints on what tools each agent can access.

### The Principle

> Tool restrictions ARE the trust architecture. If an agent has a tool, it will use it. If it should not use a tool, remove the tool — do not just tell it not to.

### Restriction Matrix

| Agent | Read | Write | Edit | Shell | Why |
|-------|------|-------|------|-------|-----|
| Researcher | Yes | Yes (new files) | No | Limited | Produces new artifacts, does not modify existing |
| Planner | Yes | Yes | No | No | Creates plans, does not modify code |
| Executor | Yes | Yes | Yes | Yes | Full access within scope boundaries |
| Verifier | Yes | No | No | Limited (read-only commands) | Cannot fix what it finds |
| Plan-Checker | Yes | No | No | No | Can only read and report |
| Integration Checker | Yes | No | No | Limited (read-only commands) | Can only read and report |
| Synthesizer | Yes | Yes | Yes | No | Combines outputs into new artifacts |
| Mapper | Yes | No | No | Limited (read-only commands) | Documents what exists |

### Why This Matters

Consider the alternative: a verifier with write access. It finds a missing import statement. It adds the import. It reports "all checks pass." The result: verification has been subverted. The verifier fixed the problem instead of reporting it. Nobody knows the executor's work was incomplete.

Now multiply this across dozens of verification checks. The verifier becomes a shadow executor, and the system loses its ability to detect executor quality issues.

The read-only restriction eliminates this failure mode entirely. Not through discipline — through inability.

### Implementation Approaches

**Prompt-level**: Tell the agent it cannot use certain tools. Works sometimes. Fails under pressure (long contexts, complex tasks). Not reliable.

**API-level**: Only provide the permitted tools in the agent's tool list. The agent literally cannot call tools it does not have. Reliable.

**Wrapper-level**: Wrap tool calls in middleware that rejects unauthorized operations. Provides the tool for context awareness but prevents actual execution. Reliable.

The recommendation: API-level restrictions for critical boundaries (verifier cannot write), wrapper-level for nuanced restrictions (executor can write but only within scope).

---

## Orchestration Patterns

### 1. Command-Workflow-Agent Delegation

Three-layer routing from user intent to agent execution.

```
User Command       -->  Workflow Layer     -->  Agent Layer
(what to do)           (how to coordinate)     (how to execute)

"start next task"  -->  Determine phase    -->  Spawn executor
                        Load context             with plan + context
                        Select agent
                        Configure tools
```

**Layer responsibilities**:

| Layer | Responsibility | Examples |
|-------|---------------|----------|
| Command | Parse user intent, validate inputs | "start" = begin next task, "verify" = run verification |
| Workflow | Determine current state, select agent, configure context | Read STATE.md, pick executor vs verifier, load relevant summaries |
| Agent | Execute the actual work with the provided tools and context | Write code, verify artifacts, produce summaries |

**Why three layers**: Separation of concerns. The agent does not need to know about state management. The workflow does not need to know about code generation. The command layer does not need to know about either.

### 2. Wave-Based Parallelization

Tasks within a slice may have dependencies. Wave-based parallelization groups independent tasks into waves that execute in parallel.

```
Wave 1: [T01, T02, T03]  -- no dependencies, all parallel
         |     |     |
         v     v     v
Wave 2: [T04, T05]        -- depend on Wave 1 outputs
         |     |
         v     v
Wave 3: [T06]              -- depends on Wave 2 outputs
```

**How it works**:

1. During planning, the planner identifies dependencies between tasks (Task 4 requires what Task 1 produces).
2. The orchestrator computes dependency waves: tasks with no unmet dependencies form a wave.
3. All tasks in a wave execute in parallel (separate context windows, separate agents).
4. After a wave completes, the orchestrator spot-checks results and computes the next wave.

**Key constraint**: Parallel tasks in the same wave must not modify the same files. If two tasks need to modify the same file, they cannot be in the same wave. The planner must account for this during task decomposition.

### 3. Fan-In Synthesis

N parallel workers produce outputs that must be combined.

```
Worker 1 --> Output 1 --\
Worker 2 --> Output 2 ---+--> Synthesizer --> Combined Output
Worker 3 --> Output 3 --/
```

**Protocol**:

1. Workers write their outputs to separate files/directories. They do not commit to the main branch.
2. After all workers complete, a synthesizer agent reads all outputs.
3. The synthesizer produces a combined artifact, resolving conflicts and deduplicating.
4. Only the combined output is committed.

**Why workers do not commit**: If Worker 1 and Worker 3 both modify a shared interface, their commits would conflict. By deferring commits to the synthesizer, conflicts are resolved in one place.

### 4. Parameterized Agents

A single agent definition can serve multiple roles through parameter flags.

```
Agent Definition: "verifier"
  --mode=task       --> Verify one task's must-haves
  --mode=slice      --> Verify all tasks in a slice + integration
  --mode=milestone  --> Verify all slices + cross-cutting concerns
  --strict          --> Fail on warnings, not just errors
  --quick           --> Check EXISTS only, skip SUBSTANTIVE and WIRED
```

**Benefits**:
- Fewer agent definitions to maintain
- Consistent verification logic across scopes
- Easy to add new verification modes without creating new agents

**When to use**: When agents share core logic but vary in scope, strictness, or focus.

### 5. Checkpoint-Mediated Continuation

Long-running work that exceeds one context window.

```
Agent 1: Execute until context limit
  |
  +--> Write checkpoint file (what's done, what remains)
  |
Agent 2: Read checkpoint + original plan
  |
  +--> Continue from checkpoint
  |
  +--> [Repeat if needed]
  |
Agent N: Complete remaining work
  |
  +--> Write final summary
```

**Checkpoint contents**:
- What was completed (file paths, functions created, tests written)
- What remains (remaining steps from the plan)
- State of work in progress (partial implementations, TODO markers)
- Decisions made so far (choices that the next agent should not relitigate)

**Key principle**: Each continuation agent starts with a fresh context window. It receives the original plan + the checkpoint, not the prior agent's full context. This keeps each agent in the PEAK quality zone.

---

## Trust Model

Trust in the system is not assumed — it is engineered. Three layers of distrust ensure that errors are caught before they propagate.

### Layer 1: Self-Distrust

**Who**: Executors checking their own work.

**When**: After completing execution, before reporting done.

**How**: The executor:
1. Re-reads files it wrote to verify they contain what it intended
2. Checks that imports resolve
3. Runs available linters or type checkers
4. Verifies that must-haves from the plan are addressed

**What it catches**: Obvious errors — missing files, broken syntax, forgotten imports. The things a developer catches by looking at their own code.

**Limitation**: Self-distrust is necessary but insufficient. The same model that produced the error will often miss it on review. Hence the need for peer distrust.

### Layer 2: Peer Distrust

**Who**: Verifiers checking executors.

**When**: After execution completes and self-check is done.

**How**: The verifier:
1. Reads the plan's must-haves (NOT the executor's summary)
2. Checks each must-have against the actual codebase
3. Uses the three-level check: EXISTS, SUBSTANTIVE, WIRED
4. Runs stub detection against the full catalog
5. Produces VERIFICATION-REPORT.md

**Key instruction**: The verifier's prompt includes: "Do NOT trust SUMMARY.md claims. The executor may report success on tasks it failed to complete. Verify against the actual codebase."

**What it catches**: Stubs reported as complete, missed requirements, silent failures, incorrect implementations that the executor did not notice.

### Layer 3: Scope Distrust

**Who**: Integration checkers verifying cross-scope connections.

**When**: After a slice completes (all tasks done), or at milestone boundaries.

**How**: The integration checker:
1. Reads BOUNDARY-MAP.md for expected interfaces
2. Verifies that producers and consumers agree on interfaces
3. Checks that end-to-end paths work across task boundaries
4. Verifies shared resources (types, schemas, config) are consistent

**What it catches**: Components that work in isolation but fail when connected. Interface mismatches. Shared resource conflicts.

### Three-Level Artifact Check

This is the core verification protocol used by verifiers and integration checkers.

| Level | Question | How to Check | Example Failure |
|-------|----------|-------------|-----------------|
| EXISTS | Does it exist? | File system check, grep for export/function | `auth.ts` was supposed to export `authenticate()` but doesn't exist |
| SUBSTANTIVE | Is it real, not a stub? | Read content, check for stub patterns | `authenticate()` exists but body is `return null // TODO` |
| WIRED | Is it connected? | Check imports, usage, integration | `authenticate()` exists and is real but nothing imports it |

**Stub Detection Catalog**:

Things that look complete but are not:

| Pattern | Language | Example |
|---------|----------|---------|
| TODO/FIXME comments | Any | `// TODO: implement this` |
| Console.log as implementation | JS/TS | `function auth() { console.log('auth'); }` |
| Pass statements | Python | `def authenticate(): pass` |
| Empty function bodies | Any | `function validate() {}` |
| Trivial return values | Any | `return null`, `return []`, `return {}` |
| Placeholder strings | Any | `"placeholder"`, `"not implemented"` |
| Hardcoded test data | Any | Response always returns the same static data |

### Cross-Reference Protocol

At milestone boundaries, three sources are cross-referenced to detect drift:

| Source | Provides | Compared Against |
|--------|----------|-----------------|
| ROADMAP.md | What was planned | What was summarized (drift detection) |
| SUMMARY files | What was done | What was planned (completeness check) |
| Actual codebase | What exists | What was claimed in summaries (truth check) |

If these three sources disagree, the system has drifted and needs reassessment.

---

## Agent Lifecycle

### Spawn

1. Orchestrator determines which agent role is needed
2. Orchestrator assembles the agent's context: plan, relevant summaries, decisions
3. Orchestrator configures tool access per the restriction matrix
4. Agent is spawned with a fresh context window

### Execute

1. Agent reads its mandatory initial files (plan, state, context)
2. Agent performs its role-specific work
3. Agent self-checks (if applicable)
4. Agent produces its output artifacts

### Report

1. Agent returns a structured result to the orchestrator
2. Result format is standardized: status (success/partial/failed), outputs (file paths), notes (decisions, issues)
3. Orchestrator parses the result and decides next action

### Terminate

1. Agent's context window is discarded
2. All state from the agent's work lives in files on disk
3. No in-memory state carries forward
4. Next agent starts fresh

This lifecycle ensures that agents are stateless — all state lives in files. Any agent can be replaced, restarted, or duplicated without losing work. The system is resilient to agent failures because the agent IS disposable; the files are not.

---

## Source References

> The following files in `sources/` contain the concrete GSD implementations of concepts discussed above. Paths prefixed with `sources/gsd-2-next/` refer to the full v2 TypeScript application.

### Markdown & v1 Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Agent Taxonomy (v1 — rich definitions) | `sources/v1-agents/` | All 11 files — full agent prompts with methodology, bias tables, return contracts (~256-1418 lines each) |
| Agent Taxonomy (v2 — lean definitions) | `sources/gsd-2-next/src/resources/agents/` | All 5 files — dispatch-oriented agent definitions for Pi SDK runtime |
| Agent Taxonomy (structured data) | `sources/v1-taxonomy.js` | `GSD_DATA.agents` array — each agent with id, role, tools, deniedTools, modes, techniques |
| Researcher role | `sources/v1-agents/gsd-phase-researcher.md` | Epistemological rigor, three-tier confidence (HIGH/MEDIUM/LOW), "training data is hypothesis" |
| Planner role | `sources/v1-agents/gsd-planner.md` | 1418 lines — quality degradation curve, plans-as-prompts, wave assignment, gap_closure mode |
| Executor role | `sources/v1-agents/gsd-executor.md` | Deviation rules (4 levels of graduated autonomy), checkpoint gates, per-task commits |
| Verifier role | `sources/v1-agents/gsd-verifier.md` | Line 13: "Do NOT trust SUMMARY.md" — adversarial verification with EXISTS/SUBSTANTIVE/WIRED |
| Plan-Checker role | `sources/v1-agents/gsd-plan-checker.md` | 8 verification dimensions — Req Coverage, Task Completeness, Dependencies, Key Links, Scope, Verification, Context, Nyquist |
| Integration Checker role | `sources/v1-agents/gsd-integration-checker.md` | Read-only agent, bidirectional wiring checks, three-category taxonomy (CONNECTED/IMPORTED_NOT_USED/ORPHANED) |
| Synthesizer role | `sources/v1-agents/gsd-research-synthesizer.md` | Fan-in aggregation from 4 parallel researchers, commit delegation pattern |
| Mapper role | `sources/v1-agents/gsd-codebase-mapper.md` | Motivation engineering via why_this_matters, 4 parameterized modes, write-to-disk pattern |
| Tool Restriction Matrix | `sources/v1-taxonomy.js` | Each agent entry has `tools` and `deniedTools` arrays — API-level enforcement |
| Orchestration Patterns | `sources/v1-taxonomy.js` | `orchestration.patterns` — Command-Workflow-Agent, Wave-Based, Fan-In, Parameterized, Checkpoint-Mediated |
| Trust Model (self-distrust) | `sources/v1-agents/gsd-executor.md` | Self-check protocol before reporting success |
| Trust Model (peer distrust) | `sources/v1-agents/gsd-verifier.md` | Adversarial verification against must-haves, stub detection catalog |
| Trust Model (scope distrust) | `sources/v1-agents/gsd-integration-checker.md` | Cross-scope wiring verification, bidirectional checking |
| v2 Scout agent | `sources/gsd-2-next/src/resources/agents/scout.md` | Fast codebase recon, compressed context for handoff |
| v2 Dispatch architecture | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/` | 27 dispatch prompts — one per pipeline phase, injected into fresh context windows |

### TypeScript Implementation Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Orchestration | `sources/gsd-2-next/src/resources/extensions/gsd/parallel-orchestrator.ts` | Multi-worker parallel execution of agents |
| Agent Dispatch | `sources/gsd-2-next/src/resources/extensions/gsd/auto-dispatch.ts` | Dispatch logic — constructs prompts with pre-loaded context for each agent |
| Model Routing | `sources/gsd-2-next/src/resources/extensions/gsd/model-router.ts` | Routes tasks to appropriate models based on requirements |
| Complexity Classification | `sources/gsd-2-next/src/resources/extensions/gsd/complexity-classifier.ts` | Classifies tasks as simple/standard/complex for routing |
| Skill Discovery | `sources/gsd-2-next/src/resources/extensions/gsd/skill-discovery.ts` | Auto-detects relevant skills for agent dispatch |
