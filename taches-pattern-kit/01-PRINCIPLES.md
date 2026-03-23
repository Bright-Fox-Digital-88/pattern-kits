# 01 — The 8 Axioms

These are foundational engineering axioms for building Claude Code extension systems. They are stated as transferable principles — not documentation of any specific system. Each axiom includes evidence from the TACHES system (the case study that produced these principles) and a transferable rule you can apply directly to your own extensions.

---

## Axiom 1: Plans as Prompts

### Statement

Plan files are direct LLM consumption artifacts. A plan IS the prompt that gets executed, not documentation that a human transforms into a prompt.

### Why It Matters

When a plan requires human translation before an agent can execute it, you introduce two failure points: the translation itself (which may be lossy or incorrect) and the dependency on the translator being available. A plan that IS a prompt eliminates both. This is the single most important principle for AI-driven development — the gap between "what to do" and "doing it" should be zero.

The specificity test: "Could a different Claude instance execute this plan without asking clarifying questions?" If the answer is no, the plan is not specific enough.

### Evidence from TACHES

TACHES plan files contain `<objective>`, `<execution_context>`, `<tasks>` (with typed task nodes: `type="auto"`, `type="checkpoint:human-verify"`, `type="checkpoint:decision"`), `<verification>`, and `<success_criteria>`. The `/run-plan` command reads the PLAN.md file and spawns a subagent to execute it directly. No human translation step exists. The plan and the prompt are the same artifact.

### Transferable Rule

> Design inter-agent artifacts to be directly consumable by receiving agents. A plan should be executable by any agent instance without additional context or clarification. Test this by giving the plan to a fresh instance — if it asks questions, the plan is incomplete.

### Source Reference

| File | What to Look For |
|------|-----------------|
| `sources/taches-cc-resources/skills/create-plans/SKILL.md` | The `plans_are_prompts` principle — "PLAN.md IS the prompt" |
| `sources/taches-cc-resources/commands/run-plan.md` | How plan files are consumed directly by execution agents |

---

## Axiom 2: Progressive Disclosure

### Statement

Layer content by frequency of need. Always-applicable principles go in the main file; workflow-specific procedures go in separate files; domain knowledge goes in reference files loaded only when needed.

### Why It Matters

Loading everything into context at once is the single fastest way to destroy output quality. A skill with 20,000 tokens of reference material crammed into one file will perform worse than one with 5,000 tokens of core logic plus 15,000 tokens available on demand. The LLM does not need to know everything — it needs to know the right things at the right time.

This is not about hiding information. It is about respecting the context window as a physical constraint and designing information architecture accordingly.

### The Four Layers

| Layer | Content | When Loaded | Example Size |
|-------|---------|------------|-------------|
| L1: Router | Essential principles, routing logic, indexes | Always | ~200-500 lines |
| L2: Workflows | Step-by-step procedures triggered by routing | On demand | ~50-150 lines each |
| L3: References | Domain knowledge needed by specific workflows | On demand | ~50-300 lines each |
| L4: Templates/Scripts | Output structures and executable code | As needed | Varies |

### Evidence from TACHES

The `create-plans` skill demonstrates intelligent reference loading:
- SKILL.md only: ~5k tokens
- SKILL.md + selective references: ~8-12k tokens
- All references (old approach): ~20-27k tokens

References are indexed in SKILL.md with a `<reference_index>` section that maps planning contexts to specific reference files. The skill loads only the references relevant to the current workflow.

### Transferable Rule

> Layer content by frequency of need. The main file should stay under 500 lines. Put procedures in workflows/, domain knowledge in references/, output structures in templates/. Index everything in the main file so the system knows what exists without loading it.

### Source Reference

