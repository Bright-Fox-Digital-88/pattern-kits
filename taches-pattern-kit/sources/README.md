# Sources Navigation Guide

This directory contains the complete TACHES Claude Code Resources implementation — the production system from which the abstract patterns in this kit were extracted. Use this guide to trace concepts back to their concrete implementations.

---

## Directory Structure Overview

```
sources/
  taches-cc-resources/                # Complete TACHES plugin (~69,700 lines)
    .claude-plugin/                   # Plugin configuration (2 files)
    agents/                           # Auditor subagents (3 files)
    commands/                         # Slash commands (27 files)
      consider/                       # Mental model commands (12 files)
      research/                       # Research framework commands (8 files)
    docs/                             # System documentation (3 files)
    skills/                           # Skill directories (9 skills)
      create-agent-skills/            # Skill that creates skills
      create-hooks/                   # Skill that creates hooks
      create-mcp-servers/             # Skill that creates MCP servers
      create-meta-prompts/            # Meta-prompting pipeline
      create-plans/                   # Planning hierarchy system
      create-slash-commands/          # Skill that creates commands
      create-subagents/               # Skill that creates subagents
      debug-like-expert/              # Expert debugging methodology
      expertise/                      # Domain expertise skills
        iphone-apps/                  # iOS development knowledge
        macos-apps/                   # macOS development knowledge
        n8n-automations/              # n8n automation knowledge
      setup-ralph/                    # Autonomous loop setup
    README.md                         # System README
    LICENSE                           # MIT license
```

---

## How Sources Map to Abstract Documents

| Kit Document | Key Source Files |
|-------------|----------------|
| 01-PRINCIPLES.md | `skills/create-plans/SKILL.md` (plans-as-prompts, scope control, context awareness), `agents/skill-auditor.md` (adversarial trust), all `SKILL.md` files (progressive disclosure) |
| 02-EXTENSION-ARCHITECTURE.md | `.claude-plugin/`, `commands/create-plan.md` (wrapper), `commands/audit-skill.md` (delegation), `commands/consider/` (families), `README.md` |
| 03-SKILL-DESIGN.md | All `skills/*/SKILL.md` files, `skills/create-agent-skills/references/` (skill specification) |
| 04-META-PROMPTING.md | `skills/create-meta-prompts/SKILL.md`, `commands/create-prompt.md`, `commands/run-prompt.md`, `docs/meta-prompting.md` |
| 05-QUALITY-SYSTEM.md | `agents/` (all 3), `commands/audit-*.md`, `commands/heal-skill.md`, `skills/create-agent-skills/references/` |
| 06-CONTEXT-MANAGEMENT.md | `commands/whats-next.md`, `commands/add-to-todos.md`, `commands/check-todos.md`, `docs/context-handoff.md`, `docs/todo-management.md` |
| 07-ADAPTATION-GUIDE.md | All sources (the guide references patterns from every category) |

---

## Guided Tour of Key Files

### Start Here: The Plugin Manifest

**`.claude-plugin/plugin.json`** (22 lines) — The minimal plugin manifest. Shows what metadata is needed.
**`.claude-plugin/marketplace.json`** (20 lines) — Marketplace registration with `strict: true`.

### The Extension Triad

**`commands/create-plan.md`** (11 lines) — The canonical wrapper command. Six lines of YAML frontmatter, one line of body. Start here to understand command-to-skill delegation.

**`skills/create-plans/SKILL.md`** (488 lines) — The most complete router skill. Has context scan, intake, routing, reference index, domain expertise loading, and 7 named principles. This is the reference implementation for skill design.

**`agents/skill-auditor.md`** (385 lines) — The most complete auditor agent. Has read-before-evaluate workflow, 7 evaluation areas, contextual judgment, and severity-based output format.

### Progressive Disclosure in Action

**`skills/create-agent-skills/SKILL.md`** (192 lines) — The router. Compact.
**`skills/create-agent-skills/workflows/`** (10 files) — Step-by-step procedures loaded on demand.
**`skills/create-agent-skills/references/`** (12 files, ~4,200 lines total) — Deep domain knowledge loaded selectively.

Together these demonstrate the four-layer disclosure pattern: SKILL.md stays lean, complexity lives in subdirectories.