| File | What to Look For |
|------|-----------------|
| `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Principle #5: progressive disclosure rules |
| `sources/taches-cc-resources/skills/create-plans/SKILL.md` | The `domain_expertise` section with selective reference loading |
| `sources/taches-cc-resources/skills/create-meta-prompts/SKILL.md` | Reference index with categorized reference files |

---

## Axiom 3: Self-Healing Systems

### Statement

Extension systems must include a create-audit-heal lifecycle. Creation generates artifacts, auditing evaluates them against standards, and healing fixes them based on real-world usage.

### Why It Matters

Every extension you create will have bugs — not in the code sense, but in the prompt sense. A skill that works perfectly in testing will encounter edge cases in production. An auditor will miss patterns that only surface under real workloads. Without a structured feedback loop, these issues accumulate silently until the extension becomes unreliable.

The heal step is what separates a static system from a learning system. It closes the loop between design-time assumptions and runtime reality.

### The Lifecycle

```
Create ──> Use ──> Discover Issues ──> Audit ──> Heal ──> Use Again
  │                                      │          │
  │   (creation skills)                  │          │   (heal-skill)
  │                                      │          │
  └──────────────────────────────────────┘          │
         (auditor agents evaluate                   │
          against creation standards)               │
                                                    │
         ┌──────────────────────────────────────────┘
         │   (corrections applied,
         │    documentation updated)
         v
```

### Evidence from TACHES

TACHES implements the full loop:
- **Create**: `/create-agent-skill`, `/create-slash-command`, `/create-subagent`
- **Audit**: `/audit-skill`, `/audit-slash-command`, `/audit-subagent` (read-only agents)
- **Heal**: `/heal-skill` (reflection-based correction with before/after diffs)

The heal command detects which skill is failing, analyzes the root cause (outdated API, incorrect parameters, missing context), presents proposed changes as diffs, and requires explicit approval before modifying files. It documents how the issue was discovered.

### Transferable Rule

> Build a create-audit-heal lifecycle into your extension system. Creation generates artifacts. Auditing evaluates them against standards (loaded fresh, not from memory). Healing applies corrections discovered during real-world use. The heal step must document what broke, why, and how it was fixed.

### Source Reference

| File | What to Look For |
|------|-----------------|
| `sources/taches-cc-resources/commands/audit-skill.md` | Audit command delegating to read-only agent |
| `sources/taches-cc-resources/commands/heal-skill.md` | Reflection-based correction workflow with diff presentation |
| `sources/taches-cc-resources/agents/skill-auditor.md` | Read-before-evaluate pattern, severity-based findings |

---

## Axiom 4: Separation of Concerns (The Extension Triad)

### Statement

Separate invocation (commands) from logic (skills) from quality enforcement (agents). Commands are cheap, skills are rich, agents are specialized.

### Why It Matters

When invocation, logic, and verification live in the same artifact, three things happen: (1) the artifact becomes too large for effective context utilization, (2) changes to the invocation surface require touching the logic, and (3) the quality enforcer has write access to what it is checking.

Separating these concerns into three layers creates a system where each layer can evolve independently. Commands can change their argument format without touching skill logic. Skills can refactor their workflows without changing the command surface. Agents can update their evaluation criteria without affecting either.

### The Three Layers

| Layer | Role | Characteristics |
|-------|------|----------------|
| **Commands** | Invocation wrappers | < 10 lines, YAML frontmatter, tool restrictions, argument passing |
| **Skills** | Workflow engines | 200-500 line router + subdirectories, progressive disclosure, autonomous |
| **Agents** | Quality enforcers | Read-only tools, isolated context, structured output, severity-based findings |

### Evidence from TACHES

A typical create command is 6 lines: YAML frontmatter with `allowed-tools: Skill(skill-name)` and a body of `Invoke the skill-name skill for: $ARGUMENTS`. All logic lives in the skill's SKILL.md and its workflows/ subdirectory. Audit commands delegate to agents that have only Read, Grep, and Glob tools — they structurally cannot modify what they evaluate.

### Transferable Rule

> Separate invocation from logic from quality enforcement. Commands should be thin wrappers (< 10 lines). Skills should contain all workflow logic. Agents should be structurally incapable of modifying what they evaluate. This separation enables independent evolution of each layer.

### Source Reference

| File | What to Look For |
|------|-----------------|
| `sources/taches-cc-resources/commands/create-plan.md` | 6-line wrapper command delegating to skill |
| `sources/taches-cc-resources/skills/create-plans/SKILL.md` | Full workflow engine with routing and references |
| `sources/taches-cc-resources/agents/skill-auditor.md` | Read-only agent with `tools: Read, Grep, Glob` |

---

## Axiom 5: Context Window Awareness

### Statement

The context window is a hard physical constraint with measurable quality degradation. All extension design decisions must account for this constraint.

### Why It Matters

LLMs do not degrade gracefully — they degrade predictably. As context fills, the model enters "completion mode" well before hitting the actual limit. At ~40-50% utilization, output quality begins declining: instructions get missed, formatting breaks, hallucination risk increases. By 70%, the work is unreliable.

This is not a soft suggestion to "keep prompts short." It is a quantitative engineering constraint. Every skill, every workflow, every reference file must be designed with a context budget in mind.

### Quality Degradation Zones

| Zone | Context Usage | Quality | Behavior |
|------|--------------|---------|----------|
| PEAK | 0-30% | Excellent | Full instruction following, reliable output |
| GOOD | 30-50% | Reliable | Minor degradation, occasional missed instructions |
| DEGRADING | 50-70% | Unreliable | Frequent misses, hallucination risk, "completion mode" |
| POOR | 70%+ | Dangerous | Severe hallucination, instruction ignoring, format collapse |

### Evidence from TACHES

TACHES implements progressive context management:
- Plans scoped to 2-3 tasks maximum (stay in PEAK zone)
- Skills use selective reference loading (load only what's needed)
- Auto-handoff triggers at 25%/15%/10% remaining context
- Subagent execution in fresh context windows prevents pollution
- Plans budgeted to use no more than 50% of context

The system embeds the degradation model directly in the create-plans skill: "Better to have 10 small, high-quality plans than 3 large, degraded plans."

### Transferable Rule

> Treat context windows as quantitative engineering constraints. Measure quality degradation empirically. Size all work units, artifacts, and injected context to operate within the PEAK zone (0-30%). When context fills, hand off — do not push through.

### Source Reference

| File | What to Look For |
|------|-----------------|
| `sources/taches-cc-resources/skills/create-plans/SKILL.md` | The `scope_control` and `context_awareness` principles |
| `sources/taches-cc-resources/skills/create-plans/references/context-management.md` | Context budget management details |
| `sources/taches-cc-resources/commands/whats-next.md` | Handoff mechanism for context exhaustion |

---

## Axiom 6: Automation-First Questioning

### Statement

Default to automation. Make human interaction an exception that must justify itself. If Claude CAN do it via CLI, API, or tool, Claude MUST do it.

### Why It Matters

Human interaction is the most expensive operation in a Claude Code extension — not in money, but in latency. Every time the system stops to ask a human, it blocks. The human context-switches, reads the question, thinks, responds. For a system designed to execute autonomously, these interruptions destroy throughput.

The key insight: most questions that AI systems ask humans can be pre-decided, inferred, or automated away entirely. Reserve human interaction for genuine decisions and verification, never for actions that have a CLI or API.

### The Automation Hierarchy

| Level | Action | Example |
|-------|--------|---------|
| Auto-fix | Fix and continue, document in summary | Missing imports, lint errors, obvious bugs |
| Auto-add | Add missing critical items, document | Security gaps, correctness issues |
| Auto-log | Log to backlog, continue with main work | Nice-to-haves, enhancements |
| Ask: verify | Human confirms automated work | "Does the UI look correct?" |
| Ask: decide | Human makes a choice | Architecture decisions, auth provider selection |
| Ask: act | Human does something AI cannot | Email verification requiring web login with 2FA |

### Evidence from TACHES

TACHES checkpoint types reflect this hierarchy:
- `type="auto"` — Fully automated, no human involvement
- `type="checkpoint:human-verify"` — Human confirms automated work
- `type="checkpoint:decision"` — Human makes implementation choice
- `type="checkpoint:human-action"` — Rarely needed, only for truly manual actions

The system explicitly prohibits: "Never ask human to deploy to Vercel (use CLI), create webhooks (use API), run tests (use Bash)."

### Transferable Rule

> Default to automation. Make human interaction an exception that must justify itself. If the AI CAN do it, the AI MUST do it. Define checkpoint types that distinguish between "confirm my work," "make a choice," and "do something I cannot."

### Source Reference

| File | What to Look For |
|------|-----------------|
| `sources/taches-cc-resources/skills/create-plans/SKILL.md` | The `human_checkpoints` principle and checkpoint type definitions |
| `sources/taches-cc-resources/skills/create-plans/references/checkpoints.md` | Detailed checkpoint design patterns |
| `sources/taches-cc-resources/skills/create-plans/references/cli-automation.md` | CLI automation patterns |

---

## Axiom 7: File System as State

### Statement

Use the file system as the primary state database. File presence is state. File content is context. The filesystem is the only state that survives everything.

### Why It Matters

In-memory state dies with the session. Database state requires infrastructure. File state survives everything — session resets, context window limits, process crashes, even complete system restarts. For Claude Code extensions, where sessions are inherently transient and context windows are limited, file-based state is the only state that reliably persists.

Files also serve dual audiences: a markdown file is human-readable documentation AND machine-parseable data. This eliminates the translation layer between "what the human sees" and "what Claude processes."

### State Mechanisms

| Mechanism | What It Signals | Example |
|-----------|----------------|---------|
| File presence | Completion state | SUMMARY.md exists = phase complete |
| File presence | Handoff state | .continue-here.md exists = work paused |
| File content | Context for next session | whats-next.md captures full state |
| File content | Deferred work | TO-DOS.md captures ideas for later |
| Directory structure | Progress hierarchy | .planning/phases/01-foundation/01-01-SUMMARY.md |

### Evidence from TACHES

TACHES uses no database. All state lives in markdown files:
- `BRIEF.md`, `ROADMAP.md`, `PLAN.md`, `SUMMARY.md` — Planning state
- `whats-next.md` — Session handoff state
- `TO-DOS.md` — Deferred work state
- `.continue-here.md` — Resume state
- `ISSUES.md` — Enhancement backlog

File existence IS the state indicator: SUMMARY.md exists means the phase is complete. .continue-here.md exists means a handoff is pending. No separate status field, no database query — just check if the file exists.

### Transferable Rule

> Use files as your state database. File presence is the simplest, most reliable state indicator. Design file formats that serve dual purposes: human-readable content with machine-parseable structure. No database, no API, no coordination — just files that persist.

### Source Reference

| File | What to Look For |
|------|-----------------|
| `sources/taches-cc-resources/skills/create-plans/SKILL.md` | The hierarchy and output_structure sections showing file-as-state |
| `sources/taches-cc-resources/docs/context-handoff.md` | whats-next.md as state mechanism |
| `sources/taches-cc-resources/docs/todo-management.md` | TO-DOS.md as deferred work state |

---

## Axiom 8: Meta-Level Thinking (Tools That Build Tools)

### Statement

Include self-referential creation capabilities. The system should be able to create new components that follow its own patterns — bootstrapping itself.

### Why It Matters

A system that cannot extend itself is a dead system. If adding a new skill requires manually studying existing skills and manually applying conventions, every new skill is a chance for inconsistency. A system that includes a "create skill" skill encodes its own conventions as executable knowledge, ensuring every new component follows the pattern.

This is the meta-level: not just having skills, but having a skill that creates skills. Not just having commands, but having a command that creates commands. The system understands itself well enough to reproduce itself.

### Evidence from TACHES

TACHES implements full self-referential creation:
- `create-agent-skills` — A skill that creates skills following its own patterns
- `create-slash-commands` — A skill that creates commands following YAML conventions
- `create-subagents` — A skill that creates agents following auditor patterns
- `create-hooks` — A skill that creates hooks following the hook architecture
- `create-meta-prompts` — A skill that creates prompts that create prompts

The `create-agent-skills` skill encodes the complete skill specification: YAML frontmatter requirements, XML structure patterns, required vs conditional tags, router vs simple skill decisions, progressive disclosure rules, and naming conventions. It includes workflows for: create-new-skill, create-domain-expertise-skill, audit-skill, verify-skill, add-workflow, add-reference, add-template, add-script, upgrade-to-router, and get-guidance.

### Transferable Rule

> Include self-referential creation capabilities that encode your system's conventions as executable knowledge. The system should be able to create new components that follow its own established patterns without manual study of existing examples.

### Source Reference

| File | What to Look For |
|------|-----------------|
| `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Self-referential skill creation with pattern encoding |
| `sources/taches-cc-resources/skills/create-agent-skills/workflows/create-new-skill.md` | Step-by-step skill creation workflow |
| `sources/taches-cc-resources/skills/create-agent-skills/references/skill-structure.md` | Encoded skill specification |
| `sources/taches-cc-resources/skills/create-slash-commands/SKILL.md` | Self-referential command creation |