### Meta-Prompting Pipeline

**`docs/meta-prompting.md`** (216 lines) — The philosophy document. Read this first for the "why."
**`commands/create-prompt.md`** (468 lines) — The simple prompt creation command with intake gate.
**`commands/run-prompt.md`** (166 lines) — Subagent execution with archiving.
**`skills/create-meta-prompts/SKILL.md`** (603 lines) — The advanced version with dependency detection and chain execution.

### Quality System

**`commands/heal-skill.md`** (141 lines) — Self-healing workflow with reflection, root cause analysis, and diff presentation.
**`agents/skill-auditor.md`** (385 lines) — Read-before-evaluate auditor.
**`agents/slash-command-auditor.md`** (191 lines) — Command-specific auditor.
**`agents/subagent-auditor.md`** (262 lines) — Subagent-specific auditor.

### Context Management

**`commands/whats-next.md`** (108 lines) — The handoff document generator.
**`docs/context-handoff.md`** (176 lines) — Full context handoff protocol.
**`commands/add-to-todos.md`** (56 lines) — Todo capture with timestamps and file references.
**`commands/check-todos.md`** (56 lines) — Todo resume with workflow detection.

### Command Families

**`commands/consider/`** (12 files, ~538 lines total) — Mental model commands. All follow the same structure: objective, process, output format, success criteria. No tools, no file operations.

**`commands/research/`** (8 files, ~1,355 lines total) — Research framework commands. All follow the same structure with intake gates, structured output, claude_context metadata.

---

## File Inventory

### Plugin Configuration

| File | Lines | Description |
|------|-------|-------------|
| `.claude-plugin/plugin.json` | 22 | Plugin manifest (name, version, description) |
| `.claude-plugin/marketplace.json` | 20 | Marketplace registration |

### Agents (3 files, 838 lines total)

| File | Lines | Description |
|------|-------|-------------|
| `agents/skill-auditor.md` | 385 | Skill auditor with read-before-evaluate pattern |
| `agents/subagent-auditor.md` | 262 | Subagent auditor with contextual judgment |
| `agents/slash-command-auditor.md` | 191 | Command auditor |

### Commands — Core (15 files, 1,305 lines total)

| File | Lines | Description |
|------|-------|-------------|
| `commands/create-prompt.md` | 468 | Prompt creation with intake gate |
| `commands/run-prompt.md` | 166 | Subagent prompt execution |
| `commands/heal-skill.md` | 141 | Self-healing correction workflow |
| `commands/run-plan.md` | 129 | Plan execution with 3 strategies |
| `commands/whats-next.md` | 108 | Context handoff document generation |
| `commands/ask-me-questions.md` | 93 | Standalone intake gate |
| `commands/add-to-todos.md` | 56 | Todo capture with context |
| `commands/check-todos.md` | 56 | Todo resume with workflow detection |
| `commands/audit-skill.md` | 24 | Audit delegation to skill-auditor |
| `commands/debug.md` | 23 | Debug delegation to skill |
| `commands/audit-slash-command.md` | 22 | Audit delegation to command-auditor |
| `commands/audit-subagent.md` | 22 | Audit delegation to subagent-auditor |
| `commands/create-plan.md` | 11 | Wrapper: Skill(create-plans) |
| `commands/create-agent-skill.md` | 7 | Wrapper: Skill(create-agent-skills) |
| `commands/create-meta-prompt.md` | 7 | Wrapper: Skill(create-meta-prompts) |
| `commands/create-slash-command.md` | 7 | Wrapper: Skill(create-slash-commands) |
| `commands/create-subagent.md` | 7 | Wrapper: Skill(create-subagents) |
| `commands/create-hook.md` | 6 | Wrapper: Skill(create-hooks) |
| `commands/setup-ralph.md` | 7 | Wrapper: Skill(setup-ralph) |

### Commands — Consider Family (12 files, 538 lines total)

| File | Lines | Description |
|------|-------|-------------|
| `commands/consider/swot.md` | 49 | SWOT analysis |
| `commands/consider/10-10-10.md` | 48 | 10/10/10 time-perspective analysis |
| `commands/consider/second-order.md` | 48 | Second-order effects |
| `commands/consider/opportunity-cost.md` | 47 | Opportunity cost analysis |
| `commands/consider/eisenhower-matrix.md` | 45 | Urgency vs importance |
| `commands/consider/inversion.md` | 45 | Inversion thinking |
| `commands/consider/via-negativa.md` | 45 | Improvement by removal |
| `commands/consider/occams-razor.md` | 44 | Simplest explanation |
| `commands/consider/one-thing.md` | 44 | The ONE Thing focus |
| `commands/consider/first-principles.md` | 42 | First principles reasoning |
| `commands/consider/5-whys.md` | 41 | Root cause analysis |
| `commands/consider/pareto.md` | 40 | 80/20 analysis |

### Commands — Research Family (8 files, 1,355 lines total)

| File | Lines | Description |
|------|-------|-------------|
| `commands/research/open-source.md` | 179 | Open source alternatives research |
| `commands/research/history.md` | 174 | Historical context research |
| `commands/research/landscape.md` | 173 | Market/technology landscape |
| `commands/research/technical.md` | 169 | Technical deep dive |
| `commands/research/options.md` | 166 | Options analysis |
| `commands/research/feasibility.md` | 165 | Feasibility assessment |
| `commands/research/competitive.md` | 165 | Competitive analysis |
| `commands/research/deep-dive.md` | 164 | Deep dive investigation |

### Docs (3 files, 553 lines total)

| File | Lines | Description |
|------|-------|-------------|
| `docs/meta-prompting.md` | 216 | Meta-prompting philosophy and workflow |
| `docs/context-handoff.md` | 176 | Context handoff protocol |
| `docs/todo-management.md` | 161 | Todo system documentation |

### Skills — create-agent-skills (25 files, 5,506 lines)

| File | Lines | Description |
|------|-------|-------------|
| `SKILL.md` | 192 | Router: skill creation with 10 workflows |
| `references/common-patterns.md` | 595 | Patterns and anti-patterns catalog |
| `references/be-clear-and-direct.md` | 531 | Clarity in skill writing |
| `references/workflows-and-validation.md` | 510 | Workflow design patterns |
| `references/iteration-and-testing.md` | 474 | Testing and iteration patterns |
| `references/use-xml-tags.md` | 466 | XML structure requirements |
| `references/core-principles.md` | 437 | Core skill principles |
| `references/skill-structure.md` | 372 | YAML and structural spec |
| `references/api-security.md` | 226 | API security patterns |
| `references/executable-code.md` | 175 | Executable code patterns |
| `references/recommended-structure.md` | 168 | Directory structure guide |
| `references/using-scripts.md` | 113 | Script usage patterns |
| `references/using-templates.md` | 112 | Template usage patterns |
| `workflows/create-domain-expertise-skill.md` | 605 | Domain expertise creation |
| `workflows/verify-skill.md` | 204 | Skill verification |
| `workflows/create-new-skill.md` | 191 | New skill creation |
| `workflows/upgrade-to-router.md` | 161 | Simple to router conversion |
| `workflows/audit-skill.md` | 138 | Skill auditing workflow |
| `workflows/get-guidance.md` | 121 | Design guidance |
| `workflows/add-workflow.md` | 120 | Add workflow to skill |
| `workflows/add-reference.md` | 96 | Add reference to skill |
| `workflows/add-script.md` | 93 | Add script to skill |
| `workflows/add-template.md` | 74 | Add template to skill |
| `templates/router-skill.md` | 73 | Router skill template |
| `templates/simple-skill.md` | 33 | Simple skill template |

### Skills — create-plans (24 files, 6,530 lines)