---

## Summary of Transferable Rules

| # | Axiom | Transferable Rule |
|---|-------|-------------------|
| 1 | Plans as Prompts | Design inter-agent artifacts to be directly consumable by receiving agents. |
| 2 | Progressive Disclosure | Layer content by frequency of need. Main file under 500 lines. Index everything. |
| 3 | Self-Healing Systems | Build a create-audit-heal lifecycle. Healing closes the loop between design and runtime. |
| 4 | Separation of Concerns | Separate invocation from logic from quality enforcement. Three layers, independent evolution. |
| 5 | Context Window Awareness | Treat context windows as quantitative engineering constraints. Size work to the PEAK zone. |
| 6 | Automation-First Questioning | Default to automation. Make human interaction an exception that must justify itself. |
| 7 | File System as State | Use files as your state database. File presence is the simplest state indicator. |
| 8 | Meta-Level Thinking | Include self-referential creation that encodes your system's conventions as executable knowledge. |

These axioms are not independent — they reinforce each other. Progressive disclosure (2) exists because of context window constraints (5). The extension triad (4) enables self-healing (3) by separating creation from auditing. Plans as prompts (1) work because of file-based state (7). Automation-first (6) requires meta-level tooling (8) to bootstrap new extensions without manual work.

The system is the axioms. The axioms are the system.

---

## Source References

> The following files in `sources/taches-cc-resources/` contain the concrete implementations of concepts discussed above.

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Plans as Prompts | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `plans_are_prompts` principle section |
| Plans as Prompts | `sources/taches-cc-resources/commands/run-plan.md` | Direct consumption of PLAN.md by execution agent |
| Progressive Disclosure | `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Principle #5 and the reference_index section |
| Progressive Disclosure | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `domain_expertise` selective loading |
| Self-Healing Systems | `sources/taches-cc-resources/commands/heal-skill.md` | Reflection-based correction workflow |
| Self-Healing Systems | `sources/taches-cc-resources/agents/skill-auditor.md` | Read-before-evaluate auditor pattern |
| Separation of Concerns | `sources/taches-cc-resources/commands/create-plan.md` | Thin wrapper command (6 lines) |
| Separation of Concerns | `sources/taches-cc-resources/agents/skill-auditor.md` | Read-only tool restriction |
| Context Window Awareness | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `scope_control` and `context_awareness` principles |
| Automation-First | `sources/taches-cc-resources/skills/create-plans/references/checkpoints.md` | Checkpoint type definitions and automation hierarchy |
| File System as State | `sources/taches-cc-resources/docs/context-handoff.md` | File-based handoff state |
| File System as State | `sources/taches-cc-resources/docs/todo-management.md` | File-based todo state |
| Meta-Level Thinking | `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Self-referential skill creation |
| Meta-Level Thinking | `sources/taches-cc-resources/skills/create-slash-commands/SKILL.md` | Self-referential command creation |