| File | Lines | Description |
|------|-------|-------------|
| `SKILL.md` | 488 | Router: planning hierarchy with 7 principles |
| `references/checkpoints.md` | 584 | Checkpoint design patterns |
| `references/cli-automation.md` | 497 | CLI automation patterns |
| `references/milestone-management.md` | 495 | Milestone management |
| `references/scope-estimation.md` | 415 | Scope and estimation |
| `references/plan-format.md` | 377 | Plan file format |
| `references/research-pitfalls.md` | 198 | Research anti-patterns |
| `references/domain-expertise.md` | 170 | Domain expertise loading |
| `references/hierarchy-rules.md` | 142 | Planning hierarchy rules |
| `references/context-management.md` | 138 | Context budget management |
| `references/git-integration.md` | 106 | Git versioning strategy |
| `references/user-gates.md` | 72 | User interaction gates |
| `workflows/execute-phase.md` | 982 | Phase execution (largest workflow) |
| `workflows/complete-milestone.md` | 366 | Milestone completion |
| `workflows/plan-phase.md` | 334 | Phase planning |
| `workflows/create-roadmap.md` | 158 | Roadmap creation |
| `workflows/transition.md` | 151 | Phase transition |
| `workflows/handoff.md` | 134 | Context handoff |
| `workflows/resume.md` | 124 | Resume from handoff |
| `workflows/research-phase.md` | 106 | Research phase |
| `workflows/create-brief.md` | 95 | Brief creation |
| `workflows/get-guidance.md` | 84 | Planning guidance |
| `workflows/plan-chunk.md` | 70 | Chunk planning |
| `README.md` | 291 | Skill documentation |

### Skills — create-meta-prompts (11 files, 3,216 lines)

| File | Lines | Description |
|------|-------|-------------|
| `SKILL.md` | 603 | Router: meta-prompting pipeline |
| `references/research-patterns.md` | 626 | Research prompt patterns |
| `references/intelligence-rules.md` | 342 | Quality rules for prompts |
| `references/refine-patterns.md` | 296 | Refinement prompt patterns |
| `references/question-bank.md` | 288 | Contextual questions |
| `references/plan-patterns.md` | 267 | Plan prompt patterns |
| `references/do-patterns.md` | 258 | Execution prompt patterns |
| `references/research-pitfalls.md` | 198 | Research anti-patterns |
| `references/summary-template.md` | 117 | Summary template |
| `references/metadata-guidelines.md` | 61 | Metadata format |
| `README.md` | 160 | Skill documentation |

### Skills — Other Skills (summary)

| Skill | Files | Total Lines | Key Feature |
|-------|-------|-------------|-------------|
| create-hooks | 7 | 3,248 | Hook creation with 6 reference files |
| create-mcp-servers | 18 | 8,241 | MCP server creation with TypeScript/Python templates |
| create-slash-commands | 4 | 2,054 | Command creation with 3 reference files |
| create-subagents | 8 | 4,049 | Subagent creation with 7 reference files |
| debug-like-expert | 6 | 2,058 | Expert debugging methodology |
| setup-ralph | 10 | 2,793 | Autonomous loop setup |

### Skills — Domain Expertise (summary)

| Skill | Files | Total Lines | Domain |
|-------|-------|-------------|--------|
| expertise/iphone-apps | 25 | 10,370 | iOS/SwiftUI development |
| expertise/macos-apps | 24 | 11,416 | macOS/SwiftUI development |
| expertise/n8n-automations | 1 | 301 | n8n workflow automation (spec only) |

---

## Key Files for Each Principle

Quick reference: which files best demonstrate each principle from `01-PRINCIPLES.md`.

| Principle | Best Source File | What to Find |
|-----------|-----------------|-------------|
| Plans as Prompts | `skills/create-plans/SKILL.md` | `plans_are_prompts` principle section |
| Progressive Disclosure | `skills/create-agent-skills/SKILL.md` + its `references/` | 192-line router + 4,200 lines of references |
| Self-Healing Systems | `commands/heal-skill.md` | Reflection-based correction workflow |
| Separation of Concerns | `commands/create-plan.md` + `skills/create-plans/SKILL.md` + `agents/skill-auditor.md` | 11 lines + 488 lines + 385 lines = the triad |
| Context Window Awareness | `skills/create-plans/SKILL.md` | `scope_control` and `context_awareness` principles |
| Automation-First | `skills/create-plans/references/checkpoints.md` | Checkpoint types and automation hierarchy |
| File System as State | `docs/context-handoff.md` + `docs/todo-management.md` | File-based state mechanisms |
| Meta-Level Thinking | `skills/create-agent-skills/SKILL.md` | A skill that creates skills — self-referential |
